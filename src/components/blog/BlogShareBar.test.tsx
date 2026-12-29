import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogShareBar from "./BlogShareBar";
import * as authStoreModule from "@/lib/auth/authStore";

describe("BlogShareBar (Padrão Editorial G1, Bloqueio de Salvar & WCAG 2.2 AAA)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("renders 3 accessible share buttons (Facebook, WhatsApp and explicit Copy Link)", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <BlogShareBar title="Currículo para Mais de 50 Anos" locale="pt-BR" />
    );

    // Grupo de compartilhamento acessível
    expect(html).toContain('role="group"');
    expect(html).toContain('aria-label="Opções de compartilhamento do artigo"');

    // Botão Facebook com logo oficial
    expect(html).toContain('aria-label="Compartilhar no Facebook"');
    expect(html).toContain("text-[#1877F2]");

    // Botão WhatsApp com logo oficial
    expect(html).toContain('aria-label="Compartilhar no WhatsApp"');
    expect(html).toContain("text-[#25D366]");

    // Botão explícito Copiar link
    expect(html).toContain('aria-label="Copiar link do artigo"');
    expect(html).toContain("Copiar link");

    // Touch target generoso (min-h-[48px])
    expect(html).toContain("min-h-[48px]");
  });

  it("uses >= 44px touch targets and visible labels in compact mode", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <BlogShareBar
        compact
        title="Currículo para Mais de 50 Anos"
        locale="pt-BR"
        postSlug="curriculo-50-anos"
      />
    );

    expect(html).toContain("min-h-[44px]");
    expect(html).not.toContain("min-h-[36px]");
    expect(html).toContain("Copiar link");
    expect(html).toContain("Salvar");
    expect(html).not.toContain('hidden sm:inline">Salvar');
  });

  it("renderiza botão de Salvar indicando necessidade de login para leitores anônimos", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue(null);

    const html = renderToStaticMarkup(
      <BlogShareBar
        title="Currículo para Mais de 50 Anos"
        locale="pt-BR"
        postSlug="curriculo-50-anos"
      />
    );

    expect(html).toContain("Salvar");
    expect(html).toContain('title="Conecte sua conta para salvar este guia"');
  });

  it("renderiza status de salvar ativo quando conectado", () => {
    vi.spyOn(authStoreModule, "useCurrentUser").mockReturnValue({
      id: "user-1",
      name: "Genildo Barros",
      email: "genildo@applin.com.br",
      provider: "google",
    });

    const html = renderToStaticMarkup(
      <BlogShareBar
        title="Currículo para Mais de 50 Anos"
        locale="pt-BR"
        postSlug="curriculo-50-anos"
      />
    );

    expect(html).toContain("Salvar");
    expect(html).toContain('title="Salvar guia para ler depois"');
  });
});
