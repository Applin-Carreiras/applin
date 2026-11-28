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

  it("renders InfoMoney-style HomeEditorialHero, IndicatorsPanel, Em Alta + Podcast, and ToolsStrip", () => {
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    expect(h1Count).toBe(1);
    expect(html).toContain("Tempo real");
    expect(html).toContain("Artigos em alta e mais lidos");
    expect(html).toContain("Mais Lidos da Semana");
    expect(html).toContain("Painel de indicadores do trabalho e economia");
    expect(html).toContain("Em alta");
    expect(html).toContain("Podcast Applin Lê");
    expect(html).toContain("Ferramentas gratuitas do Applin Carreiras");
    expect(html).toContain("Mercado &amp; Trabalho no Brasil");
    expect(html).toContain('href="/noticias"');
    expect(html).toContain('href="/indicadores"');
    expect(html).toContain('href="/podcasts"');
    expect(html).toContain('href="/ferramentas"');
    expect(html).not.toContain("ESCUTE TAMBÉM");
  });

  it("renders MostRecentArticlesSection and HomeVideosSection on home", () => {
    expect(html).toContain("Últimos Guias Publicados");
    expect(html).toContain("Vídeos em Destaque");
    expect(html).toContain('href="/videos"');
  });

  it("keeps home footer clean without loose WhatsAppQuickCopy block", () => {
    expect(html).not.toContain('id="mensagens-prontas-whatsapp"');
    expect(html).not.toContain("Mensagem Pronta para WhatsApp");
  });

  it("persists hero highlights in general view and across category tabs", () => {
    expect(html).toContain("Artigos em alta e mais lidos");

    // Mantém o Hero de destaques visível mesmo ao filtrar por categoria específica
    const filteredHtml = renderToStaticMarkup(
      <InstitutionalLandingClient searchParams={{ categoria: "oficios-praticos" }} />
    );
    expect(filteredHtml).toContain("Artigos em alta e mais lidos");
  });

  it("renders continuous editorial clusters layout on home for categories with at least 3 articles", () => {
    expect(html).toContain('id="feed-artigos"');
    expect(html).toContain('id="clusters-editoriais"');
    expect(html).toContain("Ofícios Práticos");
    expect(html).toContain("Maturidade 45+");
    expect(html).toContain("WhatsApp &amp; Abordagem");
    expect(html).not.toContain("Ver todos de Ofícios Práticos");
    expect(html).not.toContain("Ver todos de Maturidade 45+");
    expect(html).not.toContain("Ver todos de WhatsApp &amp; Abordagem");
    // Categorias com menos de 3 artigos (como Trabalho Informal com 2 artigos) não aparecem na visão geral
    expect(html).not.toContain("Trabalho Informal &amp; Bicos");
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
