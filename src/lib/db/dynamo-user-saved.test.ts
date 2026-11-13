import { describe, expect, it } from "vitest";
import {
  saveUserToDynamo,
  getUserFromDynamo,
  saveUserSavedArticleToDynamo,
  removeUserSavedArticleFromDynamo,
  listUserSavedArticlesFromDynamo,
  syncUserSavedArticlesInDynamo,
} from "./dynamo";

describe("DynamoDB - Módulo de Usuários e Artigos Salvos (Opção A)", () => {
  it("retorna graceful fallback quando DynamoDB não está conectado ou sem credenciais", async () => {
    const user = await saveUserToDynamo({
      id: "test-user-123",
      name: "Teste Usuário",
      email: "teste@applin.com.br",
      provider: "google",
    });
    // Em ambiente de teste sem AWS credentials reais, deve retornar null ou record sem lançar unhandled exception
    expect(user === null || typeof user === "object").toBe(true);

    const fetchedUser = await getUserFromDynamo("test-user-123");
    expect(fetchedUser === null || typeof fetchedUser === "object").toBe(true);

    const savedArticle = await saveUserSavedArticleToDynamo(
      "test-user-123",
      "modelo-curriculo-gupy"
    );
    expect(savedArticle === null || typeof savedArticle === "object").toBe(true);

    const removed = await removeUserSavedArticleFromDynamo(
      "test-user-123",
      "modelo-curriculo-gupy"
    );
    expect(typeof removed).toBe("boolean");

    const articles = await listUserSavedArticlesFromDynamo("test-user-123");
    expect(Array.isArray(articles)).toBe(true);
  });

  it("syncUserSavedArticlesInDynamo preserva a lista local caso DynamoDB não esteja configurado", async () => {
    const localSlugs = ["modelo-curriculo-gupy", "como-enviar-curriculo-whatsapp"];
    const synced = await syncUserSavedArticlesInDynamo("test-user-123", localSlugs);

    expect(Array.isArray(synced)).toBe(true);
    expect(synced).toEqual(expect.arrayContaining(localSlugs));
  });

  it("rejeita chamadas vazias sem estourar exceções não tratadas", async () => {
    const emptyArticles = await listUserSavedArticlesFromDynamo("");
    expect(emptyArticles).toEqual([]);

    const emptySync = await syncUserSavedArticlesInDynamo("", ["slug-1"]);
    expect(emptySync).toEqual(["slug-1"]);
  });
});
