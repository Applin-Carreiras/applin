import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "./[slug]/comments/route";

describe("API Route - /api/articles/[slug]/comments", () => {
  const enableComments = () => {
    process.env.APPLIN_COMMENTS_ENABLED = "true";
  };

  beforeEach(() => {
    vi.restoreAllMocks();
    delete process.env.APPLIN_COMMENTS_ENABLED;
  });

  it("GET retorna 410 sem consultar comentários quando a participação está suspensa", async () => {
    const response = await GET(new Request("https://applin.com.br/api/articles//comments"), {
      params: Promise.resolve({ slug: "" }),
    });
    expect(response.status).toBe(410);
    const data = await response.json();
    expect(data.error).toContain("temporariamente suspensa");
    expect(response.headers.get("Cache-Control")).toBe("no-store");
  });

  it("POST retorna 410 e não processa o payload quando a participação está suspensa", async () => {
    const response = await POST(new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      body: "não deve ser lido",
    }), {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(410);
    expect((await response.json()).error).toContain("temporariamente suspensa");
  });

  it("mantém o contrato de leitura quando a flag é reativada", async () => {
    process.env.APPLIN_COMMENTS_ENABLED = "true";
    const response = await GET(new Request("https://applin.com.br/api/articles/curriculo-ats/comments"), {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=60");
    const data = await response.json();
    expect(Array.isArray(data.comments)).toBe(true);
  });

  it("POST rejeita envio de comentário sem autenticação (401)", async () => {
    enableComments();
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Carlos Anônimo",
        text: "Uma dúvida prática sobre o modelo de currículo.",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.requireAuth).toBe(true);
    expect(data.error).toContain("necessário acessar sua conta");
  });

  it("POST rejeita envio de comentário com texto curto (422)", async () => {
    enableComments();
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Carlos",
        authorEmail: "carlos@email.com",
        text: "Oi!",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(422);
    const data = await response.json();
    expect(data.error).toContain("pelo menos 15 caracteres");
  });

  it("POST rejeita envio com spam ou cassino (422)", async () => {
    enableComments();
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Bot",
        authorEmail: "bot@email.com",
        text: "Venha apostar no cassino online agora mesmo!",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(422);
    const data = await response.json();
    expect(data.error).toContain("termos promocionais");
  });

  it("POST rejeita envio com link externo (422)", async () => {
    enableComments();
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Usuário",
        authorEmail: "user@email.com",
        text: "Veja meu perfil completo no link https://meusite.com/curriculo",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(422);
    const data = await response.json();
    expect(data.error).toContain("links ou endereços");
  });

  it("POST aceita comentário legítimo de usuário autenticado e retorna 201 com approved", async () => {
    enableComments();
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Ana Paula",
        authorEmail: "anapaula@email.com",
        authorId: "usr_ana_123",
        text: "Muito esclarecedor! Como faço para destacar experiências de trabalho autônomo?",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.approved).toBe(true);
    expect(data.comment).toBeDefined();
    expect(data.comment.authorName).toBe("Ana Paula");
    expect(data.comment.status).toBe("approved");
  });
});
