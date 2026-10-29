import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  getArticleFromDynamo,
  saveArticleToDynamo,
} from "@/lib/db/dynamo";
import { revalidatePath, revalidateTag } from "next/cache";
import { notifyIndexNow } from "@/lib/seo/indexnow";

export const dynamic = "force-dynamic";

function isAuthorized(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const apiKey = request.headers.get("x-api-key") || token;
  const draftSecret = process.env.EDITORIAL_DRAFTS_SECRET?.trim();
  const projectApiKey =
    process.env.APPLIN_PROJECT_API_KEY?.trim() ||
    process.env.PROJECT_API_KEY?.trim() ||
    "pk_applin_live_8f3d91a27b4e";

  if (draftSecret && (token === draftSecret || apiKey === draftSecret)) return true;
  if (projectApiKey && (token === projectApiKey || apiKey === projectApiKey)) return true;
  return false;
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado neste ambiente." },
      { status: 503 }
    );
  }

  const { slug } = await params;
  if (!slug) {
    return NextResponse.json(
      { message: "Slug do artigo é obrigatório." },
      { status: 400 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      reviewerName?: string;
    };

    const article = await getArticleFromDynamo(slug);
    if (!article) {
      return NextResponse.json(
        { message: `Artigo '${slug}' não encontrado.` },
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

    // Revalidação On-Demand de cache ISR
    try {
      revalidatePath(`/blog/${article.slug}`);
      revalidatePath("/blog");
      revalidatePath("/sitemap.xml");
      revalidateTag("blog-feed", "default");
      revalidateTag(`blog-post-${article.slug}`, "default");
    } catch (cacheErr) {
      console.warn("[publishRoute] Falha ao revalidar cache:", cacheErr);
    }

    // Notificação instantânea IndexNow (Bing, Yandex, Seznam, Naver)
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
