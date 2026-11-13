import { type NextRequest, NextResponse } from "next/server";
import {
  isDynamoConfigured,
  listUserSavedArticlesFromDynamo,
  saveUserSavedArticleToDynamo,
  removeUserSavedArticleFromDynamo,
  syncUserSavedArticlesInDynamo,
  saveUserToDynamo,
} from "@/lib/db/dynamo";

export const dynamic = "force-dynamic";

/**
 * GET /api/user/saved?userId=...
 * Lista os artigos salvos do usuário diretamente no DynamoDB.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const userId = searchParams.get("userId")?.trim();

  if (!userId) {
    return NextResponse.json(
      { success: false, message: "Parâmetro userId é obrigatório." },
      { status: 400 }
    );
  }

  if (!isDynamoConfigured()) {
    return NextResponse.json({
      success: true,
      dynamoConfigured: false,
      items: [],
      slugs: [],
    });
  }

  try {
    const items = await listUserSavedArticlesFromDynamo(userId);
    return NextResponse.json({
      success: true,
      dynamoConfigured: true,
      items,
      slugs: items.map((i) => i.slug),
    });
  } catch (error) {
    console.error("[api/user/saved] Erro ao buscar artigos salvos:", error);
    return NextResponse.json(
      { success: false, message: "Erro ao consultar DynamoDB." },
      { status: 500 }
    );
  }
}

/**
 * POST /api/user/saved
 * Sincroniza em lote (sync) ou salva individualmente um artigo favorito no DynamoDB.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, action, slug, title, localSlugs, userProfile } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, message: "Parâmetro userId é obrigatório." },
        { status: 400 }
      );
    }

    if (!isDynamoConfigured()) {
      return NextResponse.json({
        success: true,
        dynamoConfigured: false,
        slugs: localSlugs || [],
      });
    }

    // Se o payload contiver o perfil do usuário, atualiza os dados cadastrais
    if (userProfile && typeof userProfile.name === "string" && typeof userProfile.email === "string") {
      await saveUserToDynamo({
        id: userId,
        name: userProfile.name,
        email: userProfile.email,
        avatarUrl: userProfile.avatarUrl,
        provider: userProfile.provider || "google",
      });
    }

    // Ação de Sincronização em Lote (Merge entre LocalStorage e DynamoDB)
    if (action === "sync") {
      const slugsToSync = Array.isArray(localSlugs) ? localSlugs : [];
      const mergedSlugs = await syncUserSavedArticlesInDynamo(userId, slugsToSync);
      return NextResponse.json({
        success: true,
        dynamoConfigured: true,
        slugs: mergedSlugs,
      });
    }

    // Ação de Salvar Individual
    if (action === "save" && slug) {
      const savedRecord = await saveUserSavedArticleToDynamo(userId, slug, title);
      return NextResponse.json({
        success: true,
        dynamoConfigured: true,
        record: savedRecord,
      });
    }

    return NextResponse.json(
      { success: false, message: "Ação inválida ou parâmetros ausentes." },
      { status: 400 }
    );
  } catch (error) {
    console.error("[api/user/saved] Erro ao processar requisição:", error);
    return NextResponse.json(
      { success: false, message: "Falha ao gravar no DynamoDB." },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/user/saved
 * Remove um artigo salvo da conta do usuário no DynamoDB.
 */
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, slug } = body;

    if (!userId || !slug) {
      return NextResponse.json(
        { success: false, message: "userId e slug são obrigatórios." },
        { status: 400 }
      );
    }

    if (!isDynamoConfigured()) {
      return NextResponse.json({
        success: true,
        dynamoConfigured: false,
      });
    }

    const removed = await removeUserSavedArticleFromDynamo(userId, slug);
    return NextResponse.json({
      success: removed,
      dynamoConfigured: true,
    });
  } catch (error) {
    console.error("[api/user/saved] Erro ao excluir artigo salvo:", error);
    return NextResponse.json(
      { success: false, message: "Falha ao excluir no DynamoDB." },
      { status: 500 }
    );
  }
}
