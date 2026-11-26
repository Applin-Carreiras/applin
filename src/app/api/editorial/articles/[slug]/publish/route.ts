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
  const projectApiKey = process.env.APPLIN_PROJECT_API_KEY?.trim();
  if (!projectApiKey) return false;

  const authHeader = request.headers.get("authorization") || "";
  const token = authHeader.replace(/^Bearer\s+/i, "").trim();
  const apiKey = request.headers.get("x-api-key") || token;

  return apiKey === projectApiKey;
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

    const isNews = article.type === "news";
    const articlePath = isNews ? `/noticias/${article.slug}` : `/blog/${article.slug}`;

    // Revalidação On-Demand de cache ISR
    try {
      revalidatePath(articlePath);
      if (isNews) {
        revalidatePath("/noticias");
        revalidatePath("/news-sitemap.xml");
        revalidateTag("news-feed", "default");
        revalidateTag("sitemap-news", "default");
      } else {
        revalidatePath("/blog");
      }
      revalidatePath("/feed.xml");
      revalidatePath("/sitemap.xml");
      revalidateTag("blog-feed", "default");
      revalidateTag(`blog-post-${article.slug}`, "default");
    } catch (cacheErr) {
      console.warn("[publishRoute] Falha ao revalidar cache:", cacheErr);
    }

    // Notificação instantânea IndexNow (Bing, Yandex, Seznam, Naver)
    const indexNowPaths = isNews
      ? [articlePath, "/noticias", "/news-sitemap.xml", "/feed.xml"]
      : [articlePath, "/blog", "/feed.xml"];

    const indexNowResult = await notifyIndexNow(indexNowPaths).catch((err) => ({
      success: false,
      status: 0,
      urls: [`https://applin.com.br${articlePath}`],
      error: err instanceof Error ? err.message : String(err),
    }));

    return NextResponse.json({
      success: true,
      published: true,
      article: {
        id: article.id,
        slug: article.slug,
        type: article.type,
        url: `https://applin.com.br${articlePath}`,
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
