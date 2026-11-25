import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RescisaoCalculator from "./RescisaoCalculator";
import WhatsAppMessageGenerator from "./WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "./ObjetivoCurriculoGenerator";
import { PhoneWhatsAppMockup } from "./PhoneWhatsAppMockup";
import { HoleriteRescisaoMockup } from "./HoleriteRescisaoMockup";
import { CurriculoA4Mockup } from "./CurriculoA4Mockup";
import { ToolSidebar } from "./ToolSidebar";
import ToolsGuidesFeed from "../ToolsGuidesFeed";
import ToolInteractiveSearch from "../ToolInteractiveSearch";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

describe("Interactive Tool Components & Tactile Mockups", () => {
  it("renders RescisaoCalculator with live Holerite mockup", () => {
    const html = renderToStaticMarkup(<RescisaoCalculator />);
    expect(html).toContain("Demonstrativo Preliminar de Rescisão");
    expect(html).toContain("Último Salário Bruto");
    expect(html).toContain("Total Líquido Estimado a Receber");
  });

  it("renders WhatsAppMessageGenerator with Phone Mockup", () => {
    const html = renderToStaticMarkup(<WhatsAppMessageGenerator />);
    expect(html).toContain("Copiar Mensagem");
    expect(html).toContain("Enviar Direto para o WhatsApp");
    expect(html).toContain("Situação da Candidatura");
  });

  it("renders ObjetivoCurriculoGenerator with A4 Resume Mockup", () => {
    const html = renderToStaticMarkup(<ObjetivoCurriculoGenerator />);
    expect(html).toContain("Área de Trabalho");
    expect(html).toContain("Objetivo Profissional");
    expect(html).toContain("Copiar Frase de Objetivo");
  });

  it("renders PhoneWhatsAppMockup standalone with recruiter name and action buttons", () => {
    const html = renderToStaticMarkup(
      <PhoneWhatsAppMockup
        message="Olá! Tenho interesse na vaga."
        recruiterName="Empresa ABC"
      />
    );
    expect(html).toContain("Empresa ABC");
    expect(html).toContain("Copiar Mensagem");
    expect(html).toContain("Enviar Direto para o WhatsApp");
  });

  it("renders HoleriteRescisaoMockup standalone with earnings and deductions", () => {
    const fakeResult = {
      saldoSalario: 1000,
      decimoTerceiro: 500,
      ferias: 500,
      tercoFerias: 166.67,
      avisoPrevio: 2000,
      totalBruto: 4166.67,
      inss: 120,
      irrf: 0,
      totalDescontos: 120,
      totalLiquido: 4046.67,
      multaFgts: 800,
    };
    const html = renderToStaticMarkup(
      <HoleriteRescisaoMockup
        resultado={fakeResult}
        salarioBase={2000}
        motivoLabel="Demissão sem justa causa"
      />
    );
    expect(html).toContain("Demonstrativo Preliminar de Rescisão");
    expect(html).toContain("Saldo de Salário");
    expect(html).toContain("Multa Rescisória de FGTS");
  });

  it("renders CurriculoA4Mockup standalone with ATS compatibility chip", () => {
    const html = renderToStaticMarkup(
      <CurriculoA4Mockup
        objetivoTexto="Atuar como Porteiro com foco em segurança predial."
        cargoDesejado="Porteiro"
      />
    );
    expect(html).toContain("Formato 100% Compatível com ATS");
    expect(html).toContain("Objetivo Profissional");
    expect(html).toContain("Copiar Frase de Objetivo");
  });

  it("renders ToolSidebar with related tools and quick tips", () => {
    const html = renderToStaticMarkup(
      <ToolSidebar currentSlug="calculadora-rescisao-clt" />
    );
    expect(html).toContain("Ferramentas Relacionadas");
    expect(html).toContain("Dicas Rápidas de Uso");
    expect(html).toContain("Privacidade Garantida");
  });

  it("renders ToolInteractiveSearch successfully with colorful illustrated cards", () => {
    const html = renderToStaticMarkup(<ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />);
    expect(html).toContain("Buscar ferramenta...");
    expect(html).toContain("Calculadora de Rescisão Trabalhista CLT");
    expect(html).toContain("TRABALHISTA");
    expect(html).toContain("Calcular agora");
  });

  it("renders ToolsGuidesFeed with blog articles and Carregar mais button", () => {
    const published = blogPostsFromRegistry.filter((p) => p.status === "published");
    const html = renderToStaticMarkup(<ToolsGuidesFeed articles={published} />);
    expect(html).toContain("Últimos Guias e Artigos");
    expect(html).toContain("Carregar mais");
  });
});
