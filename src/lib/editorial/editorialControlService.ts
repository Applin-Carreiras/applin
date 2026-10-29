import { isDynamoConfigured, listArticlesFromDynamo } from "@/lib/db/dynamo";
import {
  getApiBaseUrl,
  buildApiHeaders,
} from "./articleApiConfig";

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
 * Lista rascunhos/pautas em redação via `editorial/drafts` ou DynamoDB.
 * Retorna os registros completos (incluindo `eeatScore`). Resiliente: `[]` em falha.
 */
export async function listDraftArticles(options?: {
  status?: string;
  limit?: number;
  offset?: number;
}): Promise<DraftArticleRecord[]> {
  if (isDynamoConfigured()) {
    try {
      const items = await listArticlesFromDynamo({
        status: options?.status ?? "draft",
        limit: options?.limit ?? 50,
      });
      return items.map((i) => ({
        id: i.id,
        slug: i.slug,
        title: i.title,
        status: i.status,
        type: i.type,
        cluster: i.cluster,
        category: i.category,
        authorName: i.authorName,
        eeatScore: i.eeatScore,
        publishedAt: i.publishedAt,
        updatedAt: i.updatedAt,
        createdAt: i.createdAt,
        description: i.description,
        excerpt: i.excerpt,
        media: i.media,
      }));
    } catch (err) {
      console.warn("[editorialControlService] Falha ao listar rascunhos do DynamoDB:", err);
    }
  }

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
    console.warn("[editorialControlService] Falha ao listar rascunhos editoriais:", err);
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
    console.warn("[editorialControlService] Falha ao listar backlog editorial:", err);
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
    console.warn("[editorialControlService] Falha ao consultar estatísticas do backlog:", err);
    return null;
  }
}

/**
 * Aprova uma pauta do backlog via `editorial/queue/:id/approve`.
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
    console.warn("[editorialControlService] Falha ao listar execuções do pipeline:", err);
    return [];
  }
}

/**
 * Dispara manualmente um lote de geração via `editorial/pipeline/cron/trigger`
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
