import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET, POST } from "./[slug]/comments/route";

describe("API Route - /api/articles/[slug]/comments", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("GET retorna 400 se slug for vazio", async () => {
    const response = await GET(new Request("https://applin.com.br/api/articles//comments"), {
      params: Promise.resolve({ slug: "" }),
    });
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toBe("Slug inválido");
  });

  it("GET retorna lista de comentários com headers de cache", async () => {
    const response = await GET(new Request("https://applin.com.br/api/articles/curriculo-ats/comments"), {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });
    expect(response.status).toBe(200);
    expect(response.headers.get("Cache-Control")).toContain("s-maxage=60");
    const data = await response.json();
    expect(Array.isArray(data.comments)).toBe(true);
  });

  it("POST rejeita envio de comentário com texto curto", async () => {
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Carlos",
        text: "Oi",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("pelo menos 5 caracteres");
  });

  it("POST rejeita envio com spam", async () => {
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Bot",
        text: "Venha apostar no cassino online agora mesmo!",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain("termos não permitidos");
  });

  it("POST aceita comentário legítimo e retorna 201", async () => {
    const request = new Request("https://applin.com.br/api/articles/curriculo-ats/comments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        authorName: "Ana Paula",
        text: "Muito esclarecedor! Como faço para destacar experiências de trabalho autônomo?",
      }),
    });

    const response = await POST(request, {
      params: Promise.resolve({ slug: "curriculo-ats" }),
    });

    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.comment).toBeDefined();
    expect(data.comment.authorName).toBe("Ana Paula");
  });
});
