import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SavedArticlesView from "./SavedArticlesView";
import * as authStoreModule from "@/lib/auth/authStore";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

const MOCK_ARTICLES = blogPostsFromRegistry.slice(0, 1);

describe("SavedArticlesView (Gate de Autenticação & Zero Storage Local Anônimo)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza gate de cadastro/login com bloqueio estrito para usuários deslogados", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <SavedArticlesView allArticles={MOCK_ARTICLES} />
    );

    // Deve exibir o Gate de Login
    expect(html).toContain("Crie sua conta para acessar seus guias salvos");
    expect(html).toContain("Área exclusiva para leitores cadastrados");
    expect(html).toContain("Conectar ou Criar Conta Gratuita");

    // Não deve exibir as abas de salvos para anônimos
    expect(html).not.toContain("Lidos Recentemente na sua conta");
    expect(html).not.toContain("Conta conectada com sucesso");
  });

  it("renderiza abas e painel completo quando o leitor está autenticado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "user-1",
      name: "Genildo Barros",
      email: "genildo@applin.com.br",
      provider: "google",
    });

    const html = renderToStaticMarkup(
      <SavedArticlesView allArticles={MOCK_ARTICLES} />
    );

    // Deve exibir status de conectado e abas
    expect(html).toContain("Conta conectada com sucesso");
    expect(html).toContain("genildo@applin.com.br");
    expect(html).toContain("Artigos Salvos");
    expect(html).toContain("Lidos Recentemente");
  });
});
