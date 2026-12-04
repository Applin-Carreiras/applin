import { listWebStoriesFromDynamo } from "@/lib/db/dynamoWebStories";
import { fetchCdnWebStoriesIndex } from "@/lib/editorial/cdnStore";
import type { WebStoryRecord } from "@/lib/editorial/webStories";

function parseStoryTimestamp(story: Pick<WebStoryRecord, "publishedAt" | "updatedAt">): number {
  return Date.parse(story.publishedAt || story.updatedAt || "") || 0;
}

/**
 * Busca Web Stories publicados (CDN primeiro, fallback para DynamoDB) sem nunca
 * lançar exceção fatal para proteger Home, Seções e Artigos.
 */
export async function fetchPublishedWebStories(limit = 48): Promise<WebStoryRecord[]> {
  try {
    const cdnIndex = await fetchCdnWebStoriesIndex();
    if (cdnIndex && cdnIndex.items.length > 0) {
      return cdnIndex.items
        .slice(0, limit)
        .map((item) => ({
          slug: item.slug,
          title: item.title,
          description: item.description,
          status: "published" as const,
          locale: "pt-BR" as const,
          category: item.category || "Carreira",
          authorName: item.authorName || "Applin Editorial",
          sourceSlug: item.sourceSlug,
          sourceType: item.sourceType,
          posterPortraitUrl: item.posterPortraitUrl,
          outlinkUrl: item.outlinkUrl,
          outlinkLabel: "Ler matéria completa",
          slides: [],
          publishedAt: item.publishedAt || item.updatedAt,
          updatedAt: item.updatedAt,
        }))
        .toSorted((a, b) => parseStoryTimestamp(b) - parseStoryTimestamp(a));
    }

    const fromDynamo = await listWebStoriesFromDynamo({ status: "published", limit });
    return fromDynamo.toSorted((a, b) => parseStoryTimestamp(b) - parseStoryTimestamp(a));
  } catch (err) {
    console.warn("[webStoriesService] Falha ao listar Web Stories:", err);
    return [];
  }
}

/**
 * Filtra Web Stories pertinentes a uma seção/categoria editorial,
 * cruzando `sourceSlug` com os artigos da seção (e fallback pela URL de outlink).
 */
export function filterWebStoriesForSection(
  stories: readonly WebStoryRecord[],
  sectionArticles: readonly { slug: string }[],
  sectionSlug: string,
  limit = 4,
): WebStoryRecord[] {
  if (!stories.length) return [];
  const articleSlugs = new Set(sectionArticles.map((a) => a.slug.toLowerCase()));
  const newsSectionPrefix = `/noticias/${sectionSlug.toLowerCase()}/`;

  return stories
    .filter((story) => {
      const sourceSlug = story.sourceSlug?.trim().toLowerCase();
      if (sourceSlug && articleSlugs.has(sourceSlug)) return true;
      if (story.outlinkUrl?.toLowerCase().includes(newsSectionPrefix)) return true;
      return false;
    })
    .slice(0, limit);
}

/**
 * Encontra o Web Story vinculado a um artigo ou notícia específica.
 */
export function findWebStoryForPost(
  stories: readonly WebStoryRecord[],
  postSlug: string,
): WebStoryRecord | undefined {
  const clean = postSlug.trim().toLowerCase();
  if (!clean || !stories.length) return undefined;
  return stories.find(
    (s) => s.sourceSlug?.trim().toLowerCase() === clean || s.slug.trim().toLowerCase() === clean,
  );
}
