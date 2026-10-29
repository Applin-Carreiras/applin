import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  getArticleFromDynamo,
  listArticlesFromDynamo,
  saveArticleToDynamo,
  saveRevisionToDynamo,
  type DynamoArticleRecord,
} from "@/lib/db/dynamo";
import { randomUUID } from "node:crypto";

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

export async function GET(request: NextRequest) {
  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado neste ambiente." },
      { status: 503 }
    );
  }

  const { searchParams } = request.nextUrl;
  const slug = searchParams.get("slug");
  const status = searchParams.get("status") || undefined;
  const cluster = searchParams.get("cluster") || undefined;
  const category = searchParams.get("category") || undefined;
  const type = searchParams.get("type") || undefined;
  const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : 50;

  try {
    if (slug) {
      const article = await getArticleFromDynamo(slug);
      if (!article) {
        return NextResponse.json(
          { found: false, message: "Artigo não encontrado." },
          { status: 404 }
        );
      }
      return NextResponse.json({ found: true, article });
    }

    const articles = await listArticlesFromDynamo({
      status,
      cluster,
      category,
      type,
      limit,
    });

    return NextResponse.json({ articles, total: articles.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { message: "Não autorizado." },
      { status: 401 }
    );
  }

  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado neste ambiente." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as Partial<DynamoArticleRecord> | null;
    if (!body || !body.slug || !body.title) {
      return NextResponse.json(
        { message: "Os campos 'slug' e 'title' são obrigatórios." },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();
    const cleanSlug = body.slug.trim().toLowerCase();

    const existing = await getArticleFromDynamo(cleanSlug);

    const articleRecord: DynamoArticleRecord = {
      PK: `ARTICLE#${cleanSlug}`,
      SK: "METADATA",
      id: existing?.id || body.id || randomUUID(),
      articleId: body.articleId || existing?.articleId || cleanSlug,
      slug: cleanSlug,
      primaryTopicId: body.primaryTopicId || existing?.primaryTopicId || cleanSlug,
      locale: body.locale || existing?.locale || "pt-BR",
      status: body.status || existing?.status || "draft",
      type: body.type || existing?.type || "article",
      title: body.title,
      seoTitle: body.seoTitle || existing?.seoTitle || body.title,
      description: body.description || existing?.description || body.title,
      excerpt: body.excerpt || existing?.excerpt || body.description || body.title,
      heroAnswer: body.heroAnswer || existing?.heroAnswer,
      primaryQuestion: body.primaryQuestion || existing?.primaryQuestion,
      category: body.category || existing?.category || "Carreira & Nichos",
      cluster: body.cluster || existing?.cluster || "carreira",
      searchIntent: body.searchIntent || existing?.searchIntent || "informational",
      contentRole: body.contentRole || existing?.contentRole || "satellite",
      parentPillarId: body.parentPillarId || existing?.parentPillarId,
      primaryKeyword: body.primaryKeyword || existing?.primaryKeyword,
      secondaryKeywords: body.secondaryKeywords || existing?.secondaryKeywords || [],
      tags: body.tags || existing?.tags || [],
      readingTime: body.readingTime || existing?.readingTime || "6 min",
      keyTakeaways: body.keyTakeaways || existing?.keyTakeaways || [],
      faq: body.faq || existing?.faq || [],
      sources: body.sources || existing?.sources || [],
      media: body.media || existing?.media,
      commercialTarget: body.commercialTarget || existing?.commercialTarget || "/servicos",
      recommendedOn: body.recommendedOn || existing?.recommendedOn || ["/servicos"],
      relatedArticleIds: body.relatedArticleIds || existing?.relatedArticleIds || [],
      persona: body.persona || existing?.persona,
      contentBlocks: body.contentBlocks || existing?.contentBlocks || [],
      plainTextCache: body.plainTextCache || existing?.plainTextCache,
      authorName: body.authorName || existing?.authorName || "Genildo Burgos",
      reviewerName: body.reviewerName || existing?.reviewerName,
      factDate: body.factDate || existing?.factDate,
      eeatScore: body.eeatScore ?? existing?.eeatScore ?? 0,
      publishedAt: body.publishedAt || existing?.publishedAt,
      scheduledFor: body.scheduledFor || existing?.scheduledFor,
      reviewedAt: body.reviewedAt || existing?.reviewedAt,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };

    await saveArticleToDynamo(articleRecord);

    // Grava revisão de auditoria
    const revId = randomUUID();
    await saveRevisionToDynamo(cleanSlug, {
      id: revId,
      articleRecordId: articleRecord.id,
      slug: cleanSlug,
      revisionNumber: 1,
      title: articleRecord.title,
      seoTitle: articleRecord.seoTitle,
      description: articleRecord.description,
      contentBlocks: articleRecord.contentBlocks,
      plainTextCache: articleRecord.plainTextCache,
      changeSummary: "Edição via API Editorial",
      authorName: articleRecord.authorName,
      createdAt: now,
    });

    return NextResponse.json(
      { success: true, article: articleRecord },
      { status: existing ? 200 : 201 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}
