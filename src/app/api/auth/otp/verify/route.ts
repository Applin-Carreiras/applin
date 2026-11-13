import { type NextRequest, NextResponse } from "next/server";
import { verifyOtp } from "@/lib/auth/otp";
import { isDynamoConfigured, listUserSavedArticlesFromDynamo } from "@/lib/db/dynamo";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const code = typeof body.code === "string" ? body.code.trim() : "";

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Por favor, informe um endereço de e-mail válido." },
        { status: 400 }
      );
    }

    if (!code || code.length !== 6) {
      return NextResponse.json(
        { success: false, error: "Por favor, informe o código de 6 dígitos recebido por e-mail." },
        { status: 400 }
      );
    }

    const result = await verifyOtp(email, code);

    if (!result.success || !result.user) {
      return NextResponse.json(
        {
          success: false,
          error: result.error || "Código de acesso inválido ou expirado.",
        },
        { status: 401 }
      );
    }

    let savedSlugs: string[] = [];
    if (isDynamoConfigured()) {
      try {
        const savedRecords = await listUserSavedArticlesFromDynamo(result.user.id);
        savedSlugs = savedRecords.map((r) => r.slug);
      } catch (err) {
        console.warn("[api/auth/otp/verify] Aviso ao buscar artigos salvos:", err);
      }
    }

    return NextResponse.json({
      success: true,
      message: "Código verificado com sucesso!",
      user: result.user,
      savedSlugs,
      hasLocation: Boolean(result.user.state && result.user.city),
    });
  } catch (error) {
    console.error("[api/auth/otp/verify] Erro ao validar código OTP:", error);
    return NextResponse.json(
      { success: false, error: "Ocorreu um erro interno ao validar seu código." },
      { status: 500 }
    );
  }
}
