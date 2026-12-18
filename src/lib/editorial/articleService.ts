import { cache } from "react";
import {
  isDynamoConfigured,
  getArticleFromDynamo,
  listArticlesFromDynamo,
  saveArticleToDynamo,
  getMostReadFromDynamo,
} from "@/lib/db/dynamo";
import type { TocItem } from "@/components/blog/BlogTableOfContents";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import {
  type BlogArticleStatus,
  type BlogCluster,
  type BlogCommercialTarget,
  type BlogContentType,
  type BlogLocale,
  type BlogSearchIntent,
} from "@/lib/editorial/config";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { getBlogPostBySlug } from "@/lib/seo/blog";
import { resolvePostSections } from "@/lib/editorial/taxonomy";
import { extractTocFromBlocks, isTocHeading } from "@/lib/editorial/blogToc";
import { extractInlineImagesFromBlocks } from "@/lib/editorial/imageBlocks";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import {
  fetchCdnEditorialIndex,
  fetchCdnArticleBySlug,
  fetchCdnMostReadSlugs,
} from "@/lib/editorial/cdnStore";

function isCdnEditorialFirst(): boolean {
  return process.env.EDITORIAL_SOURCE?.trim().toLowerCase() !== "dynamo-first";
}

export interface ResolvedArticle {
  post: BlogPost & { slug: BlogPostSlug };
  blocks: EditorialBlock[];
  tocItems: TocItem[];
  source: "local" | "remote";
}

import {
  getApiBaseUrl,
  getProjectApiKey,
  getWorkspaceId,
  buildApiHeaders,
} from "./articleApiConfig";

export {
  getApiBaseUrl,
  getProjectApiKey,
  getWorkspaceId,
  buildApiHeaders,
};

export interface RemoteArticleListItem {
  id: string;
  sourceUri: string;
  title: string;
  seoTitle?: string;
  status: string;
  type?: string;
  section?: string;
  publishedSection?: string;
  cluster: string;
  category: string;
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
  editorialUpdatedAt?: string;
  reviewedAt?: string;
  lastReviewedAt?: string;
  description?: string;
  excerpt?: string;
  authorName?: string;
  tags?: string[];
  media?: {
    coverHorizontal?: string;
    coverLandscape43?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
  inlineImages?: string[];
}

/**
 * Consulta a lista de artigos publicados da API remota na VPS (com cache ISR).
 */
export async function fetchRemoteArticlesList(options?: {
  limit?: number;
  offset?: number;
  cluster?: string;
  category?: string;
  status?: string;
  type?: string;
  skipCache?: boolean;
}): Promise<RemoteArticleListItem[]> {
  const wantsPublished = !options?.status || options.status === "published";
  if (!options?.skipCache && wantsPublished && isCdnEditorialFirst()) {
    try {
      const cdnIndex = await fetchCdnEditorialIndex({ skipCache: options?.skipCache });
      if (cdnIndex && cdnIndex.items.length > 0) {
        let filtered = cdnIndex.items;
        if (options?.cluster) {
          const c = options.cluster.trim().toLowerCase();
          filtered = filtered.filter((item) => item.cluster === c);
        }
        if (options?.category) {
          filtered = filtered.filter((item) => item.category === options.category);
        }
        if (options?.type) {
          filtered = filtered.filter((item) => item.type === options.type);
        }
        if (options?.offset && options.offset > 0) {
          filtered = filtered.slice(options.offset);
        }
        if (options?.limit && options.limit > 0) {
          filtered = filtered.slice(0, options.limit);
        }
        if (filtered.length > 0) {
          return filtered.map((item) => ({
            id: item.id,
            sourceUri: `applin/blog/${item.slug}`,
            title: item.title,
            seoTitle: item.seoTitle,
            status: item.status,
            type: item.type,
            section: item.section,
            publishedSection: item.publishedSection,
            cluster: item.cluster,
            category: item.category ?? "Carreira & Nichos",
            slug: item.slug,
            publishedAt: item.publishedAt,
            updatedAt: item.updatedAt,
            editorialUpdatedAt: item.editorialUpdatedAt,
            reviewedAt: item.reviewedAt,
            description: item.description,
            excerpt: item.excerpt,
            authorName: item.authorName,
            tags: item.tags,
            media: item.media,
          }));
        }
      }
    } catch (err) {
      console.warn("[articleService] Falha ao consultar CDN editorial:", err);
    }
  }

  if (isDynamoConfigured()) {
    try {
      const dynamoItems = await listArticlesFromDynamo({
        limit: options?.limit,
        status: options?.status,
        cluster: options?.cluster,
        category: options?.category,
        type: options?.type,
      });

      if (dynamoItems && dynamoItems.length > 0) {
        return dynamoItems.map((item) => {
          const inlineImages = extractInlineImagesFromBlocks(item.contentBlocks).map(
            (img) => img.url,
          );
          return {
            id: item.id,
            sourceUri: `applin/blog/${item.slug}`,
            title: item.title,
            seoTitle: item.seoTitle,
            status: item.status,
            type: item.type,
            section: item.section,
            publishedSection: item.publishedSection,
            cluster: item.cluster,
            category: item.category ?? "Carreira & Nichos",
            slug: item.slug,
            publishedAt: item.publishedAt,
            updatedAt: item.updatedAt,
            editorialUpdatedAt: item.editorialUpdatedAt,
            reviewedAt: item.reviewedAt,
            description: item.description,
            excerpt: item.excerpt,
            authorName: item.authorName,
            tags: item.tags,
            media: item.media,
            ...(inlineImages.length > 0 ? { inlineImages } : {}),
          };
        });
      }
    } catch (err) {
      console.warn("[articleService] Falha ao consultar DynamoDB para listar artigos:", err);
    }
  }
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return [];

  try {
    const headers = buildApiHeaders();

    const url = new URL(`${apiBaseUrl}/api/editorial/articles`);
    if (options?.limit) url.searchParams.set("limit", String(options.limit));
    if (options?.status) url.searchParams.set("status", options.status);
    if (options?.cluster) url.searchParams.set("cluster", options.cluster);
    if (options?.category) url.searchParams.set("category", options.category);
    if (options?.type) url.searchParams.set("type", options.type);

    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(3500),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: options?.type === "news" ? 1800 : 3600,
              tags: [
                "blog-feed",
                ...(options?.type === "news" ? ["news-feed", "sitemap-news"] : []),
                ...(options?.cluster ? [`blog-cluster-${options.cluster}`] : []),
              ],
            },
          }),
    };

    const res = await fetch(url.toString(), fetchOptions);

    if (!res.ok) return [];

    const data = (await res.json()) as { articles?: RemoteArticleListItem[] };
    return data.articles ?? [];
  } catch (err) {
    console.warn("[articleService] Falha ao listar artigos remotos:", err);
    return [];
  }
}

/**
 * Mapeia um item resumido retornado da API para a estrutura completa de BlogPost.
 */
export function mapRemoteListItemToBlogPost(
  item: RemoteArticleListItem,
  localFallback?: BlogPost
): BlogPost {
  const publishedAt = item.publishedAt || localFallback?.publishedAt;
  const updatedAt =
    item.updatedAt ||
    item.publishedAt ||
    localFallback?.updatedAt ||
    new Date().toISOString();

  const rawCluster = item.cluster ? item.cluster.trim().toLowerCase() : undefined;
  const cluster = rawCluster || localFallback?.cluster;
  if (!cluster) {
    throw new Error(`Artigo remoto '${item.slug}' sem cluster editorial válido.`);
  }

  return {
    articleId: (localFallback?.articleId || item.slug) as BlogPost["articleId"],
    slug: item.slug as BlogPostSlug,
    primaryTopicId: localFallback?.primaryTopicId || item.slug,
    status: (item.status as BlogArticleStatus) || "published",
    title: item.title || localFallback?.title || "",
    seoTitle: item.seoTitle || localFallback?.seoTitle,
    type: (item.type as BlogContentType) || localFallback?.type || "article",
    description: item.description || localFallback?.description || item.title,
    excerpt:
      item.excerpt || localFallback?.excerpt || item.description || item.title,
    category: item.category || localFallback?.category || "Carreira & Nichos",
    ...resolvePostSections(item, localFallback),
    cluster: cluster as BlogCluster,
    searchIntent: localFallback?.searchIntent || "informational",
    primaryQuestion: localFallback?.primaryQuestion || item.title,
    locale: "pt-BR",
    commercialTarget: localFallback?.commercialTarget ?? null,
    recommendedOn: localFallback?.recommendedOn ?? [],
    relatedArticleIds: localFallback?.relatedArticleIds || [],
    publishedAt,
    updatedAt,
    editorialUpdatedAt: item.editorialUpdatedAt || localFallback?.editorialUpdatedAt,
    readingTime: localFallback?.readingTime || "6 min",
    authorName: item.authorName || localFallback?.authorName || "Genildo Burgos",
    heroAnswer:
      localFallback?.heroAnswer ||
      item.excerpt ||
      item.description ||
      item.title,
    tags: item.tags || localFallback?.tags || [],
    keyTakeaways: localFallback?.keyTakeaways,
    sources: localFallback?.sources,
    faq: localFallback?.faq,
    media: item.media || localFallback?.media,
    persona: localFallback?.persona,
    editorial: (localFallback as unknown as { editorial?: unknown })?.editorial,
  } as BlogPost;
}

/**
 * Retorna a lista de artigos publicados ao vivo, consultando a API remota (PostgreSQL)
 * com cache ISR via tag ['blog-feed'] e fallback resiliente ao registro local.
 */
export async function fetchLiveEditorialPosts(options?: {
  limit?: number;
  status?: string;
  type?: string;
  cluster?: string;
  skipCache?: boolean;
}): Promise<BlogPost[]> {
  try {
    const remoteItems = await fetchRemoteArticlesList({
      limit: options?.limit ?? 1000,
      status: options?.status ?? "published",
      type: options?.type,
      cluster: options?.cluster,
      skipCache: options?.skipCache,
    });

    if (remoteItems && remoteItems.length > 0) {
      const seenSlugs = new Set<string>();
      const posts: BlogPost[] = [];

      for (const item of remoteItems) {
        if (!item.slug || seenSlugs.has(item.slug)) continue;
        seenSlugs.add(item.slug);
        const post = mapRemoteListItemToBlogPost(item);
        if (post.type === "news" && !post.publishedSection) continue;
        posts.push(post);
      }

      return posts.sort((a, b) => {
        const dateA = a.publishedAt ?? a.updatedAt;
        const dateB = b.publishedAt ?? b.updatedAt;
        return Date.parse(dateB) - Date.parse(dateA);
      });
    }
  } catch (err) {
    console.warn("[articleService] Falha ao consultar artigos ao vivo:", err);
  }

  // Fallback offline / build local
  const localPosts = blogPostsFromRegistry as readonly BlogPost[];
  return localPosts
    .filter(
      (p) =>
        p.status === (options?.status ?? "published") &&
        (!options?.type || p.type === options.type) &&
        (!options?.cluster || p.cluster === options.cluster)
    )
    .toSorted((a, b) => {
      const dateA = a.publishedAt ?? a.updatedAt;
      const dateB = b.publishedAt ?? b.updatedAt;
      return Date.parse(dateB) - Date.parse(dateA);
    });
}

/**
 * Converte texto bruto para blocos AST estruturados
 * caso o artigo ainda não tenha AST nativo salvo no banco.
 */
function convertTextOrChunksToBlocks(
  rawContent?: string,
  chunks?: Array<{ index: number; content: string }>
): EditorialBlock[] {
  const blocks: EditorialBlock[] = [];

  let textSource = "";
  if (Array.isArray(chunks) && chunks.length > 0) {
    // Se tiver chunks, usa a partir do chunk 1 (o chunk 0 geralmente é cabeçalho/metadados)
    const bodyChunks = chunks.filter((c) => c.index > 0);
    textSource = (bodyChunks.length > 0 ? bodyChunks : chunks)
      .map((c) => c.content)
      .join("\n\n");
  } else if (rawContent) {
    textSource = rawContent;
  }

  if (!textSource.trim()) {
    return blocks;
  }

  const paragraphs = textSource
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const seenHeadings = new Set<string>();

  for (const p of paragraphs) {
    // Identifica cabeçalho curto (sem ponto final, menos de 90 caracteres)
    const isHeading =
      (p.length < 90 &&
        !p.endsWith(".") &&
        !p.endsWith(",") &&
        !p.includes(":") &&
        !p.includes("\n")) ||
      p.startsWith("## ") ||
      p.startsWith("# ");

    if (isHeading) {
      const cleanHeading = p.replace(/^#+\s*/, "").trim();
      if (!seenHeadings.has(cleanHeading.toLowerCase())) {
        seenHeadings.add(cleanHeading.toLowerCase());
        blocks.push({
          type: "heading",
          level: 2,
          text: cleanHeading,
        });
      }
      continue;
    }

    blocks.push({
      type: "paragraph",
      content: p,
    });
  }

  return blocks;
}

interface RemoteArticlePayload {
  articleId?: string;
  slug?: string;
  title?: string;
  seoTitle?: string;
  seo_title?: string;
  locale?: string;
  status?: string;
  type?: string;
  section?: string;
  publishedSection?: string;
  category?: string;
  cluster?: string;
  description?: string;
  excerpt?: string;
  heroAnswer?: string;
  primaryQuestion?: string;
  primaryTopicId?: string;
  primaryKeyword?: string;
  authorName?: string;
  publishedAt?: string;
  updatedAt?: string;
  editorialUpdatedAt?: string;
  readingTime?: string;
  tags?: string[];
  wikidata?: Array<{ qid: string; label?: string; url: string }>;
  relatedArticleIds?: string[];
  keyTakeaways?: string[];
  sources?: Array<{ title: string; url: string; publisher?: string; accessedAt?: string; isPrimary?: boolean }>;
  faq?: Array<{ question: string; answer: string }>;
  media?: { coverHorizontal?: string; coverLandscape43?: string; coverSquare?: string; coverAlt?: string };
  commercialTarget?: string;
  recommendedOn?: string[];
  searchIntent?: string;
  persona?: string;
  content?: string;
  contentBlocks?: EditorialBlock[];
  chunks?: Array<{ index: number; content: string }>;
  metadata?: Record<string, unknown>;
}

export const fetchRemoteArticleData = cache(
  async function fetchRemoteArticleData(
  slugOrId: string,
  options?: { skipCache?: boolean }
): Promise<RemoteArticlePayload | null> {
  if (!options?.skipCache && isCdnEditorialFirst()) {
    try {
      const cdnArticle = await fetchCdnArticleBySlug(slugOrId, options);
      if (cdnArticle && cdnArticle.status === "published") {
        return {
          articleId: cdnArticle.articleId ?? cdnArticle.id,
          slug: cdnArticle.slug,
          title: cdnArticle.title,
          seoTitle: cdnArticle.seoTitle,
          locale: cdnArticle.locale ?? "pt-BR",
          status: cdnArticle.status,
          type: cdnArticle.type ?? "article",
          section: cdnArticle.section,
          publishedSection: cdnArticle.publishedSection,
          category: cdnArticle.category ?? "Carreira & Nichos",
          cluster: cdnArticle.cluster,
          description: cdnArticle.description,
          excerpt: cdnArticle.excerpt,
          heroAnswer: cdnArticle.heroAnswer,
          primaryQuestion: cdnArticle.primaryQuestion,
          primaryTopicId: cdnArticle.primaryTopicId,
          primaryKeyword: cdnArticle.primaryKeyword,
          authorName: cdnArticle.authorName ?? "Genildo Burgos",
          publishedAt: cdnArticle.publishedAt,
          updatedAt: cdnArticle.updatedAt,
          editorialUpdatedAt: cdnArticle.editorialUpdatedAt,
          readingTime: cdnArticle.readingTime ?? "6 min",
          tags: cdnArticle.tags,
          wikidata: cdnArticle.wikidata,
          relatedArticleIds: cdnArticle.relatedArticleIds,
          keyTakeaways: cdnArticle.keyTakeaways,
          sources: cdnArticle.sources,
          faq: cdnArticle.faq,
          media: cdnArticle.media,
          commercialTarget: cdnArticle.commercialTarget,
          recommendedOn: cdnArticle.recommendedOn,
          searchIntent: cdnArticle.searchIntent,
          persona: cdnArticle.persona,
          contentBlocks: cdnArticle.contentBlocks,
        };
      }
    } catch (err) {
      console.warn(`[articleService] Falha ao consultar CDN para '${slugOrId}':`, err);
    }
  }

  if (isDynamoConfigured()) {
    try {
      const item = await getArticleFromDynamo(slugOrId);
      if (item) {
        return {
          articleId: item.articleId ?? item.id,
          slug: item.slug,
          title: item.title,
          seoTitle: item.seoTitle,
          locale: item.locale ?? "pt-BR",
          status: item.status,
          type: item.type ?? "article",
          section: item.section,
          publishedSection: item.publishedSection,
          category: item.category ?? "Carreira & Nichos",
          cluster: item.cluster,
          description: item.description,
          excerpt: item.excerpt,
          heroAnswer: item.heroAnswer,
          primaryQuestion: item.primaryQuestion,
          primaryTopicId: item.primaryTopicId,
          primaryKeyword: item.primaryKeyword,
          authorName: item.authorName ?? "Genildo Burgos",
          publishedAt: item.publishedAt,
          updatedAt: item.updatedAt,
          editorialUpdatedAt: item.editorialUpdatedAt,
          readingTime: item.readingTime ?? "6 min",
          tags: item.tags,
          relatedArticleIds: item.relatedArticleIds,
          keyTakeaways: item.keyTakeaways,
          sources: item.sources,
          faq: item.faq,
          media: item.media,
          commercialTarget: item.commercialTarget,
          recommendedOn: item.recommendedOn,
          searchIntent: item.searchIntent,
          persona: item.persona,
          contentBlocks: item.contentBlocks,
        };
      }
    } catch (err) {
      console.warn(`[articleService] Falha ao consultar DynamoDB para '${slugOrId}':`, err);
    }
  }
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return null;

  try {
    const headers = buildApiHeaders();

    const fetchOptions: RequestInit = {
      method: "GET",
      headers,
      signal: AbortSignal.timeout(3500),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 3600, // ISR cache padrão
              tags: [
                `blog-post-${slugOrId}`,
                "blog-feed",
                ...(slugOrId.startsWith("noticia-") ? ["news-feed", "sitemap-news"] : []),
              ],
            },
          }),
    };

    const res = await fetch(
      `${apiBaseUrl}/api/editorial/articles?slug=${encodeURIComponent(slugOrId)}`,
      fetchOptions
    );

    if (!res.ok) {
      return null;
    }

    const data = (await res.json()) as { found?: boolean; article?: RemoteArticlePayload };
    if (data?.found && data.article) {
      return data.article;
    }
  } catch (err) {
    console.warn(`[articleService] Falha ao consultar artigo remoto '${slugOrId}':`, err);
  }

  return null;
  }
);

/**
 * Mapeia o payload retornado da API (banco nativo ou DynamoDB) para o modelo BlogPost.
 */
function mapRemotePayloadToBlogPost(
  remote: RemoteArticlePayload,
  requestedLocale: BlogLocale,
  requestedSlug: string,
  localFallback?: BlogPost
): { post: BlogPost & { slug: BlogPostSlug }; blocks: EditorialBlock[] } {
  const isNative = Boolean(remote.contentBlocks && Array.isArray(remote.contentBlocks));
  const meta = (isNative ? remote : (remote.metadata ?? {})) as RemoteArticlePayload;

  const articleId = (meta.articleId || remote.articleId || localFallback?.articleId || "remote-article") as BlogPost["articleId"];
  const slug = (meta.slug || remote.slug || requestedSlug) as BlogPostSlug;
  const title = meta.title || remote.title || localFallback?.title || "";
  const seoTitle =
    meta.seoTitle ||
    remote.seoTitle ||
    meta.seo_title ||
    remote.seo_title ||
    localFallback?.seoTitle;
  const locale = (meta.locale || remote.locale || requestedLocale) as BlogLocale;
  const status = (meta.status || remote.status || localFallback?.status || "published") as BlogArticleStatus;
  const type = (meta.type || remote.type || localFallback?.type || "article") as BlogContentType;
  const category = meta.category || remote.category || localFallback?.category || "Carreira & Nichos";
  const remoteSection = meta.section || remote.section;
  const remotePublishedSection = meta.publishedSection || remote.publishedSection;
  const { section, publishedSection } = resolvePostSections(
    { slug, section: remoteSection, publishedSection: remotePublishedSection },
    localFallback,
  );
  const cluster = meta.cluster || remote.cluster || localFallback?.cluster;
  if (!cluster) {
    throw new Error(`Artigo remoto '${slug}' sem cluster editorial válido.`);
  }
  const description = meta.description || remote.description || localFallback?.description || title;
  const excerpt = meta.excerpt || remote.excerpt || localFallback?.excerpt || description;
  const heroAnswer = meta.heroAnswer || remote.heroAnswer || localFallback?.heroAnswer || description;
  const primaryQuestion = meta.primaryQuestion || remote.primaryQuestion || localFallback?.primaryQuestion || title;
  const authorName = meta.authorName || remote.authorName || localFallback?.authorName || "Genildo Burgos";
  const publishedAt = meta.publishedAt || remote.publishedAt || localFallback?.publishedAt;
  const updatedAt = meta.updatedAt || remote.updatedAt || localFallback?.updatedAt || new Date().toISOString();
  const editorialUpdatedAt =
    meta.editorialUpdatedAt ||
    remote.editorialUpdatedAt ||
    localFallback?.editorialUpdatedAt;
  const readingTime = meta.readingTime || remote.readingTime || localFallback?.readingTime || "6 min";
  const tags = Array.isArray(meta.tags) ? meta.tags : (localFallback?.tags ?? []);
  const wikidata = Array.isArray(meta.wikidata) ? meta.wikidata : localFallback?.wikidata;
  const relatedArticleIds = Array.isArray(meta.relatedArticleIds) ? meta.relatedArticleIds : (localFallback?.relatedArticleIds ?? []);
  const keyTakeaways = meta.keyTakeaways || localFallback?.keyTakeaways;
  const sources = meta.sources || localFallback?.sources;
  const faq = meta.faq || localFallback?.faq;
  const media = meta.media || localFallback?.media;
  const commercialTarget = (meta.commercialTarget ?? localFallback?.commercialTarget ?? null) as BlogCommercialTarget;
  const searchIntent = (meta.searchIntent || localFallback?.searchIntent || "informational") as BlogSearchIntent;

  let blocks: EditorialBlock[] = [];
  if (isNative && Array.isArray(remote.contentBlocks) && remote.contentBlocks.length > 0) {
    blocks = remote.contentBlocks as EditorialBlock[];
  } else {
    blocks = convertTextOrChunksToBlocks(remote.content, remote.chunks);
  }

  const post: BlogPost & { slug: BlogPostSlug } = {
    articleId,
    slug,
    primaryTopicId: meta.primaryTopicId || localFallback?.primaryTopicId || slug,
    status,
    title,
    seoTitle,
    type,
    description,
    excerpt,
    category,
    section,
    publishedSection,
    cluster: cluster as BlogCluster,
    searchIntent,
    primaryQuestion,
    locale,
    commercialTarget,
    recommendedOn: (meta.recommendedOn as BlogCommercialTarget[]) || localFallback?.recommendedOn || [],
    relatedArticleIds,
    publishedAt,
    updatedAt,
    editorialUpdatedAt,
    readingTime,
    authorName,
    heroAnswer,
    tags,
    wikidata,
    keyTakeaways,
    sources,
    faq,
    media,
    persona: meta.persona || localFallback?.persona,
  };

  return { post, blocks };
}

/**
 * Resolve o artigo por slug ou ID:
 * 1. Primeiro tenta na API remota (PostgreSQL / VPS) com cache ISR (Remote-First).
 * 2. Se a API estiver offline ou indisponível, recorre ao registro local como fallback resiliente.
 */
export const resolveArticleBySlug = cache(
  async function resolveArticleBySlug(
  locale: BlogLocale = "pt-BR",
  slug: string,
  options?: { skipCache?: boolean }
): Promise<ResolvedArticle | null> {
  const localPost = getBlogPostBySlug(locale, slug);

  // 1. Fonte Primária: Banco de Dados na API remota (VPS) via ISR (ou no-store para drafts)
  const remoteData = await fetchRemoteArticleData(slug, options);
  if (remoteData) {
    const { post, blocks } = mapRemotePayloadToBlogPost(remoteData, locale, slug, localPost);
    if (post.type === "news" && !post.publishedSection) return null;
    const tocItems = extractTocFromBlocks(blocks);
    let headingIndex = 0;
    const blocksWithHeadingIds = blocks.map((block) =>
      isTocHeading(block) ? { ...block, id: tocItems[headingIndex++].id } : block
    );
    return {
      post,
      blocks: blocksWithHeadingIds,
      tocItems,
      source: "remote",
    };
  }

  // 2. Resilient Fallback: Metadados locais se a API remota estiver inacessível
  if (localPost) {
    return {
      post: { ...localPost, slug: localPost.slug as BlogPostSlug },
      blocks: [],
      tocItems: [],
      source: "local",
    };
  }

  return null;
  }
);

/**
 * Publica um artigo ou rascunho através da API de produção.
 */
export async function publishRemoteArticle(
  articleId: string,
  reviewerName = "Genildo Burgos"
): Promise<{ success: boolean; article?: RemoteArticlePayload; error?: string }> {
  if (isDynamoConfigured()) {
    try {
      const existing = await getArticleFromDynamo(articleId);
      if (existing) {
        const now = new Date().toISOString();
        existing.status = "published";
        existing.reviewedAt = now;
        existing.reviewerName = reviewerName;
        if (!existing.publishedAt) {
          existing.publishedAt = now;
        }
        await saveArticleToDynamo(existing);
        return {
          success: true,
          article: {
            articleId: existing.articleId ?? existing.id,
            slug: existing.slug,
            title: existing.title,
            status: "published",
            publishedAt: existing.publishedAt,
          },
        };
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erro ao publicar no DynamoDB.";
      return { success: false, error: message };
    }
  }
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { success: false, error: "API base URL não configurada." };
  }

  try {
    const headers = buildApiHeaders();
    const res = await fetch(
      `${apiBaseUrl}/api/editorial/articles/${encodeURIComponent(articleId)}/publish`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ reviewerName }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      const errData = (await res.json().catch(() => ({}))) as { message?: string };
      return {
        success: false,
        error: errData.message || `Erro HTTP ${res.status} ao publicar artigo.`,
      };
    }

    const data = (await res.json()) as { article?: RemoteArticlePayload };
    return { success: true, article: data.article ?? (data as unknown as RemoteArticlePayload) };
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return {
      success: false,
      error: message,
    };
  }
}

/**
 * Busca a lista dos slugs mais lidos:
 * 1. Tenta buscar no DynamoDB (CONFIG#EDITORIAL / MOST_READ) sincronizado pelo GSC.
 * 2. Em caso de falha ou offline, utiliza o fallback resiliente.
 */
export const fetchMostReadSlugs = cache(
  async function fetchMostReadSlugs(fallbackSlugs: readonly string[] = []): Promise<string[]> {
    if (isCdnEditorialFirst()) {
      const cdnSlugs = await fetchCdnMostReadSlugs();
      if (cdnSlugs && cdnSlugs.length > 0) {
        return cdnSlugs;
      }
    }

    if (isDynamoConfigured()) {
      try {
        const record = await getMostReadFromDynamo();
        if (record && Array.isArray(record.slugs) && record.slugs.length > 0) {
          return record.slugs;
        }
      } catch (err) {
        console.warn("[articleService] Falha ao consultar mais lidos no DynamoDB:", err);
      }
    }
    return [...fallbackSlugs];
  }
);
