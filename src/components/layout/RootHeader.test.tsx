import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootHeader, {
  computeNextEditorialNavState,
  isEditorialNavItemActive,
  type EditorialNavScrollState,
} from "./RootHeader";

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
    expect(html).toContain("Últimas Notícias");
    expect(html).toContain("Carreira");
    expect(html).toContain("Mercado &amp; Dados");
    expect(html).toContain("Ofícios &amp; Currículo");
    expect(html).toContain("Maturidade 50+");
    expect(html).toContain("Negócios &amp; MEI");
    expect(html).toContain("Direitos &amp; Dinheiro");
    expect(html).toContain("Podcasts");
    expect(html).toContain("Ferramentas Grátis");
    expect(html).toContain("Artigos Salvos");
    expect(html).not.toContain("Contato");
    expect(html).not.toContain("Recursos Gratuitos");

    // No mega menu markup
    expect(html).not.toContain("mega-menu");
    expect(html).not.toContain("BlogMegaMenu");

    // Submenu horizontal sem Podcasts/Web Stories (mantidos no drawer expandido)
    const primaryNavMatch = html.match(/<nav[^>]*aria-label="Navegação principal"[^>]*>[\s\S]*?<\/nav>/);
    expect(primaryNavMatch).not.toBeNull();
    expect(primaryNavMatch![0]).toContain('href="/ferramentas"');
    expect(primaryNavMatch![0]).not.toContain('href="/podcasts"');
    expect(primaryNavMatch![0]).not.toContain('href="/web-stories"');

    const drawerNavMatch = html.match(/<nav[^>]*aria-label="Navegação móvel"[^>]*>[\s\S]*?<\/nav>/);
    expect(drawerNavMatch).not.toBeNull();
    expect(drawerNavMatch![0]).toContain('href="/podcasts"');
    expect(drawerNavMatch![0]).toContain('href="/web-stories"');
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
    expect(html).toContain('aria-label="Buscar notícias, guias e temas"');
    expect(html).toContain('aria-label="Buscar artigos, guias e tópicos"');
    expect(html).toContain(">Buscar</span>");
    expect(html).toContain('aria-label="Abrir menu"');
    expect(html).toContain(">Menu</span>");

    // Single-row mobile header (no second-line full-width search bar)
    expect(html).not.toContain("pb-3 pt-0.5 md:hidden");

    // Centered subheader on xl+ (prevents 1024px overflow clipping) & drawer clusters
    expect(html).toContain("xl:justify-center");
    expect(html).not.toContain("<h4");
    expect(html).toContain("Ofícios &amp; Currículo");
    expect(html).toContain("Maturidade 50+");
    expect(html).not.toContain("Central de Ajuda");
    expect(html).not.toContain("Política Editorial");
  });

  it("marks the active link based on current pathname", () => {
    const html = renderToStaticMarkup(<RootHeader />);
    // Current pathname is '/salvos'
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('href="/salvos"');
  });

  it("marks only the primary section on a news article", () => {
    expect(isEditorialNavItemActive("/noticias", "/noticias/novo-caged-2026", "mercado-e-dados")).toBe(false);
    expect(isEditorialNavItemActive("/mercado-e-dados", "/noticias/novo-caged-2026", "mercado-e-dados")).toBe(true);
    expect(
      isEditorialNavItemActive(
        "/direitos-e-dinheiro",
        "/noticias/direitos-e-dinheiro/distribuidoras-energia-oferecem-descontos-dividas-13-salario-2026",
        "direitos-e-dinheiro",
      ),
    ).toBe(true);
  });

  it("hides subnav on scroll down and smoothly reveals it on scroll up without premature reset", () => {
    let state: EditorialNavScrollState = {
      isFloating: false,
      isVisible: true,
      accumulatedScrollUp: 0,
      accumulatedScrollDown: 0,
    };

    // Small initial downward scroll stays in-flow (top)
    state = computeNextEditorialNavState(state, 50, 0);
    expect(state.isFloating).toBe(false);
    expect(state.isVisible).toBe(true);

    // Crossing float threshold hides the floating subnav
    state = computeNextEditorialNavState(state, 160, 50);
    expect(state.isFloating).toBe(true);
    expect(state.isVisible).toBe(false);

    // Tiny upward jitter (< 10px) does not flash the subnav
    state = computeNextEditorialNavState(state, 155, 160);
    expect(state.isFloating).toBe(true);
    expect(state.isVisible).toBe(false);

    // Intentional upward scroll (>= 10px total) reveals the floating subnav
    state = computeNextEditorialNavState(state, 148, 155);
    expect(state.isFloating).toBe(true);
    expect(state.isVisible).toBe(true);

    // Tiny downward jitter (< 8px) keeps subnav visible (prevents getting stuck/flickering)
    state = computeNextEditorialNavState(state, 152, 148);
    expect(state.isFloating).toBe(true);
    expect(state.isVisible).toBe(true);

    // Scrolling up near the top (e.g. y=40) stays smoothly floating until y <= 2
    state = computeNextEditorialNavState(state, 40, 152);
    expect(state.isFloating).toBe(true);
    expect(state.isVisible).toBe(true);

    // Reaching top (y <= 2) hands off seamlessly back to in-flow top state
    state = computeNextEditorialNavState(state, 0, 40);
    expect(state.isFloating).toBe(false);
    expect(state.isVisible).toBe(true);
  });
});
