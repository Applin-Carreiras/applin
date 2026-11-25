import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootHeader from "./RootHeader";

vi.mock("next/navigation", () => ({
  usePathname: () => "/salvos",
}));

describe("RootHeader (Issue #139: Direct Navigation & A11y)", () => {
  it("renders direct desktop navigation links without BlogMegaMenu", () => {
    const html = renderToStaticMarkup(<RootHeader />);

    // Direct nav links present
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/#feed-artigos"');
    expect(html).toContain('href="/salvos"');
    expect(html).not.toContain('href="/contato-redacao"');
    expect(html).not.toContain("recursos-gratuitos");

    // Labels
    expect(html).toContain("Início");
    expect(html).toContain("Guias &amp; Artigos");
    expect(html).toContain("Salvos");
    expect(html).not.toContain("Contato");
    expect(html).not.toContain("Recursos Gratuitos");

    // No mega menu markup
    expect(html).not.toContain("mega-menu");
    expect(html).not.toContain("BlogMegaMenu");
  });

  it("ensures touch targets and navigation landmarks meet accessibility standards", () => {
    const html = renderToStaticMarkup(<RootHeader />);

    // Semantic nav landmarks
    expect(html).toContain('aria-label="Navegação principal"');
    expect(html).toContain('aria-label="Navegação móvel"');

    // Touch targets >= 44px or 48px
    expect(html).toContain("min-h-[48px]");
    expect(html).toContain("min-h-[44px]");

    // Accessible search and menu buttons
    expect(html).toContain('aria-label="Buscar artigos, guias e tópicos"');
    expect(html).toContain(">Buscar</span>");
    expect(html).toContain('aria-label="Abrir menu"');
    expect(html).toContain(">Menu</span>");

    // Single-row mobile header (no second-line full-width search bar)
    expect(html).not.toContain("pb-3 pt-0.5 md:hidden");

    // Strategic dropdowns & drawer clusters, without desktop subheader bar or footer-only institutional links
    expect(html).not.toContain('aria-label="Clusters e guias editoriais"');
    expect(html).toContain('aria-label="Submenu Guias &amp; Artigos"');
    expect(html).toContain('aria-label="Submenu Applin Lê"');
    expect(html).toContain("Todos os Guias");
    expect(html).toContain("Ofícios Práticos");
    expect(html).toContain("Maturidade 45+");
    expect(html).not.toContain("Central de Ajuda");
    expect(html).not.toContain("Política Editorial");
  });

  it("marks the active link based on current pathname", () => {
    const html = renderToStaticMarkup(<RootHeader />);
    // Current pathname is '/salvos'
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('href="/salvos"');
  });
});
