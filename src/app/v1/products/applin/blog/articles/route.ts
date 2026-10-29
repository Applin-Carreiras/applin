import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  getArticleFromDynamo,
  listArticlesFromDynamo,
} from "@/lib/db/dynamo";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      slugOrId?: string;
      limit?: number;
      offset?: number;
      status?: string;
      cluster?: string;
      category?: string;
      type?: string;
    };

    if (body.slugOrId) {
      const article = await getArticleFromDynamo(body.slugOrId);
      if (!article) {
        return NextResponse.json({ found: false }, { status: 404 });
      }
      return NextResponse.json({ found: true, article });
    }

    const items = await listArticlesFromDynamo({
      status: body.status ?? "published",
      cluster: body.cluster,
      category: body.category,
      type: body.type,
      limit: body.limit ?? 200,
    });

    const articles = items.map((item) => ({
      id: item.id,
      sourceUri: `applin/blog/${item.slug}`,
      title: item.title,
      seoTitle: item.seoTitle,
      status: item.status,
      type: item.type,
      cluster: item.cluster,
      category: item.category ?? "Carreira & Nichos",
      slug: item.slug,
      publishedAt: item.publishedAt,
      updatedAt: item.updatedAt,
      reviewedAt: item.reviewedAt,
      description: item.description,
      excerpt: item.excerpt,
      authorName: item.authorName,
      media: item.media,
    }));

    return NextResponse.json({ articles, total: articles.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}
