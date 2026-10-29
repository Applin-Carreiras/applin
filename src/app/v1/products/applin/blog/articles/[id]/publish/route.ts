import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  getArticleFromDynamo,
  saveArticleToDynamo,
} from "@/lib/db/dynamo";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyIndexNow } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado." },
      { status: 503 }
    );
  }

  const { id } = await params;
  try {
    const body = (await request.json().catch(() => ({}))) as {
      reviewerName?: string;
    };

    const article = await getArticleFromDynamo(id);
    if (!article) {
      return NextResponse.json(
        { message: `Artigo '${id}' não encontrado.` },
        { status: 404 }
      );
    }

    const now = new Date().toISOString();
    article.status = "published";
    article.reviewedAt = now;
    article.reviewerName = body.reviewerName || "Genildo Burgos";
    if (!article.publishedAt) {
      article.publishedAt = now;
    }
    article.updatedAt = now;

    await saveArticleToDynamo(article);

    try {
      revalidatePath(`/blog/${article.slug}`);
      revalidatePath("/blog");
      revalidatePath("/sitemap.xml");
      revalidateTag("blog-feed", "default");
      revalidateTag(`blog-post-${article.slug}`, "default");
    } catch (cacheErr) {
      console.warn("[v1PublishRoute] Falha ao revalidar cache:", cacheErr);
    }

    const indexNowResult = await notifyIndexNow([
      `/blog/${article.slug}`,
      "/blog",
    ]).catch((err) => ({
      success: false,
      status: 0,
      urls: [`https://applin.com.br/blog/${article.slug}`],
      error: err instanceof Error ? err.message : String(err),
    }));

    return NextResponse.json({
      success: true,
      published: true,
      article: {
        id: article.id,
        slug: article.slug,
        title: article.title,
        status: article.status,
        publishedAt: article.publishedAt,
      },
      indexNow: indexNowResult,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}
