"use server";

import { revalidatePath } from "next/cache";
import { publishRemoteArticle } from "@/lib/editorial/articleService";
import { assertDraftAccess, revokeDraftAccess } from "@/lib/editorial/draftGuard";

export interface PublishDraftResult {
  success: boolean;
  slug?: string;
  type?: string;
  error?: string;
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
