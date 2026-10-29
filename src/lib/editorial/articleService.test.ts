import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getApiBaseUrl,
  getProjectApiKey,
  getWorkspaceId,
  resolveArticleBySlug,
} from "./articleService";

describe("articleService - Dynamic Runtime Configuration", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should prioritize INTERNAL_API_URL over public API URL", () => {
    process.env.INTERNAL_API_URL = "http://gb-core-api:3000";
    process.env.NEXT_PUBLIC_API_URL = "https://api.genildoburgos.tech";
    expect(getApiBaseUrl()).toBe("http://gb-core-api:3000");
  });

  it("should prioritize server-only APPLIN_PROJECT_API_KEY over NEXT_PUBLIC_PROJECT_API_KEY", () => {
    process.env.APPLIN_PROJECT_API_KEY = "pk_server_secret";
    process.env.NEXT_PUBLIC_PROJECT_API_KEY = "pk_public_fallback";
    expect(getProjectApiKey()).toBe("pk_server_secret");
  });

  it("should prioritize server-only APPLIN_WORKSPACE_ID over NEXT_PUBLIC_WORKSPACE_ID", () => {
    process.env.APPLIN_WORKSPACE_ID = "workspace-server-uuid";
    process.env.NEXT_PUBLIC_WORKSPACE_ID = "workspace-public-uuid";
    expect(getWorkspaceId()).toBe("workspace-server-uuid");
  });
});

describe("articleService - Local Fast-Path & Remote Fallback", () => {
  const originalFetch = global.fetch;
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env = originalEnv;
  });

  it("should resolve article from remote API (remote-first) using runtime credentials", async () => {
    process.env.APPLIN_PROJECT_API_KEY = "pk_test_key_123";
    process.env.APPLIN_WORKSPACE_ID = "ws_test_id_456";

    const mockRemote = {
      found: true,
      article: {
        articleId: "tech-internship-resume",
        slug: "curriculo-estagio-tecnologia",
        title: "Currículo para estágio em tecnologia",
        status: "published",
        contentBlocks: [
          { type: "heading", level: 2, text: "Introdução" },
          { type: "paragraph", content: "Conteúdo remoto." },
        ],
      },
    };
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockRemote,
    } as Response);

    const resolved = await resolveArticleBySlug("pt-BR", "curriculo-estagio-tecnologia");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("remote");
    expect(resolved?.post.slug).toBe("curriculo-estagio-tecnologia");
    expect(resolved?.blocks.length).toBeGreaterThan(0);
    expect(resolved?.tocItems.length).toBeGreaterThan(0);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products/applin/blog/articles"),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: "Bearer pk_test_key_123",
          "x-workspace-id": "ws_test_id_456",
        }),
      })
    );
  });

  it("should fallback to local metadata when remote API is unreachable", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network error"));
    const resolved = await resolveArticleBySlug("pt-BR", "curriculo-estagio-tecnologia");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("local");
    expect(resolved?.post.slug).toBe("curriculo-estagio-tecnologia");
  });

  it("should fallback to remote API when local AST file does not exist", async () => {
    const mockRemoteArticle = {
      found: true,
      article: {
        articleId: "remote-test-article",
        slug: "artigo-teste-remoto",
        title: "Artigo de Teste Remoto no Banco",
        status: "published",
        type: "article",
        category: "Carreira",
        cluster: "carreira",
        description: "Descrição do artigo remoto",
        heroAnswer: "Resposta rápida do artigo remoto",
        contentBlocks: [
          { type: "heading", level: 2, text: "Seção Remota 1" },
          { type: "paragraph", content: "Parágrafo do banco de dados de produção." },
        ],
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockRemoteArticle,
    } as Response);

    const resolved = await resolveArticleBySlug("pt-BR", "artigo-teste-remoto");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("remote");
    expect(resolved?.post.title).toBe("Artigo de Teste Remoto no Banco");
    expect(resolved?.blocks.length).toBe(2);
    expect(resolved?.tocItems).toEqual([
      { id: "secao-remota-1", text: "Seção Remota 1", level: 2 },
    ]);
  });

  it("should fallback to remote chunked document format and convert chunks to blocks", async () => {
    const mockChunkedArticle = {
      found: true,
      article: {
        id: "rag-uuid",
        sourceUri: "/blog/artigo-legado",
        title: "Artigo em Formato Bruto",
        metadata: {
          articleId: "rag-article",
          slug: "artigo-legado",
          status: "published",
          type: "article",
          category: "Tecnologia",
          cluster: "carreira",
          description: "Descrição remota",
        },
        chunks: [
          { index: 0, content: "Header chunk metadata" },
          { index: 1, content: "Primeiro parágrafo remoto.\n\nSegundo parágrafo detalhado." },
        ],
      },
    };

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => mockChunkedArticle,
    } as Response);

    const resolved = await resolveArticleBySlug("pt-BR", "artigo-legado");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("remote");
    expect(resolved?.post.title).toBe("Artigo em Formato Bruto");
    expect(resolved?.blocks.length).toBeGreaterThanOrEqual(1);
  });

  it("should return null if article is not found locally nor remotely", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ found: false }),
    } as Response);

    const resolved = await resolveArticleBySlug("pt-BR", "slug-totalmente-inexistente");

    expect(resolved).toBeNull();
  });
});
