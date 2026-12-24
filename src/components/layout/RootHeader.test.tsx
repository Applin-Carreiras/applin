import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RootHeader, { isEditorialNavItemActive } from "./RootHeader";

vi.mock("next/navigation", () => ({
  usePathname: () => "/salvos",
}));

describe("RootHeader (Applin 3.0: Single-row Header, Unified Tree & A11y)", () => {
  it("renders single-row desktop bar and unified links in SSR HTML (pilot mode without Services)", () => {
    const html = renderToStaticMarkup(
      <RootHeader funnelEnabled={true} servicesPromotionEnabled={false} />,
    );

    // Primary 1st-level desktop labels
    expect(html).toContain("Guias");
    expect(html).toContain("Notícias");
    expect(html).toContain("Profissões e salários");
    expect(html).toContain("Ferramentas grátis");
    expect(html).toContain("Entrar");

    // Services hidden while promotion flag is off (even with pilot funnel enabled)
    expect(html).not.toContain("Analisar currículo");
    expect(html).not.toContain('href="/servicos/analisar-curriculo"');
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

  it("renders Services group only when both funnel and promotion flags are enabled", () => {
    const disabledByFunnel = renderToStaticMarkup(
      <RootHeader funnelEnabled={false} servicesPromotionEnabled={true} />,
    );
    expect(disabledByFunnel).not.toContain("Analisar currículo");

    const enabled = renderToStaticMarkup(
      <RootHeader funnelEnabled={true} servicesPromotionEnabled={true} />,
    );
    expect(enabled).toContain("Serviços");
    expect(enabled).toContain("Analisar currículo");
    expect(enabled).toContain("Prévia grátis e análise completa paga");
    expect(enabled).toContain('href="/servicos/analisar-curriculo"');
    expect(enabled).not.toContain("Ver todos os serviços");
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
