import { type NextRequest, NextResponse } from "next/server";
import { isDynamoConfigured, saveLeadToDynamo } from "@/lib/db/dynamo";
import { randomUUID } from "node:crypto";
import { buildLeadBackendHeaders, getLeadBackendUrl } from "@/lib/funnel/leadBackend";
import { dispatchLeadWelcomeEmail } from "@/lib/mail/sendLeadWelcome";
import { isSesConfigured } from "@/lib/mail/sesClient";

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
    const isValidEmail = /^[^\s@;]+@[^\s@;]+\.[^\s@;]{2,}$/.test(email);
    if (!email || !isValidEmail) {
      return NextResponse.json(
        { message: "O campo e-mail é obrigatório e deve ser válido." },
        { status: 400 }
      );
    }

    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    const source = typeof body.source === "string" ? body.source.trim() : "editorial_footer";

    if (isDynamoConfigured()) {
      const leadId = randomUUID();
      const now = new Date().toISOString();
      const metadata: Record<string, unknown> =
        typeof body.metadata === "object" && body.metadata ? { ...body.metadata } : {};

      // Disparo de e-mail de boas-vindas via Amazon SES
      if (isSesConfigured()) {
        const mailResult = await dispatchLeadWelcomeEmail({
          leadId,
          email,
          name,
          source,
        });
        if (mailResult.success) {
          metadata.welcome_dispatched_at = new Date().toISOString();
          metadata.welcome_message_id = mailResult.messageId;
        } else {
          metadata.welcome_dispatch_error = mailResult.error;
        }
      }

      await saveLeadToDynamo({
        id: leadId,
        email,
        name,
        source,
        status: "active",
        metadata,
        createdAt: now,
        updatedAt: now,
      });

      return NextResponse.json(
        {
          success: true,
          leadId,
          leadIntent: source,
          status: "active",
          isExisting: false,
        },
        { status: 201 }
      );
    }

    const backendUrl = `${getLeadBackendUrl()}/api/leads`;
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
