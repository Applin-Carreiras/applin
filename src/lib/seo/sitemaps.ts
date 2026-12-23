import type { MetadataRoute } from "next";
import {
  getPublishedBlogPosts,
  getBlogPostUrl,
  getPublicPostPath,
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
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { fetchProfissoesManifest } from "@/lib/editorial/profissoes";
import { FALLBACK_INDICATORS } from "@/lib/editorial/indicators";
import { EDITORIAL_SECTIONS, getEditorialSectionPath } from "@/lib/editorial/taxonomy";
import { listWebStoriesFromDynamo } from "@/lib/db/dynamoWebStories";
import { fetchCdnWebStoriesIndex } from "@/lib/editorial/cdnStore";
import { getLiveApplinLePodcasts } from "@/lib/editorial/applinLePodcasts";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const SITE_URL = "https://applin.com.br";

export const STATIC_PAGE_LAST_MODIFIED: Record<string, string> = {
  "/servicos/analisar-curriculo": "2026-12-23T00:00:00.000Z",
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

export const INSTITUTIONAL_STATIC_ROUTES = [
  "",
  "/noticias",
  "/blog/recentes",
  ...EDITORIAL_SECTIONS.map(({ slug }) => getEditorialSectionPath(slug)),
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

export const SITEMAP_INDEX_PATHS = [
  "/sitemap-blog.xml",
  "/sitemap-noticias.xml",
  "/sitemap-indicadores.xml",
  "/sitemap-ferramentas.xml",
  "/sitemap-profissoes.xml",
  "/sitemap-institucional.xml",
  "/sitemap-web-stories.xml",
] as const;

function resolvePostSitemapImages(post: BlogPost): string[] {
  const images: string[] = [];

  if (post.media?.coverHorizontal) {
    images.push(
      post.media.coverHorizontal.startsWith("http")
        ? post.media.coverHorizontal
        : `${SITE_URL}${post.media.coverHorizontal}`,
    );
  } else {
    images.push(getBlogArticleOgImageUrl(post));
  }

  if (post.media?.coverSquare) {
    images.push(
      post.media.coverSquare.startsWith("http")
        ? post.media.coverSquare
        : `${SITE_URL}${post.media.coverSquare}`,
    );
  }

  if (post.media?.coverLandscape43) {
    images.push(
      post.media.coverLandscape43.startsWith("http")
        ? post.media.coverLandscape43
        : `${SITE_URL}${post.media.coverLandscape43}`,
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
        : `${SITE_URL}${item.media.coverHorizontal}`,
    );
  }

  if (item.media?.coverSquare) {
    images.add(
      item.media.coverSquare.startsWith("http")
        ? item.media.coverSquare
        : `${SITE_URL}${item.media.coverSquare}`,
    );
  }

  if (item.media?.coverLandscape43) {
    images.add(
      item.media.coverLandscape43.startsWith("http")
        ? item.media.coverLandscape43
        : `${SITE_URL}${item.media.coverLandscape43}`,
    );
  }

  if (Array.isArray(item.inlineImages)) {
    for (const inlineUrl of item.inlineImages) {
      if (!inlineUrl) continue;
      images.add(
        inlineUrl.startsWith("http") ? inlineUrl : `${SITE_URL}${inlineUrl}`,
      );
    }
  }

  return Array.from(images);
}

/**
 * Determina o lastModified autêntico de um artigo para o sitemap.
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

    if (diffMs >= 0 && diffMs < 60_000) {
      return publishedAt;
    }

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

const ARTICLE_SITEMAP_PAGE_SIZE = 100;

async function fetchAllRemoteArticles(options?: {
  status?: string;
  type?: string;
}): Promise<RemoteArticleListItem[]> {
  const all: RemoteArticleListItem[] = [];
  for (let offset = 0; ; offset += ARTICLE_SITEMAP_PAGE_SIZE) {
    const page = await fetchRemoteArticlesList({
      limit: ARTICLE_SITEMAP_PAGE_SIZE,
      offset,
      status: options?.status ?? "published",
      ...(options?.type ? { type: options.type } : {}),
    });
    all.push(...page);
    if (page.length < ARTICLE_SITEMAP_PAGE_SIZE) break;
  }
  return all;
}

/**
 * Sitemap 1: Guias evergreen de /blog (exclui notícias datadas de /noticias).
 */
export async function getBlogSitemapEntries(
  prefetchedRemoteItems?: readonly RemoteArticleListItem[],
): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const remoteEntries: MetadataRoute.Sitemap = [];
  const remoteSlugs = new Set<string>();

  try {
    const remoteItems =
      prefetchedRemoteItems ??
      (await fetchAllRemoteArticles({
        status: "published",
      }));

    for (const item of remoteItems) {
      if (!item.slug || isNoindexSlug(item.slug)) continue;
      if (item.type === "news") continue;
      const path = getPublicPostPath(item, "pt-BR");
      if (!path || path.startsWith("/noticias")) continue;
      const url = `${SITE_URL}${path}`;

      if (seenUrls.has(url)) continue;
      seenUrls.add(url);
      remoteSlugs.add(item.slug);

      const images = resolveRemoteItemSitemapImages(item);
      const lastMod = resolveArticleLastModified(item);

      remoteEntries.push({
        url,
        ...(lastMod ? { lastModified: lastMod } : {}),
        ...(images.length > 0 ? { images } : {}),
      });
    }
  } catch (err) {
    console.warn("[sitemap-blog] Falha ao mesclar artigos remotos:", err);
  }

  const blogPages: MetadataRoute.Sitemap = [];
  const localPosts = getPublishedBlogPosts();
  for (const post of localPosts) {
    if (isNoindexSlug(post.slug) || remoteSlugs.has(post.slug)) continue;
    if (post.type === "news") continue;
    const path = getBlogPostUrl(post);
    if (path.startsWith("/noticias")) continue;
    const url = `${SITE_URL}${path}`;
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

  return remoteEntries.concat(blogPages);
}

/**
 * Sitemap 1B: Acervo completo de notícias publicadas (/noticias/[section]/[slug])
 * para descoberta contínua na Busca Web além da janela de 48h do /news-sitemap.xml.
 */
export async function getNewsSitemapEntries(
  prefetchedRemoteItems?: readonly RemoteArticleListItem[],
): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const remoteEntries: MetadataRoute.Sitemap = [];
  const remoteSlugs = new Set<string>();

  try {
    const remoteItems = prefetchedRemoteItems
      ? prefetchedRemoteItems.filter((item) => item.type === "news")
      : await fetchAllRemoteArticles({
          status: "published",
          type: "news",
        });

    for (const item of remoteItems) {
      if (!item.slug || isNoindexSlug(item.slug)) continue;
      if (item.type !== "news") continue;
      const path = getPublicPostPath(item, "pt-BR");
      if (!path || !path.startsWith("/noticias")) continue;
      const url = `${SITE_URL}${path}`;

      if (seenUrls.has(url)) continue;
      seenUrls.add(url);
      remoteSlugs.add(item.slug);

      const images = resolveRemoteItemSitemapImages(item);
      const lastMod = resolveArticleLastModified(item);

      remoteEntries.push({
        url,
        ...(lastMod ? { lastModified: lastMod } : {}),
        ...(images.length > 0 ? { images } : {}),
      });
    }
  } catch (err) {
    console.warn("[sitemap-noticias] Falha ao listar notícias remotas:", err);
  }

  const newsPages: MetadataRoute.Sitemap = [];
  const localPosts = getPublishedBlogPosts();
  for (const post of localPosts) {
    if (post.type !== "news") continue;
    if (isNoindexSlug(post.slug) || remoteSlugs.has(post.slug)) continue;
    const path = getBlogPostUrl(post);
    if (!path.startsWith("/noticias")) continue;
    const url = `${SITE_URL}${path}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const images = resolvePostSitemapImages(post);
    const lastMod = resolveArticleLastModified(post);

    newsPages.push({
      url,
      ...(lastMod ? { lastModified: lastMod } : {}),
      ...(images.length > 0 ? { images } : {}),
    });
  }

  return remoteEntries.concat(newsPages);
}

/**
 * Sitemap 2: Páginas de indicadores (/indicadores e /indicadores/[slug]).
 */
export function getIndicatorsSitemapEntries(): MetadataRoute.Sitemap {
  const lastModified = STATIC_PAGE_LAST_MODIFIED["/indicadores"];
  return [
    {
      url: `${SITE_URL}/indicadores`,
      lastModified,
    },
    ...FALLBACK_INDICATORS.map((item) => ({
      url: `${SITE_URL}/indicadores/${item.slug}`,
      lastModified,
    })),
  ];
}

/**
 * Sitemap 3: Páginas de ferramentas (/ferramentas e /ferramentas/[slug]).
 */
export function getToolsSitemapEntries(): MetadataRoute.Sitemap {
  const lastModified = STATIC_PAGE_LAST_MODIFIED["/ferramentas"];
  return [
    {
      url: `${SITE_URL}/ferramentas`,
      lastModified,
    },
    ...EDITORIAL_TOOLS.map((tool) => ({
      url: `${SITE_URL}/ferramentas/${tool.slug}`,
      lastModified,
    })),
  ];
}

/**
 * Sitemap 3b: Vertical de Profissões (/profissoes e /profissoes/[slug] — MVP 30 CBOs prioritários).
 */
export async function getProfissoesSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const manifest = await fetchProfissoesManifest();
  const lastModified = manifest?.gerado_em || STATIC_PAGE_LAST_MODIFIED["/indicadores"];

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/profissoes`,
      lastModified,
    },
  ];

  if (manifest?.ocupacoes_destaque?.length) {
    for (const item of manifest.ocupacoes_destaque) {
      entries.push({
        url: `${SITE_URL}/profissoes/${item.slug}`,
        lastModified,
      });
    }
  }

  return entries;
}

/**
 * Sitemap 4: Páginas institucionais, Home, 6 seções-mãe e autores.
 */
export async function getInstitutionalSitemapEntries(
  prefetchedRemoteItems?: readonly RemoteArticleListItem[],
): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const localPosts = getPublishedBlogPosts();
  let remoteItems: readonly RemoteArticleListItem[] = [];
  if (prefetchedRemoteItems) {
    remoteItems = prefetchedRemoteItems;
  } else {
    try {
      remoteItems = await fetchAllRemoteArticles({
        status: "published",
      });
    } catch (err) {
      console.warn("[sitemap-institucional] Falha ao consultar índice remoto para lastmod:", err);
    }
  }

  const combinedPosts: readonly (BlogPost | RemoteArticleListItem)[] = [
    ...localPosts,
    ...remoteItems,
  ];
  const latestGlobalArticleDate =
    resolveLatestArticleDate(combinedPosts) || "2026-10-21T00:00:00.000Z";
  const latestNewsDate =
    resolveLatestArticleDate(
      combinedPosts.filter((post) => post.type === "news"),
    ) || latestGlobalArticleDate;

  const staticPages: MetadataRoute.Sitemap = [];
  const [latestPodcast] = await getLiveApplinLePodcasts();
  const podcastLastModified =
    latestPodcast && Number.isFinite(Date.parse(latestPodcast.publishedAt))
      ? latestPodcast.publishedAt
      : undefined;

  const staticRoutes: readonly string[] = isFunnelEnabled()
    ? [...INSTITUTIONAL_STATIC_ROUTES, "/servicos/analisar-curriculo"]
    : INSTITUTIONAL_STATIC_ROUTES;

  for (const path of staticRoutes) {
    const url = `${SITE_URL}${path}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const lastModified =
      (path === "/podcasts" ? podcastLastModified : undefined) ??
      (path === "/noticias" ? latestNewsDate : undefined) ??
      STATIC_PAGE_LAST_MODIFIED[path] ??
      latestGlobalArticleDate;

    staticPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      ...(path === "" ? { images: [`${SITE_URL}/opengraph-image`] } : {}),
    });
  }

  const authorPages: MetadataRoute.Sitemap = [];
  const authorSlugsToInclude = [
    ...new Set([
      ...getBlogAuthors().map((a) => getBlogAuthorSlug(a)),
      ...EDITORIAL_AUTHORS.map((a) => a.slug),
    ]),
  ];

  for (const slug of authorSlugsToInclude) {
    const url = `${SITE_URL}/autor/${slug}`;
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

  return staticPages.concat(authorPages);
}

/**
 * Sitemap 5: Google Web Stories publicados (/web-stories/[slug]).
 */
export async function getWebStoriesSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();
  const webStoryPages: MetadataRoute.Sitemap = [];

  try {
    const cdnWebStories = await fetchCdnWebStoriesIndex();
    const stories =
      cdnWebStories && cdnWebStories.items.length > 0
        ? cdnWebStories.items
        : await listWebStoriesFromDynamo({ status: "published", limit: 500 });
    for (const story of stories) {
      if (!story.slug) continue;
      const url = `${SITE_URL}/web-stories/${story.slug}`;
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
    console.warn("[sitemap-web-stories] Falha ao listar Web Stories:", err);
  }

  return webStoryPages;
}

/**
 * Visão consolidada de todas as entradas dos sub-sitemaps (para validações de integridade).
 */
export async function getAllSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  let remoteItems: RemoteArticleListItem[] | undefined;
  try {
    remoteItems = await fetchAllRemoteArticles({
      status: "published",
    });
  } catch (err) {
    console.warn("[sitemap] Falha ao buscar índice remoto consolidado:", err);
    remoteItems = [];
  }

  const [institutional, blog, news, webStories, profissoes] = await Promise.all([
    getInstitutionalSitemapEntries(remoteItems),
    getBlogSitemapEntries(remoteItems),
    getNewsSitemapEntries(remoteItems),
    getWebStoriesSitemapEntries(),
    getProfissoesSitemapEntries(),
  ]);

  return [
    ...institutional,
    ...getIndicatorsSitemapEntries(),
    ...getToolsSitemapEntries(),
    ...profissoes,
    ...blog,
    ...news,
    ...webStories,
  ];
}

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export function renderUrlSetXml(entries: MetadataRoute.Sitemap): string {
  const items = entries
    .map((entry) => {
      const lastModStr = entry.lastModified
        ? entry.lastModified instanceof Date
          ? entry.lastModified.toISOString()
          : String(entry.lastModified)
        : undefined;
      const imageTags = (entry.images ?? [])
        .map((img) => `    <image:image><image:loc>${escapeXml(img)}</image:loc></image:image>`)
        .join("\n");

      return [
        "  <url>",
        `    <loc>${escapeXml(entry.url)}</loc>`,
        lastModStr ? `    <lastmod>${escapeXml(lastModStr)}</lastmod>` : null,
        imageTags || null,
        "  </url>",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    items,
    "</urlset>",
  ].join("\n");
}

export function renderSitemapIndexXml(paths: readonly string[]): string {
  const lastmod = new Date().toISOString();
  const sitemaps = paths
    .map((p) =>
      [
        "  <sitemap>",
        `    <loc>${escapeXml(`${SITE_URL}${p}`)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        "  </sitemap>",
      ].join("\n"),
    )
    .join("\n");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    sitemaps,
    "</sitemapindex>",
  ].join("\n");
}
