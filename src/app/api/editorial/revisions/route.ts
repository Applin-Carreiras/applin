import { type NextRequest, NextResponse } from "next/server";
import { isDynamoConfigured, listRevisionsFromDynamo } from "@/lib/db/dynamo";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isDynamoConfigured()) {
    return NextResponse.json(
      { message: "DynamoDB não está configurado neste ambiente." },
      { status: 503 }
    );
  }

  const slug = request.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json(
      { message: "O parâmetro 'slug' é obrigatório." },
      { status: 400 }
    );
  }

  const limit = request.nextUrl.searchParams.get("limit")
    ? Number(request.nextUrl.searchParams.get("limit"))
    : 20;

  try {
    const revisions = await listRevisionsFromDynamo(slug, limit);
    return NextResponse.json({ slug, revisions, total: revisions.length });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}
