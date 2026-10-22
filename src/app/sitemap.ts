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
import { BLOG_HUBS } from "@/lib/editorial/hubs";
import { EDITORIAL_AUTHORS } from "@/lib/editorial/authors";
import { getBlogHubPosts } from "@/app/(pt)/(editorial)/blog/HubRouteViews";
import {
  fetchRemoteArticlesList,
  type RemoteArticleListItem,
} from "@/lib/editorial/articleService";
import { isNoindexSlug } from "@/lib/seo/noindex";

import {
  getPublishedTopics,
  getBlogPostsByTopic,
} from "@/lib/editorial/topics";

const siteUrl = "https://applin.com.br";
const staticRoutes = [
  "",
  "/blog",
  "/blog/recentes",
  "/politica-editorial",
  "/ajuda",
  "/termos",
  "/privacidade",
  "/reembolso",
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

function resolveLatestUpdatedAt(posts: readonly BlogPost[]): string | undefined {
  let latest: string | undefined;
  for (const post of posts) {
    if (post.updatedAt && (!latest || post.updatedAt > latest)) {
      latest = post.updatedAt;
    }
  }
  return latest;
}

function resolveRemoteItemSitemapImages(item: RemoteArticleListItem): string[] {
  const images: string[] = [];

  if (item.media?.coverHorizontal) {
    images.push(
      item.media.coverHorizontal.startsWith("http")
        ? item.media.coverHorizontal
        : `${siteUrl}${item.media.coverHorizontal}`,
    );
  }

  if (item.media?.coverSquare) {
    images.push(
      item.media.coverSquare.startsWith("http")
        ? item.media.coverSquare
        : `${siteUrl}${item.media.coverSquare}`,
    );
  }

  return images;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const seenUrls = new Set<string>();

  const pages: MetadataRoute.Sitemap = staticRoutes.map((path, index) => {
    const url = `${siteUrl}${path}`;
    seenUrls.add(url);
    return {
      url,
      changeFrequency: index <= 1 ? "weekly" : "monthly",
      priority: index === 0 ? 1 : index === 1 ? 0.9 : 0.4,
      ...(index <= 1 ? { images: [`${siteUrl}/opengraph-image`] } : {}),
    };
  });

  // 1. Busca artigos e notícias publicados remotamente na VPS/API
  const remoteEntries: MetadataRoute.Sitemap = [];
  try {
    const remoteItems = await fetchRemoteArticlesList({
      limit: 100,
      status: "published",
    });

    for (const item of remoteItems) {
      if (!item.slug || isNoindexSlug(item.slug)) continue;
      const path = `/blog/${item.slug}`;
      const url = `${siteUrl}${path}`;

      if (seenUrls.has(url)) continue;
      seenUrls.add(url);

      const images = resolveRemoteItemSitemapImages(item);
      const lastMod = item.updatedAt || item.publishedAt;

      remoteEntries.push({
        url,
        ...(lastMod ? { lastModified: lastMod } : {}),
        changeFrequency: "monthly",
        priority: 0.65,
        ...(images.length > 0 ? { images } : {}),
      });
    }
  } catch (err) {
    console.warn("[sitemap] Falha ao mesclar artigos remotos no sitemap:", err);
  }

  // 2. Artigos estáticos locais do monorepo (complemento/fallback com deduplicação)
  const blogPages: MetadataRoute.Sitemap = [];
  for (const post of getPublishedBlogPosts()) {
    if (isNoindexSlug(post.slug)) continue;
    const url = `${siteUrl}${getBlogPostUrl(post)}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const images = resolvePostSitemapImages(post);
    blogPages.push({
      url,
      ...(post.updatedAt ? { lastModified: post.updatedAt } : {}),
      changeFrequency: "monthly",
      priority: 0.65,
      ...(images.length > 0 ? { images } : {}),
    });
  }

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

    const lastModified = resolveLatestUpdatedAt(
      getBlogPostsByAuthor(slug),
    );

    authorPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "monthly",
      priority: 0.5,
    });
  }

  // 4. Páginas de hubs editoriais
  const hubPages: MetadataRoute.Sitemap = [];
  for (const hub of BLOG_HUBS) {
    const url = `${siteUrl}${hub.path}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const lastModified = resolveLatestUpdatedAt(getBlogHubPosts(hub.id));

    hubPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.8,
    });
  }

  // 5. Páginas de tópicos editoriais consolidados (mínimo de 3 artigos para evitar thin content)
  const topicPages: MetadataRoute.Sitemap = [];
  const publishedTopics = getPublishedTopics().filter((topic) => topic.count >= 3);
  for (const topic of publishedTopics) {
    const url = `${siteUrl}/topico/${topic.slug}`;
    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const lastModified = resolveLatestUpdatedAt(getBlogPostsByTopic(topic.slug));

    topicPages.push({
      url,
      ...(lastModified ? { lastModified } : {}),
      changeFrequency: "weekly",
      priority: 0.6,
    });
  }

  return pages.concat(remoteEntries, blogPages, authorPages, hubPages, topicPages);
}
