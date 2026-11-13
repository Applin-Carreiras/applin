import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import {
  fetchApprovedArticleComments,
  saveArticleCommentInDynamo,
} from "@/lib/db/dynamo";
import { validateCommentSubmission } from "@/lib/editorial/comments";

export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  props: { params: Promise<{ slug: string }> }
) {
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
      text,
    });

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error || "Dados do comentário inválidos" },
        { status: 400 }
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
      // Retorna sucesso com status pendente caso o DynamoDB esteja em fallback offline
      return NextResponse.json(
        {
          comment: {
            id: `local-${Date.now()}`,
            articleSlug: slug,
            authorName,
            text,
            createdAt: new Date().toISOString(),
            status: "pending",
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

    return NextResponse.json({ comment: saved }, { status: 201 });
  } catch (err) {
    console.error("[api/comments] Erro ao processar comentário:", err);
    return NextResponse.json(
      { error: "Erro interno ao processar comentário." },
      { status: 500 }
    );
  }
}
