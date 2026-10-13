import type { BlogRegistryPost } from "@/lib/editorial/registry";
import type { BlogCluster } from "@/lib/editorial/config";
import { CLUSTER_TO_HUB, getBlogHubForCluster } from "@/lib/editorial/hubs";

export interface HomeEditorialData {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];
  recent: BlogRegistryPost[];
  byTheme: Record<string, BlogRegistryPost[]>;
  editorPicks: BlogRegistryPost[];
}

export const CLUSTER_TO_HUB_MAP = CLUSTER_TO_HUB;

export function getBlogSectionHref(cluster: BlogCluster): string {
  return getBlogHubForCluster(cluster).path;
}

export function getBlogCategoryHref(_category: string, cluster: BlogCluster): string {
  return getBlogHubForCluster(cluster).path;
}

interface EditorialSelectionFields {
  editorial?: { priority?: string };
  contentRole?: string;
}

function parseArticleDate(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

// "Recentes" must reflect the publication date, so that minor edits (which bump
// `updatedAt`) do not reorder the list. `updatedAt` stays reserved for the
// "Atualizado em" label and for the other sections' ordering.
function parseArticlePublishedDate(article: BlogRegistryPost): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
}

export function buildHomeEditorialData(articles: readonly BlogRegistryPost[]): HomeEditorialData {
  const sorted = articles
    .filter((article) => article.status === "published" && article.locale === "pt-BR" && article.type !== "news")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));
  const selectionFields = (article: BlogRegistryPost) => article as BlogRegistryPost & EditorialSelectionFields;
  const featured = sorted.find((article) => selectionFields(article).editorial?.priority === "A")
    ?? sorted.find((article) => selectionFields(article).contentRole === "pillar")
    ?? sorted[0]
    ?? null;
  const secondary = sorted.filter((article) => article !== featured).slice(0, 3);

  // Collect IDs already shown above the fold to avoid duplication in lower sections
  const shownIds = new Set([
    ...(featured ? [featured.articleId] : []),
    ...secondary.map((a) => a.articleId),
  ]);
  const remaining = sorted.filter((a) => !shownIds.has(a.articleId));

  const byTheme: Record<string, BlogRegistryPost[]> = {};
  for (const article of remaining) {
    const section = getBlogHubForCluster(article.cluster)?.id;
    if (section && (byTheme[section]?.length ?? 0) < 6) {
      (byTheme[section] ??= []).push(article);
    }
  }
  const recent = remaining
    .toSorted((first, second) => parseArticlePublishedDate(second) - parseArticlePublishedDate(first))
    .slice(0, 8);
  return {
    featured,
    secondary,
    recent,
    byTheme,
    editorPicks: remaining.filter((article) => selectionFields(article).editorial?.priority === "A").slice(0, 4),
  };
}

export function buildNewsEditorialData(articles: readonly BlogRegistryPost[]): HomeEditorialData {
  const sorted = articles
    .filter((article) => article.status === "published" && article.locale === "pt-BR" && article.type === "news")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));
  const selectionFields = (article: BlogRegistryPost) => article as BlogRegistryPost & EditorialSelectionFields;
  const featured = sorted.find((article) => selectionFields(article).editorial?.priority === "A")
    ?? sorted.find((article) => selectionFields(article).contentRole === "pillar")
    ?? sorted[0]
    ?? null;
  const secondary = sorted.filter((article) => article !== featured).slice(0, 3);

  // Collect IDs already shown above the fold to avoid duplication in lower sections
  const shownIds = new Set([
    ...(featured ? [featured.articleId] : []),
    ...secondary.map((a) => a.articleId),
  ]);
  const remaining = sorted.filter((a) => !shownIds.has(a.articleId));

  const byTheme: Record<string, BlogRegistryPost[]> = {};
  for (const article of remaining) {
    const section = getBlogHubForCluster(article.cluster)?.id;
    if (section && (byTheme[section]?.length ?? 0) < 6) {
      (byTheme[section] ??= []).push(article);
    }
  }
  const recent = remaining
    .toSorted((first, second) => parseArticlePublishedDate(second) - parseArticlePublishedDate(first))
    .slice(0, 8);
  return {
    featured,
    secondary,
    recent,
    byTheme,
    editorPicks: remaining.filter((article) => selectionFields(article).editorial?.priority === "A").slice(0, 4),
  };
}
