import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootHeader from "./RootHeader";

vi.mock("next/navigation", () => ({
  usePathname: () => "/blog",
}));

describe("RootHeader (Issue #139: Direct Navigation & A11y)", () => {
  it("renders direct desktop navigation links without BlogMegaMenu", () => {
    const html = renderToStaticMarkup(<RootHeader />);

    // Direct nav links present
    expect(html).toContain('href="/"');
    expect(html).toContain('href="/blog"');
    expect(html).toContain('href="/recursos-gratuitos"');
    expect(html).toContain('href="/contato-redacao"');

    // Labels
    expect(html).toContain("Início");
    expect(html).toContain("Blog");
    expect(html).toContain("Recursos Gratuitos");
    expect(html).toContain("Contato");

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
    expect(html).toContain('aria-label="Abrir menu"');
  });

  it("marks the active link based on current pathname", () => {
    const html = renderToStaticMarkup(<RootHeader />);
    // Current pathname is '/blog'
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('href="/blog"');
    expect(html).toMatch(/<a[^>]*aria-current="page"[^>]*href="\/blog"|<a[^>]*href="\/blog"[^>]*aria-current="page"/);
  });
});
