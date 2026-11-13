import { type NextRequest, NextResponse } from "next/server";
import { verifyMagicLinkToken } from "@/lib/auth/magicLink";
import {
  isDynamoConfigured,
  saveUserToDynamo,
  getUserFromDynamo,
  listUserSavedArticlesFromDynamo,
} from "@/lib/db/dynamo";
import type { UserProfile } from "@/lib/auth/authStore";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const token = typeof body.token === "string" ? body.token.trim() : "";

    if (!token) {
      return NextResponse.json(
        { success: false, error: "Token de verificação ausente." },
        { status: 400 }
      );
    }

    const payload = verifyMagicLinkToken(token);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: "O link de acesso expirou ou é inválido. Por favor, solicite um novo link.",
        },
        { status: 401 }
      );
    }

    const safeEmailKey = payload.email.toLowerCase().replace(/[^a-zA-Z0-9]/g, "_");
    const userId = `email-${safeEmailKey}`;

    let existing = null;
    let savedSlugs: string[] = [];
    if (isDynamoConfigured()) {
      try {
        existing = await getUserFromDynamo(userId);
        const savedRecords = await listUserSavedArticlesFromDynamo(userId);
        savedSlugs = savedRecords.map((r) => r.slug);
      } catch (err) {
        console.warn("[api/auth/verify] Erro ao consultar dados no DynamoDB:", err);
      }
    }

    const userProfile: UserProfile = {
      id: userId,
      name: payload.name || existing?.name || payload.email.split("@")[0],
      email: payload.email,
      state: payload.state || existing?.state,
      city: payload.city || existing?.city,
      avatarUrl: existing?.avatarUrl,
      provider: "email",
    };

    // Salva ou atualiza os dados cadastrais no DynamoDB
    await saveUserToDynamo({
      id: userProfile.id,
      name: userProfile.name,
      email: userProfile.email,
      state: userProfile.state,
      city: userProfile.city,
      avatarUrl: userProfile.avatarUrl,
      provider: "email",
    }).catch((err) => {
      console.warn("[api/auth/verify] Aviso ao salvar usuário no DynamoDB:", err);
    });

    return NextResponse.json({
      success: true,
      user: userProfile,
      savedSlugs,
      hasLocation: Boolean(userProfile.state && userProfile.city),
    });
  } catch (error) {
    console.error("[api/auth/verify] Erro ao verificar token:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno ao validar o token de acesso." },
      { status: 500 }
    );
  }
}
