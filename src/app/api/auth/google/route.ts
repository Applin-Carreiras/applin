import { type NextRequest, NextResponse } from "next/server";
import { parseGoogleCredential } from "@/lib/auth/googleAuth";
import {
  isDynamoConfigured,
  getUserFromDynamo,
  saveUserToDynamo,
  listUserSavedArticlesFromDynamo,
} from "@/lib/db/dynamo";
import type { UserProfile } from "@/lib/auth/authStore";

export const dynamic = "force-dynamic";

/**
 * POST /api/auth/google
 * Autentica o leitor via Google Identity Services (GSI), sincroniza com o DynamoDB
 * e retorna o perfil completo (incluindo estado/cidade salvos previamente) e a lista de artigos salvos.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const credential = typeof body.credential === "string" ? body.credential.trim() : "";
    const mockProfile = body.mockProfile as Partial<UserProfile> | undefined;

    let email = "";
    let name = "";
    let userId = "";
    let avatarUrl: string | undefined;

    if (credential) {
      const payload = parseGoogleCredential(credential);
      if (!payload || !payload.email || !payload.sub) {
        return NextResponse.json(
          { success: false, error: "Credencial do Google inválida ou expirada." },
          { status: 400 }
        );
      }
      email = payload.email.toLowerCase().trim();
      name = payload.name || email.split("@")[0];
      userId = `google-${payload.sub}`;
      avatarUrl = payload.picture;
    } else if (mockProfile && mockProfile.email) {
      // Modo demonstração / fallback para testes
      email = mockProfile.email.toLowerCase().trim();
      name = mockProfile.name || email.split("@")[0];
      userId = mockProfile.id || `google-${email.replace(/[^a-zA-Z0-9]/g, "_")}`;
      avatarUrl = mockProfile.avatarUrl;
    } else {
      return NextResponse.json(
        { success: false, error: "Credencial de autenticação ausente." },
        { status: 400 }
      );
    }

    if (!isDynamoConfigured()) {
      const fallbackUser: UserProfile = {
        id: userId,
        name,
        email,
        avatarUrl,
        provider: "google",
      };
      return NextResponse.json({
        success: true,
        user: fallbackUser,
        savedSlugs: [],
        hasLocation: false,
      });
    }

    // Busca dados existentes no DynamoDB para preservar personalizações (como Cidade/Estado)
    const existing = await getUserFromDynamo(userId);

    const savedUser = await saveUserToDynamo({
      id: userId,
      name: existing?.name || name,
      email,
      state: existing?.state,
      city: existing?.city,
      avatarUrl: avatarUrl || existing?.avatarUrl,
      provider: "google",
    });

    // Busca a lista de artigos favoritados deste leitor no DynamoDB
    const savedArticles = await listUserSavedArticlesFromDynamo(userId);
    const savedSlugs = savedArticles.map((item) => item.slug);

    const userProfile: UserProfile = {
      id: userId,
      name: savedUser?.name || existing?.name || name,
      email,
      state: savedUser?.state || existing?.state,
      city: savedUser?.city || existing?.city,
      avatarUrl: avatarUrl || existing?.avatarUrl,
      provider: "google",
    };

    return NextResponse.json({
      success: true,
      user: userProfile,
      savedSlugs,
      hasLocation: Boolean(userProfile.state && userProfile.city),
    });
  } catch (error) {
    console.error("[api/auth/google] Erro ao autenticar leitor com Google:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno ao processar autenticação com Google." },
      { status: 500 }
    );
  }
}
