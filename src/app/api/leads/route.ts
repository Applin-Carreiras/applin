import { type NextRequest, NextResponse } from "next/server";
import { buildLeadBackendHeaders, getLeadBackendUrl } from "@/lib/funnel/leadBackend";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Payload JSON inválido ou ausente." },
        { status: 400 }
      );
    }

    const email = typeof body.email === "string" ? body.email.trim() : "";
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { message: "O campo e-mail é obrigatório e deve ser válido." },
        { status: 400 }
      );
    }

    const backendUrl = `${getLeadBackendUrl()}/v1/products/applin/leads`;
    const headers = buildLeadBackendHeaders(request.headers);

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers,
      body: JSON.stringify(body),
    });

    const data = await backendResponse.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendResponse.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno no proxy de leads";
    return NextResponse.json(
      { message: "Falha de comunicação com o serviço de leads.", details: message },
      { status: 502 }
    );
  }
}
