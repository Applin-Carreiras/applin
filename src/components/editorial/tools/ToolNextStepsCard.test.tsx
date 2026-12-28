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

  it("renderiza os 2 CTAs internos e o link extra na Calculadora de Rescisão CLT sem links externos de cursos", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="calculadora-rescisao-clt" />,
    );

    expect(html).toContain('data-testid="tool-next-steps-card"');
    expect(html).not.toContain('data-testid="tool-career-recommendations"');
    expect(html).toContain('href="/blog/seguro-desemprego-2027-regras-valores-como-pedir"');
    expect(html).toContain('href="/ferramentas/gerador-curriculo-ats"');
    expect(html).toContain('href="/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo"');
  });

  it("renderiza os 2 CTAs internos corretos no Gerador de Currículo ATS", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="gerador-curriculo-ats" />,
    );

    expect(html).toContain('href="/servicos/analisar-curriculo?utm_source=gerador-ats&amp;utm_medium=tool_next_step&amp;utm_content=pos-download"');
    expect(html).toContain('href="/ferramentas/gerador-mensagem-whatsapp"');
    expect(html).not.toContain('href="https://aprendamais.mec.gov.br/"');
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
    expect(html).toContain("Normas Regulamentadoras vigentes");
    expect(html).toContain("Portal Oficial • MTE");
    expect(html).toContain("Institucional • SENAI");
    expect(html).toContain('target="_blank"');
    expect(html).toContain('rel="noopener noreferrer nofollow"');
  });

  it("retorna vazio para slug desconhecido", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="ferramenta-inexistente" />,
    );
    expect(html).toBe("");
  });
});
