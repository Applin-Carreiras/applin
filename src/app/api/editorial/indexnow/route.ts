import { type NextRequest, NextResponse } from "next/server";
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

export async function POST(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json({ message: "Não autorizado." }, { status: 401 });
  }

  try {
    const body = (await request.json().catch(() => null)) as {
      urls?: string | string[];
      url?: string;
    } | null;

    if (!body) {
      return NextResponse.json(
        { message: "Payload JSON inválido ou ausente." },
        { status: 400 }
      );
    }

    const targetUrls = body.urls || body.url;
    if (!targetUrls || (Array.isArray(targetUrls) && targetUrls.length === 0)) {
      return NextResponse.json(
        { message: "Campo 'urls' ou 'url' é obrigatório." },
        { status: 400 }
      );
    }

    const result = await notifyIndexNow(targetUrls);

    return NextResponse.json(result, {
      status: result.success ? 200 : 502,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno";
    return NextResponse.json({ message }, { status: 500 });
  }
}
