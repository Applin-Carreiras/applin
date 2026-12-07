import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  getProjectApiKey,
  fetchLiveEditorialPosts,
  getWorkspaceId,
  resolveArticleBySlug,
} from "./articleService";

import { getAbsoluteBlogPostUrl, getBlogPostUrl, getPublicPostPath, normalizeInternalContentLink } from "@/lib/seo/blog";

describe("articleService - Dynamic Runtime Configuration", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  it("should use APPLIN_PROJECT_API_KEY", () => {
    process.env.APPLIN_PROJECT_API_KEY = "pk_server_secret";
    expect(getProjectApiKey()).toBe("pk_server_secret");
  });

  it("should use APPLIN_WORKSPACE_ID", () => {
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

  it("links a CDN-only news item directly to its original section after recategorization", async () => {
    const item = {
      id: "noticia-nova", slug: "noticia-nova", type: "news", title: "Notícia nova",
      cluster: "carreira", status: "published", section: "carreira",
      publishedSection: "mercado-e-dados", payloadPath: "editorial/published/noticia-nova.12345678.json",
    };
    global.fetch = vi.fn(async (url) => Response.json(
      String(url).endsWith("/index.json") ? { items: [item] } : { ...item, contentBlocks: [] },
    ));
    const [listed] = await fetchLiveEditorialPosts();
    const resolved = await resolveArticleBySlug("pt-BR", item.slug);
    const path = "/noticias/mercado-e-dados/noticia-nova";
    expect(listed.section).toBe("carreira");
    expect(getBlogPostUrl(listed)).toBe(path);
    expect(getAbsoluteBlogPostUrl(resolved!.post)).toBe(`https://applin.com.br${path}`);
    expect(normalizeInternalContentLink(`${path}?a=1#b`)).toBe(`${path}?a=1#b`);
    expect(getPublicPostPath({ slug: item.slug, type: "news" }, "pt-BR")).toBeUndefined();
  });

  it("should resolve article from remote API (remote-first) using runtime credentials", async () => {
    process.env.APPLIN_PROJECT_API_KEY = "pk_test_key_123";
    process.env.APPLIN_WORKSPACE_ID = "ws_test_id_456";

    const mockRemote = {
      found: true,
      article: {
        articleId: "curriculo-para-porteiro",
        slug: "curriculo-para-porteiro",
        title: "Currículo para porteiro",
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

    const resolved = await resolveArticleBySlug("pt-BR", "curriculo-para-porteiro");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("remote");
    expect(resolved?.post.slug).toBe("curriculo-para-porteiro");
    expect(resolved?.blocks.length).toBeGreaterThan(0);
    expect(resolved?.tocItems.length).toBeGreaterThan(0);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/api/editorial/articles"),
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
    const resolved = await resolveArticleBySlug("pt-BR", "curriculo-para-porteiro");

    expect(resolved).not.toBeNull();
    expect(resolved?.source).toBe("local");
    expect(resolved?.post.slug).toBe("curriculo-para-porteiro");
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
          { type: "heading", level: 3, text: "Seção Remota 1" },
          { type: "heading", level: 2, text: "Seção com âncora editorial", id: "ancora-existente" },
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
    expect(resolved?.blocks.filter((block) => block.type === "heading").map((block) => block.id)).toEqual([
      "secao-remota-1", "secao-remota-1-2", "ancora-existente",
    ]);
    expect(resolved?.tocItems).toEqual([
      { id: "secao-remota-1", text: "Seção Remota 1", level: 2 },
      { id: "secao-remota-1-2", text: "Seção Remota 1", level: 3 },
      { id: "ancora-existente", text: "Seção com âncora editorial", level: 2 },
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
