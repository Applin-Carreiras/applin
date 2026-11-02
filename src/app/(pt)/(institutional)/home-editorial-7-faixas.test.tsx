import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import InstitutionalLandingClient from "./InstitutionalLandingClient";

describe("Nova Home Editorial em 7 Faixas (Issue #98)", () => {
  const html = renderToStaticMarkup(<InstitutionalLandingClient />);

  it("renders Faixa 1 with single H1 and featured editorial story", () => {
    expect(html).toContain('id="home-main-title"');
    expect(html).toContain("Modelos práticos de currículo e mensagens prontas para quem faz o Brasil funcionar");
    // Only one H1 in the markup
    const h1Count = (html.match(/<h1[\s>]/g) || []).length;
    expect(h1Count).toBe(1);
    expect(html).toContain("curriculo-ats-o-que-e");
  });

  it("renders Faixa 2 with 6 high-contrast occupation/situation shortcut chips", () => {
    expect(html).toContain('id="atalhos-rapidos"');
    expect(html).toContain("/blog/curriculo-para-porteiro");
    expect(html).toContain("/blog/curriculo-para-servicos-gerais");
    expect(html).toContain("/blog/curriculo-para-eletricista");
    expect(html).toContain("/blog/como-enviar-curriculo-pelo-whatsapp");
    expect(html).toContain("/blog/como-colocar-trabalho-informal-no-curriculo");
    expect(html).toContain("/blog/curriculo-para-profissionais-acima-de-50-anos");
  });

  it("renders Faixa 3 'Comece por Aqui' with the 5 pillar guides", () => {
    expect(html).toContain('id="comece-por-aqui"');
    expect(html).toContain("Comece por aqui: os 5 guias essenciais");
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("04");
    expect(html).toContain("05");
    expect(html).toContain("/blog/curriculo-ats-o-que-e");
    expect(html).toContain("/blog/como-passar-na-gupy-dicas-curriculo");
    expect(html).toContain("/blog/curriculo-primeiro-emprego-sem-experiencia");
    expect(html).toContain("/blog/curriculo-para-profissionais-acima-de-50-anos");
    expect(html).toContain("/blog/como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego");
  });

  it("renders Faixa 4 compact news & analyses feed with link to /blog/recentes", () => {
    expect(html).toContain('id="noticias-e-analises"');
    expect(html).toContain("Últimas notícias e análises de mercado");
    expect(html).toContain('href="/blog/recentes"');
  });

  it("renders Faixa 5 'Como Apuramos' (E-E-A-T) with transparency links", () => {
    expect(html).toContain('id="como-apuramos"');
    expect(html).toContain("Como apuramos e produzimos nossos guias");
    expect(html).toContain('href="/politica-editorial"');
    expect(html).toContain('href="/politica-de-correcoes"');
    expect(html).toContain('href="/contato-redacao"');
  });

  it("renders Faixa 6 thematic showcases for the 5 hubs", () => {
    expect(html).toContain('id="categorias"');
    expect(html).toContain("/blog?categoria=curriculo");
    expect(html).toContain("/blog?categoria=carreira");
    expect(html).toContain("/blog?categoria=emprego");
    expect(html).toContain("/blog?categoria=profissoes");
    expect(html).toContain("/blog?categoria=mercado-de-trabalho");
  });

  it("renders Faixa 7 sober closing section with FAQ and Help/Newsroom links", () => {
    expect(html).toContain('id="faq"');
    expect(html).toContain('id="atendimento-redacao"');
    expect(html).toContain('href="/ajuda"');
    expect(html).toContain('href="/contato-redacao"');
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
