import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootHeader, { isEditorialNavItemActive } from "./RootHeader";

vi.mock("next/navigation", () => ({
  usePathname: () => "/salvos",
}));

describe("RootHeader (Applin 3.0: Single-row Header, Unified Tree & A11y)", () => {
  it("renders single-row desktop bar and unified links in SSR HTML with Services always active", () => {
    const html = renderToStaticMarkup(<RootHeader />);

    // Primary 1st-level desktop labels
    expect(html).toContain("Guias");
    expect(html).toContain("Notícias");
    expect(html).toContain("Profissões e salários");
    expect(html).toContain("Serviços");
    expect(html).toContain("Ferramentas grátis");
    expect(html).toContain("Entrar");

    // Services always visible and omits catalog link with 1 service
    expect(html).toContain("Analisar currículo");
    expect(html).toContain("Prévia grátis e análise completa paga");
    expect(html).toContain('href="/servicos/analisar-curriculo"');
    expect(html).not.toContain("Ver todos os serviços");

    // Collapsed dropdown/drawer links remain in HTML for SEO crawlability
    expect(html).toContain('href="/oficios-e-curriculo"');
    expect(html).toContain('href="/direitos-e-dinheiro"');
    expect(html).toContain('href="/blog/recentes"');
    expect(html).toContain('href="/ferramentas/consulta-cbo"');
    expect(html).toContain('href="/ferramentas/comparador-profissoes"');
    expect(html).toContain('href="/indicadores"');
    expect(html).toContain('href="/videos"');
    expect(html).toContain('href="/podcasts"');
    expect(html).toContain('href="/web-stories"');

    // No footer-only or legacy routes
    expect(html).not.toContain('href="/contato-redacao"');
    expect(html).not.toContain("recursos-gratuitos");
    expect(html).not.toContain("Central de Ajuda");
    expect(html).not.toContain("Política Editorial");
  });

  it("ensures touch targets, landmarks, drawer width, and relationship block meet A11y specs", () => {
    const html = renderToStaticMarkup(<RootHeader />);

    // Landmarks
    expect(html).toContain('aria-label="Navegação principal"');
    expect(html).toContain('aria-label="Navegação móvel"');
    expect(html).toContain('aria-label="Menu lateral"');

    // Touch targets >= 44px / 48px
    expect(html).toContain("min-h-[48px]");
    expect(html).toContain("min-h-[44px]");

    // Drawer constrained to 90vw / 360px
    expect(html).toContain("w-[90vw] max-w-[360px]");

    // Accessible labels preserved for SEO/CWV gates
    expect(html).toContain('aria-label="Buscar notícias, guias e temas"');
    expect(html).toContain('aria-label="Buscar artigos, guias e tópicos"');
    expect(html).toContain('aria-label="Abrir menu"');

    // Mobile symmetry & universal Smart Sticky: centered logo, no red Ferramentas pill in mobile top bar, no active underline in desktop nav
    expect(html).toContain("max-lg:left-1/2 max-lg:-translate-x-1/2");
    expect(html).toContain('data-header-hidden="false"');
    expect(html).not.toContain("lg:translate-y-0");
    expect(html).not.toContain("after:h-0.5");
    expect(html).not.toContain('lg:hidden min-h-[44px] items-center justify-center rounded-lg bg-[#BA2221]');

    // Relationship block in mobile drawer
    expect(html).toContain("Receber novidades por e-mail");
    expect(html).toContain("Artigos salvos");
    expect(html).toContain('href="/salvos"');

    // Mobile drawer groups start collapsed
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain("<h4");
  });

  it("marks the active link based on current pathname", () => {
    const html = renderToStaticMarkup(<RootHeader />);
    expect(html).toContain('aria-current="page"');
    expect(html).toContain('href="/salvos"');
  });

  it("marks only the primary section on a news article", () => {
    expect(
      isEditorialNavItemActive(
        "/noticias",
        "/noticias/novo-caged-2026",
        "mercado-e-dados",
      ),
    ).toBe(false);
    expect(
      isEditorialNavItemActive(
        "/mercado-e-dados",
        "/noticias/novo-caged-2026",
        "mercado-e-dados",
      ),
    ).toBe(true);
    expect(
      isEditorialNavItemActive(
        "/direitos-e-dinheiro",
        "/noticias/direitos-e-dinheiro/distribuidoras-energia-oferecem-descontos-dividas-13-salario-2026",
        "direitos-e-dinheiro",
      ),
    ).toBe(true);
  });
});
