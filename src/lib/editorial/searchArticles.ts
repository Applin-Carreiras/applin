import type { BlogRegistryPost } from "@/lib/editorial/registry";

import type { EditorialCdnIndexEntry } from "./cdnStore";
import { resolvePostSections } from "./taxonomy";

export type SearchArticle = Pick<BlogRegistryPost,
  "slug" | "title" | "description" | "excerpt" | "category" | "locale" | "type" | "status" | "section" | "publishedSection"
> & { articleId: string };

export function searchArticlesFromIndex(items: EditorialCdnIndexEntry[]): SearchArticle[] {
  return items.flatMap((item) => {
    const sections = resolvePostSections(item);
    if (item.status !== "published" || (item.type === "news" && !sections.publishedSection)) return [];
    return [{
      articleId: item.id || item.slug,
      slug: item.slug,
      type: item.type,
      status: item.status,
      locale: "pt-BR",
      title: item.title,
      description: item.description || item.title,
      excerpt: item.excerpt || item.description || item.title,
      category: item.category || "Carreira & Nichos",
      ...sections,
    }];
  });
}

export interface SearchResult {
  article: SearchArticle;
  matchField: "title" | "description" | "excerpt" | "category";
}

function normalize(value: string): string {
  return value.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
}

export function searchArticles(
  articles: readonly SearchArticle[],
  query: string,
  locale = "pt-BR",
): SearchResult[] {
  const normalizedQuery = normalize(query.trim());
  if (query.trim().length < 2) return [];
  const fields = ["title", "description", "excerpt", "category"] as const;
  const results: SearchResult[] = [];
  for (const article of articles) {
    if (article.status && article.status !== "published") continue;
    if (article.locale !== locale) continue;
    const matchField = fields.find((field) => normalize(article[field]).includes(normalizedQuery));
    if (matchField) results.push({ article, matchField });
    if (results.length === 20) break;
  }
  return results;
}
