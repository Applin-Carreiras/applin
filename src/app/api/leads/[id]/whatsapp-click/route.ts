import { type NextRequest, NextResponse } from "next/server";
import { isDynamoConfigured, recordLeadWhatsAppClickInDynamo } from "@/lib/db/dynamo";
import { buildLeadBackendHeaders, getLeadBackendUrl } from "@/lib/funnel/leadBackend";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { message: "Identificador de lead ausente ou inválido." },
        { status: 400 }
      );
    }

    if (isDynamoConfigured()) {
      const ok = await recordLeadWhatsAppClickInDynamo(id);
      if (ok) {
        return NextResponse.json({ success: true, windowStarted: true });
      }
    }

    const backendUrl = `${getLeadBackendUrl()}/v1/products/applin/leads/${encodeURIComponent(id)}/whatsapp-click`;
    const headers = buildLeadBackendHeaders(request.headers);

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers,
    });

    const data = await backendResponse.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendResponse.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno na telemetria de WhatsApp";
    return NextResponse.json(
      { message: "Falha de comunicação com o serviço de telemetria.", details: message },
      { status: 502 }
    );
  }
}
