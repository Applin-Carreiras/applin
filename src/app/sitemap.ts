import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getBlogPostUrl,
  getBlogAuthorSlug,
  getBlogAuthors,
  getBlogPostsByAuthor,
  getBlogArticleOgImageUrl,
  type BlogPost,
} from "@/lib/seo/blog";
import { EDITORIAL_AUTHORS } from "@/lib/editorial/authors";
import {
  fetchRemoteArticlesList,
  type RemoteArticleListItem,
} from "@/lib/editorial/articleService";
import { isNoindexSlug } from "@/lib/seo/noindex";
import {
  getPublishedTopics,
  getBlogPostsByTopic,
} from "@/lib/editorial/topics";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { FALLBACK_INDICATORS } from "@/lib/editorial/indicators";
import { getAllEditorialClusterSlugs } from "@/lib/editorial/editorialClusters";
import { listWebStoriesFromDynamo } from "@/lib/db/dynamoWebStories";
import { fetchCdnWebStoriesIndex } from "@/lib/editorial/cdnStore";
import {
  fetchJobsIndex,
  isVagasRouteIndexable,
  fetchJobsCargo,
} from "@/lib/editorial/vagas";

const siteUrl = "https://applin.com.br";

export const STATIC_PAGE_LAST_MODIFIED: Record<string, string> = {
  "/vagas": "2026-11-29T00:00:00.000Z",
  "/ferramentas": "2026-11-25T00:00:00.000Z",
  "/indicadores": "2026-11-27T00:00:00.000Z",
  "/podcasts": "2026-11-27T00:00:00.000Z",
  "/videos": "2026-11-28T00:00:00.000Z",
  "/web-stories": "2026-11-28T00:00:00.000Z",
  "/politica-editorial": "2026-10-21T00:00:00.000Z",
  "/politica-de-correcoes": "2026-09-24T00:00:00.000Z",
  "/quem-somos": "2026-11-11T00:00:00.000Z",
  "/contato-redacao": "2026-10-15T00:00:00.000Z",
  "/ajuda": "2026-11-11T00:00:00.000Z",
  "/termos": "2026-11-11T00:00:00.000Z",
  "/privacidade": "2026-11-11T00:00:00.000Z",
};

export const staticRoutes = [
  "",
  "/noticias",
  "/blog/recentes",
  "/vagas",
  "/ferramentas",
  "/indicadores",
  ...FALLBACK_INDICATORS.map((item) => `/indicadores/${item.slug}`),
  ...getAllEditorialClusterSlugs().map((slug) => `/categoria/${slug}`),
  "/podcasts",
  "/videos",
  "/web-stories",
  "/politica-editorial",
  "/politica-de-correcoes",
  "/contato-redacao",
  "/quem-somos",
  "/ajuda",
  "/termos",
  "/privacidade",
] as const;

function resolvePostSitemapImages(post: BlogPost): string[] {
  const images: string[] = [];

  if (post.media?.coverHorizontal) {
    images.push(
      post.media.coverHorizontal.startsWith("http")
        ? post.media.coverHorizontal
        : `${siteUrl}${post.media.coverHorizontal}`,
    );
  } else {
    images.push(getBlogArticleOgImageUrl(post));
  }

  if (post.media?.coverSquare) {
    images.push(
      post.media.coverSquare.startsWith("http")
        ? post.media.coverSquare
        : `${siteUrl}${post.media.coverSquare}`,
    );
  }

  return images;
}

function resolveRemoteItemSitemapImages(item: RemoteArticleListItem): string[] {
  const images = new Set<string>();

  if (item.media?.coverHorizontal) {
    images.add(
      item.media.coverHorizontal.startsWith("http")
        ? item.media.coverHorizontal
        : `${siteUrl}${item.media.coverHorizontal}`,
    );
  }

  if (item.media?.coverSquare) {
    images.add(
      item.media.coverSquare.startsWith("http")
        ? item.media.coverSquare
        : `${siteUrl}${item.media.coverSquare}`,
    );
  }

  if (Array.isArray(item.inlineImages)) {
    for (const inlineUrl of item.inlineImages) {
      if (!inlineUrl) continue;
      images.add(
        inlineUrl.startsWith("http") ? inlineUrl : `${siteUrl}${inlineUrl}`,
      );
    }
  }

  return Array.from(images);
}

/**
 * Determina o lastModified autêntico de um artigo para o sitemap.
 *
 * Prioridades:
 * 1. Campo explícito de revisão humana: `lastReviewedAt` ou `reviewedAt`.
 * 2. Se não houver revisão humana explícita:
 *    - Se updatedAt for um artefato de lote com segundos de diferença (< 60s)
 *      ou fizer parte do lote sintético inicial de 01/10/2026, mantém a data
 *      original de publicação (`publishedAt`) para evitar datas falsas em lote.
 *    - Se updatedAt for posterior com edição humana comprovada, utiliza `updatedAt`.
 * 3. Fallbacks diretos para `publishedAt` ou `updatedAt`.
 */
export function resolveArticleLastModified(item: {
  lastReviewedAt?: string;
  reviewedAt?: string;
  updatedAt?: string;
  publishedAt?: string;
}): string | undefined {
  if (item.lastReviewedAt) return item.lastReviewedAt;
  if (item.reviewedAt) return item.reviewedAt;

  const { publishedAt, updatedAt } = item;

  if (publishedAt && updatedAt) {
    const pubTime = new Date(publishedAt).getTime();
    const updTime = new Date(updatedAt).getTime();
    const diffMs = updTime - pubTime;

    // Diferença menor que 60 segundos indica automação no momento do seed/insert
    if (diffMs >= 0 && diffMs < 60_000) {
      return publishedAt;
    }

    // Lote sintético de inicialização em 01/10/2026 (03:00 ou 07:00 UTC)
    const isInitialBatchTimestamp =
      updatedAt.startsWith("2026-10-01T07:00:") ||
      (updatedAt.startsWith("2026-10-01T03:00:") && diffMs < 120_000);

    if (isInitialBatchTimestamp) {
      return publishedAt;
    }

    if (updTime > pubTime) {
      return updatedAt;
    }

    return publishedAt;
  }

  return publishedAt || updatedAt;
}

export function resolveLatestArticleDate(
  posts: readonly (BlogPost | RemoteArticleListItem)[],
): string | undefined {
  let latest: string | undefined;
  for (const post of posts) {
    const mod = resolveArticleLastModified(post);
    if (mod && (!latest || mod > latest)) {
      latest = mod;
    }
  }
  return latest;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();

  // 1. Busca artigos e notícias publicados remotamente na VPS/API
  const remoteEntries: MetadataRoute.Sitemap = [];
  const remoteItemsList: RemoteArticleListItem[] = [];
  try {
    const remoteItems = await fetchRemoteArticlesList({
      limit: 100,
      status: "published",
    });

    for (const item of remoteItems) {
      if (!item.slug || isNoindexSlug(item.slug)) continue;
      const path = item.type === "news" ? `/noticias/${item.slug}` : `/blog/${item.slug}`;
      const url = `${siteUrl}${path}`;

      if (seenUrls.has(url)) continue;
      seenUrls.add(url);
      remoteItemsList.push(item);

      const images = resolveRemoteItemSitemapImages(item);
      const lastMod = resolveArticleLastModified(item);

      remoteEntries.push({
        url,
        ...(lastMod ? { lastModified: lastMod } : {}),
        ...(images.length > 0 ? { images } : {}),
      });
    }
  } catch (err) {
    console.warn("[sitemap] Falha ao mesclar artigos remotos no sitemap:", err);
  }

  // 2. Artigos estáticos locais do monorepo (complemento/fallback com deduplicação)
  const blogPages: MetadataRoute.Sitemap = [];
  const localPosts = getPublishedBlogPosts();
  for (const post of localPosts) {
    if (isNoindexSlug(post.slug)) continue;
    const url = `${siteUrl}${getBlogPostUrl(post)}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const images = resolvePostSitemapImages(post);
    const lastMod = resolveArticleLastModified(post);

    blogPages.push({
      url,
      ...(lastMod ? { lastModified: lastMod } : {}),
      ...(images.length > 0 ? { images } : {}),
    });
  }

  // Data global mais recente para fallback de páginas agregadoras/coletivas
  const latestGlobalArticleDate =
    resolveLatestArticleDate([...remoteItemsList, ...localPosts]) ||
    "2026-10-21T00:00:00.000Z";

  // 3. Páginas de autores
  const authorPages: MetadataRoute.Sitemap = [];
  const authorSlugsToInclude = [
    ...new Set([
      ...getBlogAuthors().map((a) => getBlogAuthorSlug(a)),
      ...EDITORIAL_AUTHORS.map((a) => a.slug),
    ]),
  ];

  for (const slug of authorSlugsToInclude) {
    const url = `${siteUrl}/autor/${slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const authorPosts = getBlogPostsByAuthor(slug);
    const lastModified =
      resolveLatestArticleDate(authorPosts) || latestGlobalArticleDate;

    authorPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
    });
  }

  // 4. Páginas de tópicos editoriais consolidados (mínimo de 3 artigos para evitar thin content)
  const topicPages: MetadataRoute.Sitemap = [];
  const publishedTopics = getPublishedTopics().filter((topic) => topic.count >= 3);
  for (const topic of publishedTopics) {
    const url = `${siteUrl}/topico/${topic.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const topicPosts = getBlogPostsByTopic(topic.slug);
    const lastModified =
      resolveLatestArticleDate(topicPosts) || latestGlobalArticleDate;

    topicPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
    });
  }

  // 5. Páginas dinâmicas de ferramentas editoriais
  const toolPages: MetadataRoute.Sitemap = [];
  for (const tool of EDITORIAL_TOOLS) {
    const url = `${siteUrl}/ferramentas/${tool.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);
    toolPages.push({
      url,
      lastModified: "2026-11-25T00:00:00.000Z",
    });
  }

  // 6. Páginas institucionais e páginas estáticas raiz
  const staticPages: MetadataRoute.Sitemap = [];
  for (const path of staticRoutes) {
    const url = `${siteUrl}${path}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const lastModified =
      STATIC_PAGE_LAST_MODIFIED[path] || latestGlobalArticleDate;

    staticPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      ...(path === ""
        ? { images: [`${siteUrl}/opengraph-image`] }
        : {}),
    });
  }

  // 7. Páginas de vagas (Density Guard: activeCount >= 3)
  const vagasPages: MetadataRoute.Sitemap = [];
  try {
    const jobsIndex = await fetchJobsIndex();
    if (jobsIndex) {
      for (const cargo of jobsIndex.cargos) {
        if (!isVagasRouteIndexable(cargo.activeCount)) continue;
        const cargoUrl = `${siteUrl}/vagas/${cargo.slug}`;
        if (!seenUrls.has(cargoUrl)) {
          seenUrls.add(cargoUrl);
          vagasPages.push({ url: cargoUrl, lastModified: jobsIndex.generatedAt });
        }

        // Páginas de cidade — só inclui pares com >= 3 vagas
        const payload = await fetchJobsCargo(cargo.slug);
        if (payload) {
          const cityCount: Record<string, number> = {};
          for (const job of payload.jobs) {
            cityCount[job.citySlug] = (cityCount[job.citySlug] ?? 0) + 1;
          }
          for (const [cidadeSlug, count] of Object.entries(cityCount)) {
            if (!isVagasRouteIndexable(count)) continue;
            const cidadeUrl = `${siteUrl}/vagas/${cargo.slug}/${cidadeSlug}`;
            if (!seenUrls.has(cidadeUrl)) {
              seenUrls.add(cidadeUrl);
              vagasPages.push({ url: cidadeUrl, lastModified: jobsIndex.generatedAt });
            }
          }
        }
      }
    }
  } catch (err) {
    console.warn("[sitemap] Falha ao listar páginas de vagas:", err);
  }

  // 8. Web Stories publicados (com poster 3:4 em <image:image>)
  const webStoryPages: MetadataRoute.Sitemap = [];
  try {
    const cdnWebStories = await fetchCdnWebStoriesIndex();
    const stories =
      cdnWebStories && cdnWebStories.items.length > 0
        ? cdnWebStories.items.slice(0, 100)
        : await listWebStoriesFromDynamo({ status: "published", limit: 100 });
    for (const story of stories) {
      if (!story.slug) continue;
      const url = `${siteUrl}/web-stories/${story.slug}`;
      if (seenUrls.has(url)) continue;
      seenUrls.add(url);
      webStoryPages.push({
        url,
        ...(story.updatedAt || story.publishedAt
          ? { lastModified: story.updatedAt || story.publishedAt }
          : {}),
        ...(story.posterPortraitUrl ? { images: [story.posterPortraitUrl] } : {}),
      });
    }
  } catch (err) {
    console.warn("[sitemap] Falha ao listar Web Stories:", err);
  }

  return staticPages.concat(
    remoteEntries,
    blogPages,
    authorPages,
    topicPages,
    toolPages,
    vagasPages,
    webStoryPages,
  );
}
