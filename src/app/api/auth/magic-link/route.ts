import { type NextRequest, NextResponse } from "next/server";
import { dispatchMagicLinkEmail } from "@/lib/auth/magicLink";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    const state = typeof body.state === "string" ? body.state.trim().toUpperCase() : undefined;
    const city = typeof body.city === "string" ? body.city.trim() : undefined;
    const redirectUrl = typeof body.redirectUrl === "string" ? body.redirectUrl.trim() : undefined;

    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json(
        { success: false, error: "Por favor, informe um endereço de e-mail válido." },
        { status: 400 }
      );
    }

    const host = request.headers.get("host") || "";
    const proto = request.headers.get("x-forwarded-proto") || (host.startsWith("localhost") ? "http" : "https");
    const origin = request.headers.get("origin") || (host ? `${proto}://${host}` : undefined);

    const result = await dispatchMagicLinkEmail({
      email,
      name,
      state,
      city,
      origin,
      redirectUrl,
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Falha ao enviar o link de acesso." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Link de acesso enviado com sucesso para seu e-mail!",
    });
  } catch (error) {
    console.error("[api/auth/magic-link] Erro inesperado:", error);
    return NextResponse.json(
      { success: false, error: "Ocorreu um erro interno ao processar seu pedido." },
      { status: 500 }
    );
  }
}
