import { type NextRequest, NextResponse } from "next/server";
import { markLeadUnsubscribedInDynamo } from "@/lib/db/dynamo";
import {
  getUnsubscribeSecret,
  verifyUnsubscribeToken,
} from "@/lib/mail/unsubscribeToken";

function renderUnsubscribeHtml(title: string, message: string, ok: boolean): string {
  const badgeColor = ok ? "#047857" : "#BA2221";
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${title} | Applin Carreiras</title>
</head>
<body style="margin:0;padding:32px 16px;background:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0A2540;">
  <main style="max-width:520px;margin:40px auto;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;padding:32px;">
    <p style="margin:0 0 12px;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:${badgeColor};">Applin Carreiras</p>
    <h1 style="margin:0 0 12px;font-size:24px;line-height:1.25;color:#0A2540;">${title}</h1>
    <p style="margin:0 0 24px;font-size:16px;line-height:1.6;color:#334155;">${message}</p>
    <a href="https://applin.com.br" style="display:inline-block;padding:12px 20px;border-radius:10px;background:#0A2540;color:#FFFFFF;font-weight:700;font-size:14px;text-decoration:none;">Voltar para o Applin</a>
  </main>
</body>
</html>`;
}

async function extractCredentials(request: NextRequest): Promise<{ email: string; token: string }> {
  let email = request.nextUrl.searchParams.get("email")?.trim().toLowerCase() ?? "";
  let token = request.nextUrl.searchParams.get("token")?.trim() ?? "";

  if ((!email || !token) && request.method === "POST") {
    const contentType = request.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) {
      const body = (await request.json().catch(() => ({}))) as { email?: string; token?: string };
      email = email || body.email?.trim().toLowerCase() || "";
      token = token || body.token?.trim() || "";
    } else if (contentType.includes("application/x-www-form-urlencoded")) {
      const form = await request.formData().catch(() => null);
      if (form) {
        email = email || String(form.get("email") ?? "").trim().toLowerCase();
        token = token || String(form.get("token") ?? "").trim();
      }
    }
  }

  return { email, token };
}

/**
 * GET /api/leads/unsubscribe?email=...&token=...
 * Fluxo de clique direto no rodapé do Boletim Semanal.
 */
export async function GET(request: NextRequest) {
  const secret = getUnsubscribeSecret();
  if (!secret) {
    return new NextResponse(
      renderUnsubscribeHtml(
        "Serviço temporariamente indisponível",
        "Não foi possível processar seu descadastro agora. Tente novamente em alguns minutos ou escreva para redacao@applin.com.br.",
        false,
      ),
      { status: 500, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  const { email, token } = await extractCredentials(request);
  if (!email || !token || !verifyUnsubscribeToken(email, token, secret)) {
    return new NextResponse(
      renderUnsubscribeHtml(
        "Link de descadastro inválido",
        "Este link está incompleto ou expirado. Caso deseje cancelar o recebimento, utilize o link mais recente enviado no rodapé do boletim.",
        false,
      ),
      { status: 403, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }

  await markLeadUnsubscribedInDynamo(email);

  return new NextResponse(
    renderUnsubscribeHtml(
      "Descadastro confirmado",
      "Você não receberá mais o Boletim Semanal do Applin Carreiras. Você continua podendo acessar todos os guias e ferramentas gratuitamente no portal.",
      true,
    ),
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}

/**
 * POST /api/leads/unsubscribe (RFC 8058 One-Click Unsubscribe para Gmail/Yahoo).
 */
export async function POST(request: NextRequest) {
  const secret = getUnsubscribeSecret();
  if (!secret) {
    return NextResponse.json({ success: false, error: "Unsubscribe não configurado" }, { status: 500 });
  }

  const { email, token } = await extractCredentials(request);
  if (!email || !token || !verifyUnsubscribeToken(email, token, secret)) {
    return NextResponse.json({ success: false, error: "Token inválido" }, { status: 403 });
  }

  const result = await markLeadUnsubscribedInDynamo(email);
  return NextResponse.json({
    success: true,
    email: result.email,
    unsubscribedAt: result.unsubscribedAt,
  });
}
