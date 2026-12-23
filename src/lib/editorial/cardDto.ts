import type { BlogRegistryPost } from "@/lib/editorial/registry";

/**
 * Projeta um artigo completo para um DTO enxuto compatível com BlogRegistryPost,
 * removendo campos pesados não renderizados em cards de listagem (tags, keywords,
 * inlineImages, blocos, fontes, etc.) para reduzir o payload RSC (__next_f).
 */
export function toEditorialCardDto(
  article: BlogRegistryPost,
  options?: { includeBlur?: boolean } | number,
): BlogRegistryPost {
  const includeBlur = typeof options === "object" && options !== null ? options.includeBlur ?? true : true;
  const media = article.media
    ? {
        ...(article.media.coverHorizontal ? { coverHorizontal: article.media.coverHorizontal } : {}),
        ...(article.media.coverSquare ? { coverSquare: article.media.coverSquare } : {}),
        ...(article.media.coverAlt ? { coverAlt: article.media.coverAlt } : {}),
        ...(includeBlur && article.media.blurDataURL ? { blurDataURL: article.media.blurDataURL } : {}),
      }
    : undefined;

  return {
    articleId: article.articleId,
    slug: article.slug,
    locale: article.locale,
    status: article.status,
    type: article.type,
    cluster: article.cluster,
    category: article.category,
    section: article.section,
    publishedSection: article.publishedSection,
    title: article.title,
    description: article.description,
    excerpt: article.excerpt,
    publishedAt: article.publishedAt,
    updatedAt: article.updatedAt,
    readingTime: article.readingTime,
    media,
  } as BlogRegistryPost;
}
