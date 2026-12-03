import { getWebStoryFromDynamo } from "@/lib/db/dynamoWebStories";
import { fetchCdnWebStoryBySlug } from "@/lib/editorial/cdnStore";
import { renderAmpStoryHtml } from "@/lib/editorial/ampStoryRenderer";
import type { WebStoryRecord } from "@/lib/editorial/webStories";

export const revalidate = 86400;

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const cleanSlug = slug?.trim().toLowerCase();

  if (!cleanSlug || !/^[a-z0-9-]+$/.test(cleanSlug)) {
    return new Response("Not Found", { status: 404 });
  }

  const record =
    (await fetchCdnWebStoryBySlug(cleanSlug)) ??
    (await getWebStoryFromDynamo(cleanSlug));
  if (!record || record.status !== "published") {
    return new Response("Not Found", { status: 404 });
  }

  const story: WebStoryRecord = {
    slug: record.slug,
    title: record.title,
    description: record.description,
    status: record.status === "published" ? "published" : "draft",
    locale: "pt-BR",
    category: record.category || "Carreira",
    authorName: record.authorName || "Applin Editorial",
    sourceSlug: record.sourceSlug,
    sourceType: record.sourceType,
    posterPortraitUrl: record.posterPortraitUrl,
    posterSquareUrl: record.posterSquareUrl,
    posterLandscapeUrl: record.posterLandscapeUrl,
    publisherLogoUrl: record.publisherLogoUrl,
    outlinkUrl: record.outlinkUrl,
    outlinkLabel: record.outlinkLabel || "Ler matéria completa",
    slides: record.slides || [],
    publishedAt: record.publishedAt || record.updatedAt,
    updatedAt: record.updatedAt,
  };

  const html = renderAmpStoryHtml(story);

  return new Response(html, {
    status: 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}
