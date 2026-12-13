import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ToolNextStepsCard, { CareerRecommendationsBlock } from "./ToolNextStepsCard";
import { EDITORIAL_TOOLS, TOOL_NEXT_STEPS } from "@/lib/editorial/tools";
import { CAREER_RECOMMENDATIONS_CATALOG } from "@/lib/editorial/careerRecommendations";

describe("ToolNextStepsCard (Loop de Ferramentas e Capacitação/MEI)", () => {
  it("possui configuração de próximos passos e recomendações para todas as 6 ferramentas ativas", () => {
    expect(EDITORIAL_TOOLS.length).toBeGreaterThanOrEqual(6);

    for (const tool of EDITORIAL_TOOLS) {
      const config = TOOL_NEXT_STEPS[tool.slug];
      expect(
        config,
        `Faltou configurar TOOL_NEXT_STEPS para ${tool.slug}`,
      ).toBeDefined();
      expect(
        config?.recommendations?.length ?? 0,
        `Faltou configurar recomendações de capacitação/NR/MEI para ${tool.slug}`,
      ).toBeGreaterThanOrEqual(2);
    }
  });

  it("renderiza os 2 CTAs, recomendações de MEI/Sebrae e o link extra na Calculadora de Rescisão CLT", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="calculadora-rescisao-clt" />,
    );

    expect(html).toContain('data-testid="tool-next-steps-card"');
    expect(html).toContain('data-testid="tool-career-recommendations"');
    expect(html).toContain('href="/blog/seguro-desemprego-2027-regras-valores-como-pedir"');
    expect(html).toContain('href="/ferramentas/gerador-curriculo-ats"');
    expect(html).toContain('href="/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo"');
    expect(html).toContain('href="https://www.gov.br/empresas-e-negocios/pt-br/empreendedor"');
    expect(html).toContain('rel="noopener noreferrer"');
    expect(html).toContain("O Applin não realiza venda ou intermediação de cursos.");
  });

  it("renderiza os 2 CTAs corretos e recomendações de capacitação/NR no Gerador de Currículo ATS", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="gerador-curriculo-ats" />,
    );

    expect(html).toContain('href="/ferramentas/gerador-mensagem-whatsapp"');
    expect(html).toContain('href="/blog/estados-que-mais-contratam-45-mais"');
    expect(html).toContain('href="https://aprendamais.mec.gov.br/"');
    expect(html).toContain('href="/blog/curriculo-para-eletricista"');
  });

  it("mantém conformidade editorial sem apelo comercial agressivo em todas as ferramentas", () => {
    for (const tool of EDITORIAL_TOOLS) {
      const html = renderToStaticMarkup(<ToolNextStepsCard toolSlug={tool.slug} />);
      expect(html).not.toMatch(/compre agora|oferta imperd[ií]vel|checkout|clique no an[uú]ncio/i);
    }
  });

  it("renderiza CareerRecommendationsBlock em modo standalone para guias", () => {
    const html = renderToStaticMarkup(
      <CareerRecommendationsBlock
        recommendations={[
          CAREER_RECOMMENDATIONS_CATALOG["nr-normas-mte"],
          CAREER_RECOMMENDATIONS_CATALOG["ead-senai-tecnicos"],
        ]}
        variant="standalone"
      />,
    );

    expect(html).toContain('data-testid="career-recommendations-card"');
    expect(html).toContain("Certificação NR");
    expect(html).toContain("Capacitação &amp; EAD");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("retorna vazio para slug desconhecido", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="ferramenta-inexistente" />,
    );
    expect(html).toBe("");
  });
});
