import { type NextRequest, NextResponse } from "next/server";
import { isDynamoConfigured, enrichLeadInDynamo } from "@/lib/db/dynamo";
import { buildLeadBackendHeaders, getLeadBackendUrl } from "@/lib/funnel/leadBackend";

export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  try {
    const { id } = await context.params;
    if (!id || typeof id !== "string") {
      return NextResponse.json(
        { message: "Identificador de lead ausente ou inválido." },
        { status: 400 }
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Payload JSON inválido ou ausente." },
        { status: 400 }
      );
    }

    if (isDynamoConfigured()) {
      const updatedLead = await enrichLeadInDynamo(id, body as Record<string, unknown>);
      if (updatedLead) {
        return NextResponse.json({
          success: true,
          enriched: true,
          leadId: updatedLead.id,
          status: updatedLead.status,
        });
      }
      // Se não encontrou no Dynamo, tenta fallback remoto se URL configurada
    }

    const backendUrl = `${getLeadBackendUrl()}/v1/products/applin/leads/${encodeURIComponent(id)}/enrich`;
    const headers = buildLeadBackendHeaders(request.headers);

    const backendResponse = await fetch(backendUrl, {
      method: "PATCH",
      headers,
      body: JSON.stringify(body),
    });

    const data = await backendResponse.json().catch(() => ({}));
    return NextResponse.json(data, { status: backendResponse.status });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erro interno no proxy de enriquecimento de leads";
    return NextResponse.json(
      { message: "Falha de comunicação com o serviço de leads.", details: message },
      { status: 502 }
    );
  }
}
