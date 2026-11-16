import { describe, expect, it, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import UserMenuButton from "./UserMenuButton";
import * as authStoreModule from "@/lib/auth/authStore";

describe("UserMenuButton (Passo 3 - Exibição de Perfil e Localização)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renderiza botão 'Entrar ou Cadastrar' quando o usuário não estiver logado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <UserMenuButton onOpenAuthModal={() => {}} />
    );

    expect(html).toContain("Entrar ou Cadastrar");
    expect(html).toContain('aria-label="Entrar ou criar conta no Applin Carreiras"');
  });

  it("renderiza avatar com iniciais e primeiro nome quando o usuário estiver logado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "u-123",
      name: "Genildo Burgos",
      email: "gnldburgos@gmail.com",
      state: "SP",
      city: "São Paulo",
      provider: "google",
    });

    const html = renderToStaticMarkup(
      <UserMenuButton onOpenAuthModal={() => {}} />
    );

    // Iniciais "GB"
    expect(html).toContain("GB");
    // Primeiro nome
    expect(html).toContain("Genildo");
    expect(html).toContain('aria-label="Menu da conta de Genildo Burgos"');
  });
});
