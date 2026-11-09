import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Home Editorial Applin (Consolidada com Blog)", () => {
  const html = renderToStaticMarkup(<InstitutionalLandingClient />);

  it("renders BlogHeroSearch with single H1, search form and quick shortcuts", () => {
    expect(html).toContain("Guias práticos e mensagens prontas para quem faz o Brasil funcionar");
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    expect(h1Count).toBe(1);
    expect(html).toContain('action="/busca"');
    expect(html).toContain("Buscas frequentes:");
    expect(html).toContain("WhatsApp");
  });

  it("renders MostReadArticlesSection and MostRecentArticlesSection in general view", () => {
    expect(html).toContain("Mais lidos no Applin");
    expect(html).toContain("Em alta");
    expect(html).toContain("Mais recentes no Applin");
    expect(html).toContain("Recém-publicados");
  });

  it("renders BlogCategoryFilterTabs with category tabs and order selector", () => {
    expect(html).toContain("Filtrar e ordenar artigos por categoria");
    expect(html).toContain("Todos");
    expect(html).toContain("Ofícios Práticos");
    expect(html).toContain("Maturidade 45+");
    expect(html).toContain("Ordenar:");
    expect(html).toContain("Mais recentes");
  });

  it("renders BlogArticleFeed with progressive load more feed", () => {
    expect(html).toContain('id="feed-artigos"');
    expect(html).toContain('id="blog-articles-grid"');
    expect(html).toContain("Carregar mais");
  });

  it("renders HowWeReportSection with official sources and editorial rigor", () => {
    expect(html).toContain("Como apuramos e produzimos nossos guias");
    expect(html).toContain("Rigor &amp; Transparência");
    expect(html).toContain("Fontes Primárias Oficiais");
    expect(html).toContain("/politica-editorial");
    expect(html).toContain("/politica-de-correcoes");
    expect(html).toContain("/contato-redacao");
  });


  it("renders MostReadArticlesSection with real GSC leaders when mostReadSlugs are provided", () => {
    const mostReadSlugs = [
      "como-enviar-curriculo-pelo-whatsapp",
      "curriculo-para-profissionais-acima-de-50-anos",
      "como-colocar-trabalho-autonomo-no-curriculo",
      "curriculo-para-servicos-gerais",
      "curriculo-com-ia",
    ];
    const customHtml = renderToStaticMarkup(
      <InstitutionalLandingClient mostReadSlugs={mostReadSlugs} />
    );
    expect(customHtml).toContain("/blog/como-enviar-curriculo-pelo-whatsapp");
    expect(customHtml).toContain("/blog/curriculo-para-profissionais-acima-de-50-anos");
    expect(customHtml).toContain("/blog/como-colocar-trabalho-autonomo-no-curriculo");
  });
  it("enforces editorial invariants: zero commercial residual blocks", () => {
    expect(html).not.toContain("BeforeAfterComparison");
    expect(html).not.toContain("TestimonialsSection");
    expect(html).not.toContain("TrustSection");
    expect(html).not.toContain("FinalCtaSection");
    expect(html).not.toContain("Falar no WhatsApp");
    expect(html).not.toContain("Ver serviços");
    expect(html).not.toContain("/servicos");
  });
});
