"use server";

import { revalidatePath } from "next/cache";
import {
  approveBacklogItem,
  approveDraft,
  publishRemoteArticle,
  rejectBacklogItem,
  rejectDraft,
  triggerDraftBatch,
  upgradeDraft,
  type EditorialMutationResult,
} from "@/lib/editorial/articleService";
import { assertDraftAccess, revokeDraftAccess } from "@/lib/editorial/draftGuard";

export interface PublishDraftResult {
  success: boolean;
  slug?: string;
  type?: string;
  error?: string;
}

export interface EditorialActionResult {
  success: boolean;
  error?: string;
  published?: boolean;
  status?: string;
  slug?: string;
  type?: string;
}

export interface TriggerBatchResult {
  success: boolean;
  error?: string;
  report?: unknown;
}

export async function lockDraftSessionAction(): Promise<void> {
  await revokeDraftAccess();
  try {
    revalidatePath("/drafts");
  } catch {}
}

export async function publishDraftAction(
  articleId: string,
  reviewerName = "Genildo Burgos"
): Promise<PublishDraftResult> {
  await assertDraftAccess();

  if (!articleId) {
    return { success: false, error: "Identificador do artigo ausente." };
  }

  const result = await publishRemoteArticle(articleId, reviewerName);

  if (!result.success || !result.article) {
    return {
      success: false,
      error: result.error || "Não foi possível publicar o artigo.",
    };
  }

  const slug = result.article.slug;
  const type = result.article.type ?? "article";

  // Revalida páginas afetadas
  try {
    revalidatePath("/drafts");
    if (slug) {
      revalidatePath(`/drafts/${slug}`);
      if (type === "news") {
        revalidatePath(`/noticias/${slug}`);
        revalidatePath("/noticias");
        revalidatePath("/sitemap-news.xml");
      } else {
        revalidatePath(`/blog/${slug}`);
        revalidatePath("/blog");
      }
    }
    revalidatePath("/feed.xml");
    revalidatePath("/sitemap.xml");
  } catch (err) {
    console.warn("[publishDraftAction] Falha ao revalidar caminhos locais:", err);
  }

  return {
    success: true,
    slug,
    type,
  };
}

/**
 * Revalida os caminhos públicos afetados quando um artigo é publicado
 * (aprovação com publicação imediata). Espelha a lógica de publishDraftAction.
 */
function revalidatePublishedPaths(slug?: string, type?: string): void {
  try {
    revalidatePath("/drafts");
    if (slug) {
      revalidatePath(`/drafts/${slug}`);
      if (type === "news") {
        revalidatePath(`/noticias/${slug}`);
        revalidatePath("/noticias");
        revalidatePath("/sitemap-news.xml");
      } else {
        revalidatePath(`/blog/${slug}`);
        revalidatePath("/blog");
      }
    }
    revalidatePath("/feed.xml");
    revalidatePath("/sitemap.xml");
  } catch (err) {
    console.warn("[editorial actions] Falha ao revalidar caminhos públicos:", err);
  }
}

function toActionResult(result: EditorialMutationResult): EditorialActionResult {
  return {
    success: result.success,
    error: result.error,
    published: result.published,
    status: result.status,
    slug: result.slug,
    type: result.type,
  };
}

export async function approveDraftAction(
  articleId: string,
  opts?: { reviewerName?: string; publishImmediately?: boolean }
): Promise<EditorialActionResult> {
  await assertDraftAccess();

  if (!articleId) {
    return { success: false, error: "Identificador do artigo ausente." };
  }

  const result = await approveDraft(articleId, opts);

  if (!result.success) {
    return toActionResult(result);
  }

  // Se publicou imediatamente, revalida também os caminhos públicos.
  if (result.published || opts?.publishImmediately) {
    revalidatePublishedPaths(result.slug, result.type);
  } else {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[approveDraftAction] Falha ao revalidar /drafts:", err);
    }
  }

  return toActionResult(result);
}

export async function rejectDraftAction(
  articleId: string,
  reason?: string
): Promise<EditorialActionResult> {
  await assertDraftAccess();

  if (!articleId) {
    return { success: false, error: "Identificador do artigo ausente." };
  }

  const result = await rejectDraft(articleId, reason);

  if (result.success) {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[rejectDraftAction] Falha ao revalidar /drafts:", err);
    }
  }

  return toActionResult(result);
}

export async function upgradeDraftAction(
  articleId: string,
  body?: Record<string, unknown>
): Promise<EditorialActionResult> {
  await assertDraftAccess();

  if (!articleId) {
    return { success: false, error: "Identificador do artigo ausente." };
  }

  const result = await upgradeDraft(articleId, body);

  if (result.success) {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[upgradeDraftAction] Falha ao revalidar /drafts:", err);
    }
  }

  return toActionResult(result);
}

/**
 * Aprova uma pauta do backlog. EVENT-DRIVEN: a aprovação enfileira o agente
 * Writer imediatamente no gb (zero delay); não é preciso esperar a cron.
 */
export async function approveQueueItemAction(
  id: string,
  reviewerName?: string
): Promise<EditorialActionResult> {
  await assertDraftAccess();

  if (!id) {
    return { success: false, error: "Identificador da pauta ausente." };
  }

  const result = await approveBacklogItem(id, reviewerName);

  if (result.success) {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[approveQueueItemAction] Falha ao revalidar /drafts:", err);
    }
  }

  return toActionResult(result);
}

export async function rejectQueueItemAction(
  id: string,
  reason?: string
): Promise<EditorialActionResult> {
  await assertDraftAccess();

  if (!id) {
    return { success: false, error: "Identificador da pauta ausente." };
  }

  const result = await rejectBacklogItem(id, reason);

  if (result.success) {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[rejectQueueItemAction] Falha ao revalidar /drafts:", err);
    }
  }

  return toActionResult(result);
}

export async function triggerDraftBatchAction(body?: {
  batchSize?: number;
  type?: "article" | "news";
  forceSeed?: boolean;
}): Promise<TriggerBatchResult> {
  await assertDraftAccess();

  const result = await triggerDraftBatch(body);

  if (result.success) {
    try {
      revalidatePath("/drafts");
    } catch (err) {
      console.warn("[triggerDraftBatchAction] Falha ao revalidar /drafts:", err);
    }
  }

  return result;
}
