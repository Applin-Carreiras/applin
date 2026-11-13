import { describe, it, expect, vi, beforeEach } from "vitest";
import {
  fetchApprovedArticleComments,
  saveArticleCommentInDynamo,
} from "./dynamo";

describe("DynamoDB - Módulo de Comentários e Schema UGC (Opção 3)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("retorna lista vazia com segurança caso DynamoDB não esteja configurado ou offline", async () => {
    const comments = await fetchApprovedArticleComments("qualquer-slug");
    expect(comments).toEqual([]);
  });

  it("retorna null com segurança ao salvar comentário caso DynamoDB não esteja configurado", async () => {
    const result = await saveArticleCommentInDynamo({
      articleSlug: "como-fazer-curriculo",
      authorName: "João",
      text: "Dúvida sobre a formatação ATS no Bloco de Notas",
    });
    // Em ambiente de teste sem AWS credentials, deve retornar null e logar warning amigável
    expect(result).toBeNull();
  });

  it("rejeita chamada com slug vazio sem quebrar a execução", async () => {
    const comments = await fetchApprovedArticleComments("");
    expect(comments).toEqual([]);

    const result = await saveArticleCommentInDynamo({
      articleSlug: "",
      authorName: "Maria",
      text: "Comentário sem slug",
    });
    expect(result).toBeNull();
  });
});
