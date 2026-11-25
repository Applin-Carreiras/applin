import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RescisaoCalculator from "./RescisaoCalculator";
import WhatsAppMessageGenerator from "./WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "./ObjetivoCurriculoGenerator";
import ToolsGuidesFeed from "../ToolsGuidesFeed";
import ToolInteractiveSearch from "../ToolInteractiveSearch";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

describe("Interactive Tool Components", () => {
  it("renders RescisaoCalculator successfully", () => {
    const html = renderToStaticMarkup(<RescisaoCalculator />);
    expect(html).toContain("Calcular Rescisão");
    expect(html).toContain("Salário Bruto");
  });

  it("renders WhatsAppMessageGenerator successfully", () => {
    const html = renderToStaticMarkup(<WhatsAppMessageGenerator />);
    expect(html).toContain("Copiar Mensagem");
    expect(html).toContain("Abrir no WhatsApp");
  });

  it("renders ObjetivoCurriculoGenerator successfully", () => {
    const html = renderToStaticMarkup(<ObjetivoCurriculoGenerator />);
    expect(html).toContain("Área Profissional");
    expect(html).toContain("Copiar Frase");
  });

  it("renders ToolInteractiveSearch successfully with initial tools", () => {
    const html = renderToStaticMarkup(<ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />);
    expect(html).toContain("Buscar ferramenta");
    expect(html).toContain("Calculadora de Rescisão Trabalhista CLT");
  });

  it("renders ToolsGuidesFeed with blog articles and Carregar mais button", () => {
    const published = blogPostsFromRegistry.filter((p) => p.status === "published");
    const html = renderToStaticMarkup(<ToolsGuidesFeed articles={published} />);
    expect(html).toContain("Últimos Guias e Artigos");
    expect(html).toContain("Carregar mais");
  });
});
