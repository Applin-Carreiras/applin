import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleCommentsSection from "./ArticleCommentsSection";
import * as authStore from "@/lib/auth/authStore";

describe("ArticleCommentsSection - Moderação Automática e Autenticação", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza botão de entrar para comentar quando o leitor não está logado", () => {
    vi.spyOn(authStore, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <ArticleCommentsSection
        articleSlug="como-fazer-curriculo"
        articleTitle="Como Fazer um Currículo"
        initialComments={[]}
      />
    );

    expect(html).toContain("Entrar para Comentar");
    expect(html).toContain("Conectar conta para comentar");
    expect(html).toContain("⚡ Aprovação instantânea");
    expect(html).not.toContain("Publicar Comentário");
  });

  it("renderiza perfil conectado e botão de publicar quando o leitor está logado", () => {
    vi.spyOn(authStore, "useCurrentUser").mockReturnValue({
      id: "usr_123",
      email: "leitor@applin.com.br",
      name: "Mariana Costa",
      provider: "google",
    });

    const html = renderToStaticMarkup(
      <ArticleCommentsSection
        articleSlug="como-fazer-curriculo"
        articleTitle="Como Fazer um Currículo"
        initialComments={[]}
      />
    );

    expect(html).toContain("Mariana Costa");
    expect(html).toContain("Publicar Comentário");
    expect(html).not.toContain("Entrar para Comentar");
  });

  it("renderiza lista de comentários aprovados sem badges de pendência", () => {
    vi.spyOn(authStore, "useCurrentUser").mockReturnValue(null);

    const comments = [
      {
        id: "c1",
        articleSlug: "como-fazer-curriculo",
        authorName: "Roberto Lima",
        text: "Excelente artigo! Consegui passar no filtro da Gupy.",
        createdAt: "2026-03-10T10:00:00Z",
        status: "approved" as const,
      },
    ];

    const html = renderToStaticMarkup(
      <ArticleCommentsSection
        articleSlug="como-fazer-curriculo"
        articleTitle="Como Fazer um Currículo"
        initialComments={comments}
      />
    );

    expect(html).toContain("Roberto Lima");
    expect(html).toContain("Excelente artigo! Consegui passar no filtro da Gupy.");
    expect(html).not.toContain("Enviado para moderação");
  });
});
