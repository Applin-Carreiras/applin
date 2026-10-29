import { cache } from "react";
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
import { extractTocFromBlocks } from "@/lib/editorial/blogToc";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export interface ResolvedArticle {
  post: BlogPost & { slug: BlogPostSlug };
  blocks: EditorialBlock[];
  tocItems: TocItem[];
  source: "local" | "remote";
}

export function getApiBaseUrl(): string {
  return (
    process.env.INTERNAL_API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    "https://api.genildoburgos.tech"
  )
    .trim()
    .replace(/\/$/, "");
}

export function getProjectApiKey(): string {
  return (
    process.env.APPLIN_PROJECT_API_KEY ??
    process.env.PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_PROJECT_API_KEY ??
    process.env.NEXT_PUBLIC_APPLIN_API_KEY ??
    ""
  ).trim();
}

export function getWorkspaceId(): string {
  return (
    process.env.APPLIN_WORKSPACE_ID ??
    process.env.WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_WORKSPACE_ID ??
    process.env.NEXT_PUBLIC_APPLIN_WORKSPACE_ID ??
    ""
  ).trim();
}

function buildApiHeaders(): Record<string, string> {
  const apiKey = getProjectApiKey();
  const workspaceId = getWorkspaceId();
  return {
    "Content-Type": "application/json",
    ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    ...(workspaceId ? { "x-workspace-id": workspaceId } : {}),
  };
}

export interface RemoteArticleListItem {
  id: string;
  sourceUri: string;
  title: string;
  seoTitle?: string;
  status: string;
  type?: string;
  cluster: string;
  category: string;
  slug: string;
  publishedAt?: string;
  updatedAt?: string;
  reviewedAt?: string;
  lastReviewedAt?: string;
  description?: string;
  excerpt?: string;
  authorName?: string;
  media?: {
    coverHorizontal?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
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
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return [];

  try {
    const headers = buildApiHeaders();

    const fetchOptions: RequestInit = {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(3500),
      body: JSON.stringify({
        limit: options?.limit ?? 200,
        offset: options?.offset ?? 0,
        cluster: options?.cluster,
        category: options?.category,
        status: options?.status ?? "published",
        type: options?.type,
      }),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: options?.type === "news" ? 300 : 3600,
              tags: [
                "blog-feed",
                ...(options?.type === "news" ? ["news-feed", "sitemap-news"] : []),
                ...(options?.cluster ? [`blog-cluster-${options.cluster}`] : []),
              ],
            },
          }),
    };

    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/blog/articles`,
      fetchOptions
    );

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
  const cluster = (rawCluster as BlogCluster) || localFallback?.cluster || "carreira";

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
    cluster,
    searchIntent: localFallback?.searchIntent || "informational",
    primaryQuestion: localFallback?.primaryQuestion || item.title,
    locale: "pt-BR",
    commercialTarget: localFallback?.commercialTarget || "/servicos",
    recommendedOn: localFallback?.recommendedOn || ["/servicos"],
    relatedArticleIds: localFallback?.relatedArticleIds || [],
    publishedAt,
    updatedAt,
    readingTime: localFallback?.readingTime || "6 min",
    authorName: item.authorName || localFallback?.authorName || "Genildo Burgos",
    heroAnswer:
      localFallback?.heroAnswer ||
      item.excerpt ||
      item.description ||
      item.title,
    tags: localFallback?.tags || [],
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
  const localPosts = blogPostsFromRegistry as readonly BlogPost[];
  try {
    const remoteItems = await fetchRemoteArticlesList({
      limit: options?.limit ?? 100,
      status: options?.status ?? "published",
      type: options?.type,
      cluster: options?.cluster,
      skipCache: options?.skipCache,
    });

    if (remoteItems && remoteItems.length > 0) {
      const localBySlug = new Map<string, BlogPost>();
      for (const p of localPosts) {
        localBySlug.set(p.slug, p);
      }

      const seenSlugs = new Set<string>();
      const combined: BlogPost[] = [];

      // 1. Processa artigos remotos da API (fonte autoritativa em tempo de execução)
      for (const item of remoteItems) {
        if (!item.slug || seenSlugs.has(item.slug)) continue;
        seenSlugs.add(item.slug);
        const fallback = localBySlug.get(item.slug);
        combined.push(mapRemoteListItemToBlogPost(item, fallback));
      }

      // 2. Se houver artigos locais não retornados na API, inclui como fallback resiliente
      for (const local of localPosts) {
        if (
          local.status === (options?.status ?? "published") &&
          !seenSlugs.has(local.slug) &&
          (!options?.type || local.type === options.type) &&
          (!options?.cluster || local.cluster === options.cluster)
        ) {
          seenSlugs.add(local.slug);
          combined.push(local);
        }
      }

      return combined.sort((a, b) => {
        const dateA = a.publishedAt ?? a.updatedAt;
        const dateB = b.publishedAt ?? b.updatedAt;
        return Date.parse(dateB) - Date.parse(dateA);
      });
    }
  } catch (err) {
    console.warn("[articleService] Falha ao consultar artigos ao vivo:", err);
  }

  // Fallback offline / build local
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
 * Converte chunks ou texto puro do RAG para blocos AST estruturados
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
  readingTime?: string;
  tags?: string[];
  relatedArticleIds?: string[];
  keyTakeaways?: string[];
  sources?: Array<{ title: string; url: string; publisher?: string; accessedAt?: string; isPrimary?: boolean }>;
  faq?: Array<{ question: string; answer: string }>;
  media?: { coverHorizontal?: string; coverSquare?: string; coverAlt?: string };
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
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return null;

  try {
    const headers = buildApiHeaders();

    const fetchOptions: RequestInit = {
      method: "POST",
      headers,
      signal: AbortSignal.timeout(3500),
      body: JSON.stringify({ slugOrId }),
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
      `${apiBaseUrl}/v1/products/applin/blog/articles`,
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
 * Mapeia o payload retornado da API (banco nativo ou RAG) para o modelo BlogPost.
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
  const cluster = (meta.cluster || remote.cluster || localFallback?.cluster || "carreira") as BlogCluster;
  const description = meta.description || remote.description || localFallback?.description || title;
  const excerpt = meta.excerpt || remote.excerpt || localFallback?.excerpt || description;
  const heroAnswer = meta.heroAnswer || remote.heroAnswer || localFallback?.heroAnswer || description;
  const primaryQuestion = meta.primaryQuestion || remote.primaryQuestion || localFallback?.primaryQuestion || title;
  const authorName = meta.authorName || remote.authorName || localFallback?.authorName || "Genildo Burgos";
  const publishedAt = meta.publishedAt || remote.publishedAt || localFallback?.publishedAt;
  const updatedAt = meta.updatedAt || remote.updatedAt || localFallback?.updatedAt || new Date().toISOString();
  const readingTime = meta.readingTime || remote.readingTime || localFallback?.readingTime || "6 min";
  const tags = Array.isArray(meta.tags) ? meta.tags : (localFallback?.tags ?? []);
  const relatedArticleIds = Array.isArray(meta.relatedArticleIds) ? meta.relatedArticleIds : (localFallback?.relatedArticleIds ?? []);
  const keyTakeaways = meta.keyTakeaways || localFallback?.keyTakeaways;
  const sources = meta.sources || localFallback?.sources;
  const faq = meta.faq || localFallback?.faq;
  const media = meta.media || localFallback?.media;
  const commercialTarget = (meta.commercialTarget || localFallback?.commercialTarget || "/servicos") as BlogCommercialTarget;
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
    cluster,
    searchIntent,
    primaryQuestion,
    locale,
    commercialTarget,
    recommendedOn: (meta.recommendedOn as BlogCommercialTarget[]) || localFallback?.recommendedOn || ["/servicos"],
    relatedArticleIds,
    publishedAt,
    updatedAt,
    readingTime,
    authorName,
    heroAnswer,
    tags,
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
    return {
      post,
      blocks,
      tocItems: extractTocFromBlocks(blocks),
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
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) {
    return { success: false, error: "API base URL não configurada." };
  }

  try {
    const headers = buildApiHeaders();
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/blog/articles/${encodeURIComponent(articleId)}/publish`,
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

/* -------------------------------------------------------------------------- */
/* Editorial control panel (drafts / queue / pipeline) HTTP wrappers          */
/* -------------------------------------------------------------------------- */

/**
 * Registro completo de um rascunho editorial retornado pelo endpoint
 * `editorial/drafts`. Diferente de `RemoteArticleListItem`, este inclui o
 * `eeatScore` (checagem de IA) usado pelos badges do Kanban.
 */
export interface DraftArticleRecord {
  id: string;
  slug?: string;
  title: string;
  status: string;
  type?: string;
  cluster?: string;
  category?: string;
  authorName?: string;
  eeatScore?: number;
  publishedAt?: string;
  updatedAt?: string;
  createdAt?: string;
  description?: string;
  excerpt?: string;
  media?: {
    coverHorizontal?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
}

/** Item do backlog (pauta) no endpoint `editorial/queue`. */
export interface BacklogQueueItem {
  id: string;
  title: string;
  contentType: "NEWS" | "EVERGREEN" | "DECAY";
  status:
    | "PENDING"
    | "APPROVED"
    | "REJECTED"
    | "PROCESSING"
    | "DRAFTED"
    | "COMPLETED"
    | "PUBLISHED"
    | "FAILED";
  cluster?: string;
  summary?: string;
  relevanceScore: number;
  sourceUrl?: string;
  approvedBy?: string;
  articleId?: string;
  createdAt: string;
  updatedAt: string;
}

/** Métricas consolidadas do backlog (`editorial/queue/stats`). */
export interface BacklogStats {
  total: number;
  pending: number;
  approved: number;
  rejected: number;
  processing: number;
  drafted: number;
  completed: number;
  published: number;
  failed: number;
  byType: {
    news: number;
    evergreen: number;
    decay: number;
  };
}

/** Execução do pipeline editorial (`editorial/pipeline/runs`). */
export interface PipelineRun {
  id?: string;
  pipelineType?: string;
  status?: string;
  createdAt?: string;
  finishedAt?: string;
  itemsProcessed?: number;
}

/**
 * Resultado tipado para as mutações do painel editorial. Nunca lança: em caso
 * de falha resolve para `{ success: false, error }`.
 */
export interface EditorialMutationResult {
  success: boolean;
  error?: string;
  published?: boolean;
  status?: string;
  slug?: string;
  type?: string;
}

async function extractApiErrorMessage(res: Response, fallback: string): Promise<string> {
  const errData = (await res.json().catch(() => ({}))) as { message?: string };
  return errData.message || fallback;
}

/**
 * Lista rascunhos/pautas em redação via `editorial/drafts`.
 * Retorna os registros completos (incluindo `eeatScore`). Resiliente: `[]` em falha.
 */
export async function listDraftArticles(options?: {
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<DraftArticleRecord[]> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return [];

  try {
    const params = new URLSearchParams();
    if (options?.status) params.set("status", options.status);
    if (typeof options?.limit === "number") params.set("limit", String(options.limit));
    if (typeof options?.offset === "number") params.set("offset", String(options.offset));
    const query = params.toString();

    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/drafts${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers: buildApiHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) return [];

    const data = (await res.json()) as { articles?: DraftArticleRecord[] };
    return data.articles ?? [];
  } catch (err) {
    console.warn("[articleService] Falha ao listar rascunhos editoriais:", err);
    return [];
  }
}

/**
 * Aprova um rascunho via `editorial/drafts/:id/approve`.
 * Com `publishImmediately: true` o gb publica na hora e retorna
 * `{ published: true, status: 'published', article }`, cujo slug/type são repassados.
 */
export async function approveDraft(
  id: string,
  opts?: { reviewerName?: string; publishImmediately?: boolean }
): Promise<EditorialMutationResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/drafts/${encodeURIComponent(id)}/approve`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify({
          reviewerName: opts?.reviewerName,
          publishImmediately: opts?.publishImmediately,
        }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao aprovar rascunho.`),
      };
    }

    const data = (await res.json()) as {
      published?: boolean;
      status?: string;
      article?: { slug?: string; type?: string };
    };
    return {
      success: true,
      published: data.published,
      status: data.status,
      slug: data.article?.slug,
      type: data.article?.type,
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}

/** Rejeita um rascunho via `editorial/drafts/:id/reject`. */
export async function rejectDraft(id: string, reason?: string): Promise<EditorialMutationResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/drafts/${encodeURIComponent(id)}/reject`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify({ reason }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao rejeitar rascunho.`),
      };
    }

    const data = (await res.json()) as { status?: string };
    return { success: true, status: data.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}

/**
 * Dispara um upgrade de rascunho via `editorial/drafts/:id/upgrade`.
 * O `EditorialUpgradeDraftDto` é opcional-pesado, então aceitamos um objeto
 * genérico (passthrough) com default `{}`.
 */
export async function upgradeDraft(
  id: string,
  body?: Record<string, unknown>
): Promise<EditorialMutationResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/drafts/${encodeURIComponent(id)}/upgrade`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify(body ?? {}),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao atualizar rascunho.`),
      };
    }

    const data = (await res.json()) as { status?: string };
    return { success: true, status: data.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}

/**
 * Lista o backlog de pautas via `editorial/queue`.
 * Resiliente: `{ items: [], total: 0 }` em falha.
 */
export async function listBacklogQueue(options?: {
  status?: string;
  contentType?: string;
  limit?: number;
  offset?: number;
}): Promise<{ items: BacklogQueueItem[]; total: number }> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { items: [], total: 0 };

  try {
    const params = new URLSearchParams();
    if (options?.status) params.set("status", options.status);
    if (options?.contentType) params.set("contentType", options.contentType);
    if (typeof options?.limit === "number") params.set("limit", String(options.limit));
    if (typeof options?.offset === "number") params.set("offset", String(options.offset));
    const query = params.toString();

    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/queue${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers: buildApiHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) return { items: [], total: 0 };

    const data = (await res.json()) as { items?: BacklogQueueItem[]; total?: number };
    return { items: data.items ?? [], total: data.total ?? 0 };
  } catch (err) {
    console.warn("[articleService] Falha ao listar backlog editorial:", err);
    return { items: [], total: 0 };
  }
}

/** Métricas consolidadas do backlog via `editorial/queue/stats`. `null` em falha. */
export async function getBacklogStats(): Promise<BacklogStats | null> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return null;

  try {
    const res = await fetch(`${apiBaseUrl}/v1/products/applin/editorial/queue/stats`, {
      method: "GET",
      headers: buildApiHeaders(),
      cache: "no-store",
    });

    if (!res.ok) return null;

    return (await res.json()) as BacklogStats;
  } catch (err) {
    console.warn("[articleService] Falha ao consultar estatísticas do backlog:", err);
    return null;
  }
}

/**
 * Aprova uma pauta do backlog via `editorial/queue/:id/approve`.
 *
 * IMPORTANTE: esta ação é EVENT-DRIVEN — ao aprovar, o EditorialQueueService do
 * gb enfileira IMEDIATAMENTE o agente Writer na fila do BullMQ (zero delay). Não
 * é necessário esperar nenhuma cron; as crons são apenas rede de segurança.
 */
export async function approveBacklogItem(
  id: string,
  reviewerName?: string
): Promise<EditorialMutationResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/queue/${encodeURIComponent(id)}/approve`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify({ reviewerName }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao aprovar pauta.`),
      };
    }

    const data = (await res.json()) as { status?: string };
    return { success: true, status: data.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}

/** Rejeita uma pauta do backlog via `editorial/queue/:id/reject`. */
export async function rejectBacklogItem(
  id: string,
  reason?: string
): Promise<EditorialMutationResult> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/queue/${encodeURIComponent(id)}/reject`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify({ reason }),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao rejeitar pauta.`),
      };
    }

    const data = (await res.json()) as { status?: string };
    return { success: true, status: data.status };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}

/**
 * Lista execuções do pipeline via `editorial/pipeline/runs`.
 * O gb retorna `{ total, runs }`; devolve `runs`. Resiliente: `[]` em falha.
 */
export async function listPipelineRuns(options?: {
  limit?: number;
  offset?: number;
  pipelineType?: string;
  status?: string;
}): Promise<PipelineRun[]> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return [];

  try {
    const params = new URLSearchParams();
    if (typeof options?.limit === "number") params.set("limit", String(options.limit));
    if (typeof options?.offset === "number") params.set("offset", String(options.offset));
    if (options?.pipelineType) params.set("pipelineType", options.pipelineType);
    if (options?.status) params.set("status", options.status);
    const query = params.toString();

    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/pipeline/runs${query ? `?${query}` : ""}`,
      {
        method: "GET",
        headers: buildApiHeaders(),
        cache: "no-store",
      }
    );

    if (!res.ok) return [];

    const data = (await res.json()) as { runs?: PipelineRun[] };
    return data.runs ?? [];
  } catch (err) {
    console.warn("[articleService] Falha ao listar execuções do pipeline:", err);
    return [];
  }
}

/**
 * Dispara manualmente um lote de geração via `editorial/pipeline/cron/trigger`
 * (alias `/pipeline/batch`). Alimenta o botão de trigger manual da aba Configurações.
 */
export async function triggerDraftBatch(body?: {
  batchSize?: number;
  type?: "article" | "news";
  forceSeed?: boolean;
}): Promise<{ success: boolean; error?: string; report?: unknown }> {
  const apiBaseUrl = getApiBaseUrl();
  if (!apiBaseUrl) return { success: false, error: "API base URL não configurada." };

  try {
    const res = await fetch(
      `${apiBaseUrl}/v1/products/applin/editorial/pipeline/cron/trigger`,
      {
        method: "POST",
        headers: buildApiHeaders(),
        body: JSON.stringify(body ?? {}),
        cache: "no-store",
      }
    );

    if (!res.ok) {
      return {
        success: false,
        error: await extractApiErrorMessage(res, `Erro HTTP ${res.status} ao disparar lote.`),
      };
    }

    const report = (await res.json()) as unknown;
    return { success: true, report };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Falha na comunicação com a API remota.";
    return { success: false, error: message };
  }
}
