import type { ComponentType } from "react";
import { DEFAULT_BLOG_CONTENT_TYPE } from "./config";
import { BLOG_ARTICLES } from "./registry.generated";
import type {
  BlogArticleLocale,
  BlogArticleManifest,
  BlogArticleTranslation,
} from "./types";
import { getEditorialSectionBySlug } from "./taxonomy";

export { BLOG_ARTICLES } from "./registry.generated";

type BlogRegistryArticleId = (typeof BLOG_ARTICLES)[number]["articleId"];

export type BlogRegistryPost = Omit<
  BlogArticleTranslation,
  "contentLoader" | "editorial"
> & {
  articleId: BlogRegistryArticleId;
  locale: BlogArticleLocale;
};

function getArticleTranslations(
  article: BlogArticleManifest,
): BlogRegistryPost[] {
  if (
    !article ||
    !article.translations ||
    typeof article.translations !== "object"
  ) {
    return [];
  }

  return Object.entries(article.translations).flatMap(
    ([locale, translation]) => {
      if (locale !== "pt-BR") {
        return [];
      }
      if (!translation) {
        return [];
      }

      return [
        {
          articleId: article.articleId as BlogRegistryArticleId,
          locale: locale as BlogArticleLocale,
          slug: translation.slug,
          primaryTopicId: translation.primaryTopicId,
          status: translation.status,
          title: translation.title,
          seoTitle: translation.seoTitle,
          type: translation.type ?? DEFAULT_BLOG_CONTENT_TYPE,
          description: translation.description,
          excerpt: translation.excerpt,
          category: translation.category,
          section: translation.section ?? getEditorialSectionBySlug(translation.slug),
          cluster: translation.cluster,
          searchIntent: translation.searchIntent,
          primaryQuestion: translation.primaryQuestion,
          commercialTarget: translation.commercialTarget,
          recommendedOn: translation.recommendedOn,
          relatedArticleIds: translation.relatedArticleIds,
          publishedAt: translation.publishedAt,
          updatedAt: translation.updatedAt,
          reviewedAt: translation.reviewedAt,
          factDate: translation.factDate,
          reviewerName: translation.reviewerName,
          readingTime: translation.readingTime,
          authorName: translation.authorName,
          heroAnswer: translation.heroAnswer,
          tags: translation.tags,
          keyTakeaways: translation.keyTakeaways,
          sources: translation.sources,
          faq: translation.faq,
          media: translation.media,
          persona: translation.persona,
        } satisfies BlogRegistryPost,
      ];
    },
  );
}

export const blogPostsFromRegistry = BLOG_ARTICLES.flatMap((article) =>
  getArticleTranslations(article),
);

export async function getBlogContentByArticleId(
  articleId: string,
  _locale: BlogArticleLocale,
): Promise<ComponentType | undefined> {
  if (typeof process !== "undefined" && Boolean(process.versions?.node)) {
    try {
      const fs = await import("node:fs");
      const path = await import("node:path");
      const candidates = [
        path.join(
          process.cwd(),
          "src",
          "content",
          "blog",
          articleId,
          "article.ast.json",
        ),
        path.join(
          process.cwd(),
          "websites",
          "applin",
          "src",
          "content",
          "blog",
          articleId,
          "article.ast.json",
        ),
      ];
      const astPath = candidates.find((candidate) => fs.existsSync(candidate));

      if (astPath) {
        const raw = fs.readFileSync(astPath, "utf8");
        const doc = JSON.parse(raw);
        if (doc && Array.isArray(doc.blocks) && doc.blocks.length > 0) {
          const { default: BlogBlockRenderer } = await import(
            "@/components/blog/BlogBlockRenderer"
          );
          return function AstContentWrapper() {
            return BlogBlockRenderer({ blocks: doc.blocks });
          };
        }
      }
    } catch {
      // fallback gracioso para erro de leitura
    }
  }

  return undefined;
}
