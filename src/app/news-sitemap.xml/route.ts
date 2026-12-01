import { NextResponse } from "next/server";
import { fetchRemoteArticlesList } from "@/lib/editorial/articleService";
import { getBlogPostUrl, getPublishedBlogPosts } from "@/lib/seo/blog";
import { getEditorialSectionBySlug } from "@/lib/editorial/taxonomy";
import { isNoindexSlug } from "@/lib/seo/noindex";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";
const NEWS_WINDOW_MS = 48 * 60 * 60 * 1000;
const NEWS_PAGE_SIZE = 100;
const MAX_NEWS_ENTRIES = 1000;

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

interface NewsSitemapEntry {
  slug: string;
  title: string;
  publishedAt: string;
  images: string[];
  url: string;
}

function getRemoteArticleUrl(article: { slug: string; type?: string; section?: string; publishedSection?: string }): string {
  return `${SITE_URL}${getBlogPostUrl({
    locale: "pt-BR",
    slug: article.slug,
    type: article.type === "news" ? "news" : undefined,
    section: getEditorialSectionBySlug(article.publishedSection || article.section || ""),
    publishedSection: getEditorialSectionBySlug(article.publishedSection || ""),
  })}`;
}

function collectEntryImages(
  media?: { coverHorizontal?: string; coverLandscape43?: string; coverSquare?: string },
  inlineImages?: readonly string[],
): string[] {
  const urls = new Set<string>();
  const addUrl = (raw?: string) => {
    if (!raw) return;
    urls.add(raw.startsWith("http") ? raw : `${SITE_URL}${raw}`);
  };
  addUrl(media?.coverHorizontal);
  addUrl(media?.coverLandscape43);
  addUrl(media?.coverSquare);
  if (Array.isArray(inlineImages)) {
    for (const img of inlineImages) addUrl(img);
  }
  return Array.from(urls);
}

export async function GET(): Promise<NextResponse> {
  const now = Date.now();
  const cutoff = now - NEWS_WINDOW_MS;
  const seenSlugs = new Set<string>();
  const entries: NewsSitemapEntry[] = [];

  try {
    const remoteArticles = [];
    for (let offset = 0; offset < MAX_NEWS_ENTRIES; offset += NEWS_PAGE_SIZE) {
      const page = await fetchRemoteArticlesList({
        limit: NEWS_PAGE_SIZE,
        offset,
        status: "published",
        type: "news",
      });
      remoteArticles.push(...page);
      if (page.length < NEWS_PAGE_SIZE) break;
    }

    for (const art of remoteArticles) {
      if (!art.slug || !art.title || art.type !== "news") continue;
      if (isNoindexSlug(art.slug) || seenSlugs.has(art.slug)) continue;
      // The News Sitemap date must be the article's first publication date.
      // Never substitute updatedAt, because that can make an old story look new.
      const pubIso = art.publishedAt;
      if (!pubIso) continue;
      const pubMs = Date.parse(pubIso);
      if (Number.isNaN(pubMs) || pubMs < cutoff || pubMs > now) continue;

      seenSlugs.add(art.slug);
      entries.push({
        slug: art.slug,
        title: art.title,
        publishedAt: new Date(pubMs).toISOString(),
        images: collectEntryImages(art.media, art.inlineImages),
        url: getRemoteArticleUrl(art),
      });
    }
  } catch (err) {
    console.warn("[news-sitemap.xml] Falha ao buscar notícias remotas:", err);
  }

  for (const post of getPublishedBlogPosts("pt-BR")) {
    if (post.type !== "news") continue;
    if (isNoindexSlug(post.slug) || seenSlugs.has(post.slug)) continue;
    // News Sitemap publication_date represents the original publication only.
    const pubIso = post.publishedAt;
    if (!pubIso) continue;
    const pubMs = Date.parse(pubIso);
    if (Number.isNaN(pubMs) || pubMs < cutoff || pubMs > now) continue;

    seenSlugs.add(post.slug);
    entries.push({
      slug: post.slug,
      title: post.title,
      publishedAt: new Date(pubMs).toISOString(),
      images: collectEntryImages(post.media),
      url: `${SITE_URL}${getBlogPostUrl(post)}`,
    });
  }

  const urlNodes = entries
    .map(
      (entry) => {
        const imageTags = entry.images
          .map(
            (imgUrl) => `    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
    </image:image>`,
          )
          .join("\n");
        return `  <url>
    <loc>${escapeXml(entry.url)}</loc>
    <news:news>
      <news:publication>
        <news:name>Applin Carreiras</news:name>
        <news:language>pt</news:language>
      </news:publication>
      <news:publication_date>${entry.publishedAt}</news:publication_date>
      <news:title>${escapeXml(entry.title)}</news:title>
    </news:news>${imageTags ? `\n${imageTags}` : ""}
  </url>`;
      },
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urlNodes}
</urlset>`;

  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, stale-while-revalidate=3600",
    },
  });
}
