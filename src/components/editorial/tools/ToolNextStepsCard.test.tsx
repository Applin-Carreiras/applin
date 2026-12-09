import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import ToolNextStepsCard from "./ToolNextStepsCard";
import { EDITORIAL_TOOLS, TOOL_NEXT_STEPS } from "@/lib/editorial/tools";

describe("ToolNextStepsCard (Loop de Ferramentas)", () => {
  it("possui configuração de próximos passos para todas as 5 ferramentas ativas", () => {
    for (const tool of EDITORIAL_TOOLS) {
      expect(
        TOOL_NEXT_STEPS[tool.slug],
        `Faltou configurar TOOL_NEXT_STEPS para ${tool.slug}`,
      ).toBeDefined();
    }
  });

  it("renderiza os 2 CTAs e o link extra de MEI na Calculadora de Rescisão CLT", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="calculadora-rescisao-clt" />,
    );

    expect(html).toContain('data-testid="tool-next-steps-card"');
    expect(html).toContain('href="/blog/seguro-desemprego-2027-regras-valores-como-pedir"');
    expect(html).toContain('href="/ferramentas/gerador-curriculo-ats"');
    expect(html).toContain('href="/blog/como-abrir-mei-gratuito-gov-br-passo-a-passo"');
  });

  it("renderiza os 2 CTAs corretos no Gerador de Currículo ATS", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="gerador-curriculo-ats" />,
    );

    expect(html).toContain('href="/ferramentas/gerador-mensagem-whatsapp"');
    expect(html).toContain('href="/blog/estados-que-mais-contratam-45-mais"');
  });

  it("retorna vazio para slug desconhecido", () => {
    const html = renderToStaticMarkup(
      <ToolNextStepsCard toolSlug="ferramenta-inexistente" />,
    );
    expect(html).toBe("");
  });
});
