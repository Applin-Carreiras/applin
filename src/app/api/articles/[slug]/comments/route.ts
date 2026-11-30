import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  fetchApprovedArticleComments,
  saveArticleCommentInDynamo,
} from "@/lib/db/dynamo";
import { validateCommentSubmission } from "@/lib/editorial/comments";
import { isCommentsFeatureEnabled } from "@/lib/features";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  props: { params: Promise<{ slug: string }> }
) {
  if (!isCommentsFeatureEnabled()) {
    return NextResponse.json(
      { error: "A participação dos leitores está temporariamente suspensa." },
      { status: 410, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { slug } = await props.params;

  if (!slug || slug.trim() === "") {
    return NextResponse.json({ error: "Slug inválido" }, { status: 400 });
  }

  const comments = await fetchApprovedArticleComments(slug);

  return NextResponse.json(
    { comments, total: comments.length },
    {
      status: 200,
      headers: {
        "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}

export async function POST(
  request: Request,
  props: { params: Promise<{ slug: string }> }
) {
  if (!isCommentsFeatureEnabled()) {
    return NextResponse.json(
      { error: "A participação dos leitores está temporariamente suspensa." },
      { status: 410, headers: { "Cache-Control": "no-store" } },
    );
  }

  const { slug } = await props.params;

  if (!slug || slug.trim() === "") {
    return NextResponse.json({ error: "Slug inválido" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const authorName = String(body.authorName || "").trim();
    const text = String(body.text || "").trim();
    const authorEmail = body.authorEmail ? String(body.authorEmail).trim() : undefined;
    const authorId = body.authorId ? String(body.authorId).trim() : undefined;

    const validation = validateCommentSubmission({
      articleSlug: slug,
      authorName,
      authorEmail,
      authorId,
      text,
    });

    if (!validation.valid) {
      const isAuthError = !authorEmail && !authorId;
      return NextResponse.json(
        {
          approved: false,
          error: validation.error || "Dados do comentário inválidos.",
          requireAuth: isAuthError,
        },
        { status: isAuthError ? 401 : 422 }
      );
    }

    const saved = await saveArticleCommentInDynamo({
      articleSlug: slug,
      authorName,
      text,
      authorEmail,
      authorId,
    });

    if (!saved) {
      // Retorna sucesso aprovado caso o DynamoDB esteja em fallback offline/local
      return NextResponse.json(
        {
          approved: true,
          comment: {
            id: `local-${Date.now()}`,
            articleSlug: slug,
            authorName,
            authorEmail,
            authorId,
            text,
            createdAt: new Date().toISOString(),
            status: "approved",
          },
          fallback: true,
        },
        { status: 201 }
      );
    }

    if (saved && saved.status === "approved") {
      try {
        revalidatePath(`/blog/${slug}`);
      } catch {
        // revalidação silenciosa
      }
    }

    return NextResponse.json(
      { approved: true, comment: saved },
      { status: 201 }
    );
  } catch (err) {
    console.error("[api/comments] Erro ao processar comentário:", err);
    return NextResponse.json(
      { error: "Erro interno ao processar comentário." },
      { status: 500 }
    );
  }
}
