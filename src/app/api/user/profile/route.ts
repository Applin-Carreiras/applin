import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  getUserFromDynamo,
  saveUserToDynamo,
} from "@/lib/db/dynamo";
import type { UserProfile } from "@/lib/auth/authStore";

export const dynamic = "force-dynamic";

/**
 * GET /api/user/profile?userId=...
 * Recupera os dados cadastrais atualizados do leitor no DynamoDB.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const userId = searchParams.get("userId")?.trim();

  if (!userId) {
    return NextResponse.json(
      { success: false, error: "Parâmetro userId é obrigatório." },
      { status: 400 }
    );
  }

  if (!isDynamoConfigured()) {
    return NextResponse.json({
      success: true,
      dynamoConfigured: false,
      user: null,
    });
  }

  try {
    const record = await getUserFromDynamo(userId);

    if (!record) {
      return NextResponse.json(
        { success: false, error: "Usuário não encontrado." },
        { status: 404 }
      );
    }

    const profile: UserProfile = {
      id: record.id,
      name: record.name,
      email: record.email,
      state: record.state,
      city: record.city,
      avatarUrl: record.avatarUrl,
      provider: record.provider,
    };

    return NextResponse.json({
      success: true,
      dynamoConfigured: true,
      user: profile,
    });
  } catch (error) {
    console.error("[api/user/profile] Erro ao buscar perfil:", error);
    return NextResponse.json(
      { success: false, error: "Erro ao consultar perfil no banco de dados." },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/user/profile
 * Atualiza nome, estado e cidade do leitor no DynamoDB.
 */
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json().catch(() => ({}));
    const userId = typeof body.userId === "string" ? body.userId.trim() : "";
    const name = typeof body.name === "string" ? body.name.trim() : undefined;
    const state = typeof body.state === "string" ? body.state.trim().toUpperCase() : undefined;
    const city = typeof body.city === "string" ? body.city.trim() : undefined;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Parâmetro userId é obrigatório." },
        { status: 400 }
      );
    }

    if (name !== undefined && name.length < 2) {
      return NextResponse.json(
        { success: false, error: "O nome deve conter pelo menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (city !== undefined && city.length < 2) {
      return NextResponse.json(
        { success: false, error: "A cidade deve conter pelo menos 2 caracteres." },
        { status: 400 }
      );
    }

    if (!isDynamoConfigured()) {
      // Retorna sucesso simulado para testes locais
      return NextResponse.json({
        success: true,
        dynamoConfigured: false,
        user: {
          id: userId,
          name: name || "Leitor Applin",
          state,
          city,
        },
      });
    }

    const existing = await getUserFromDynamo(userId);

    const updated = await saveUserToDynamo({
      id: userId,
      name: name ?? existing?.name ?? "Leitor Applin",
      email: existing?.email || `${userId}@applin.com.br`,
      state: state ?? existing?.state,
      city: city ?? existing?.city,
      avatarUrl: existing?.avatarUrl,
      provider: existing?.provider || "local",
    });

    if (!updated) {
      return NextResponse.json(
        { success: false, error: "Não foi possível salvar as alterações no perfil." },
        { status: 500 }
      );
    }

    const userProfile: UserProfile = {
      id: updated.id,
      name: updated.name,
      email: updated.email,
      state: updated.state,
      city: updated.city,
      avatarUrl: updated.avatarUrl,
      provider: updated.provider,
    };

    return NextResponse.json({
      success: true,
      dynamoConfigured: true,
      user: userProfile,
    });
  } catch (error) {
    console.error("[api/user/profile] Erro ao atualizar perfil:", error);
    return NextResponse.json(
      { success: false, error: "Erro interno ao atualizar perfil." },
      { status: 500 }
    );
  }
}
