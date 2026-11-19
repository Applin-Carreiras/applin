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

  it("renders MostReadArticlesSection and MostRecentArticlesSection in general view and across category tabs", () => {
    expect(html).toContain("Mais lidos no Applin");
    expect(html).toContain("Em alta");
    expect(html).toContain("Mais recentes no Applin");
    expect(html).toContain("Recém-publicados");

    // Mantém as seções visíveis mesmo ao filtrar por categoria específica
    const filteredHtml = renderToStaticMarkup(
      <InstitutionalLandingClient searchParams={{ categoria: "oficios-praticos" }} />
    );
    expect(filteredHtml).toContain("Mais lidos no Applin");
    expect(filteredHtml).toContain("Mais recentes no Applin");
  });

  it("renders continuous editorial clusters layout on home (InfoMoney standard)", () => {
    expect(html).toContain('id="clusters-editoriais"');
    expect(html).toContain("Ofícios Práticos");
    expect(html).toContain("Ver todos de Ofícios Práticos");
    expect(html).toContain("Maturidade 45+");
    expect(html).toContain("Ver todos de Maturidade 45+");
    expect(html).toContain("Trabalho Informal &amp; Bicos");
    expect(html).toContain("Ver todos de Trabalho Informal &amp; Bicos");
    expect(html).toContain("WhatsApp &amp; Abordagem");
    expect(html).toContain("Ver todos de WhatsApp &amp; Abordagem");
  });

  it("renders filtered category feed with return button when category param is present", () => {
    const filteredHtml = renderToStaticMarkup(
      <InstitutionalLandingClient searchParams={{ categoria: "oficios-praticos" }} />
    );
    expect(filteredHtml).toContain('id="feed-artigos"');
    expect(filteredHtml).toContain('id="blog-articles-grid"');
    expect(filteredHtml).toContain("Voltar para todos os temas");
    expect(filteredHtml).toContain("Ofícios Práticos");
    expect(filteredHtml).toContain("guia");
  });

  it("does not render HowWeReportSection on home to maintain a clean feed layout", () => {
    expect(html).not.toContain("Como apuramos e produzimos nossos guias");
    expect(html).not.toContain("Rigor &amp; Transparência");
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
