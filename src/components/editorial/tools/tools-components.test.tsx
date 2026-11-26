import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RescisaoCalculator from "./RescisaoCalculator";
import SalarioLiquidoCalculator from "./SalarioLiquidoCalculator";
import WhatsAppMessageGenerator from "./WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "./ObjetivoCurriculoGenerator";
import ToolFaqAccordion from "./ToolFaqAccordion";
import { PhoneWhatsAppMockup } from "./PhoneWhatsAppMockup";
import { HoleriteRescisaoMockup } from "./HoleriteRescisaoMockup";
import { ContrachequeMensalMockup } from "./ContrachequeMensalMockup";
import { CurriculoA4Mockup } from "./CurriculoA4Mockup";
import { ToolSidebar } from "./ToolSidebar";
import ToolsGuidesFeed from "../ToolsGuidesFeed";
import ToolInteractiveSearch from "../ToolInteractiveSearch";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

describe("Interactive Tool Components & Tactile Mockups", () => {
  it("renders RescisaoCalculator with 2-step form and calculate button", () => {
    const html = renderToStaticMarkup(<RescisaoCalculator />);
    expect(html).toContain("Tipo de rescisão ou demissão");
    expect(html).toContain("Último salário bruto (R$)");
    expect(html).toContain("Calcular rescisão");
    expect(html).toContain("Limpar valores");
  });

  it("renders SalarioLiquidoCalculator with 2-step form and calculate button", () => {
    const html = renderToStaticMarkup(<SalarioLiquidoCalculator />);
    expect(html).toContain("Salário bruto contratual (R$)");
    expect(html).toContain("Número de dependentes");
    expect(html).toContain("Calcular salário líquido");
    expect(html).toContain("Limpar valores");
  });

  it("renders WhatsAppMessageGenerator with 2-step form and generate button", () => {
    const html = renderToStaticMarkup(<WhatsAppMessageGenerator />);
    expect(html).toContain("Situação da candidatura");
    expect(html).toContain("Seu nome completo");
    expect(html).toContain("Gerar mensagem profissional");
    expect(html).toContain("Limpar campos");
  });

  it("renders ObjetivoCurriculoGenerator with 2-step form and generate button", () => {
    const html = renderToStaticMarkup(<ObjetivoCurriculoGenerator />);
    expect(html).toContain("Área de trabalho");
    expect(html).toContain("Momento de carreira");
    expect(html).toContain("Gerar opções de objetivo");
    expect(html).toContain("Restaurar padrão");
  });

  it("renders ToolFaqAccordion with native details and questions for tools", () => {
    const html = renderToStaticMarkup(
      <ToolFaqAccordion toolSlug="calculadora-rescisao-clt" />
    );
    expect(html).toContain("Dúvidas Frequentes sobre Rescisão Trabalhista");
    expect(html).toContain("O que é aviso prévio indenizado e trabalhado?");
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

  it("renders ContrachequeMensalMockup standalone with INSS, IRRF, and Net Salary", () => {
    const fakePayroll = {
      salarioBruto: 3000,
      inss: 258.82,
      aliquotaEfetivaInss: 8.63,
      irrf: 36.14,
      aliquotaEfetivaIrrf: 1.2,
      valeTransporte: 180,
      outrosDescontos: 50,
      pensaoAlimenticia: 0,
      totalDescontos: 524.96,
      salarioLiquido: 2475.04,
      depositoFgts: 240,
      dependentes: 1,
      tipoDeducaoIrrf: "simplificado" as const,
    };
    const html = renderToStaticMarkup(<ContrachequeMensalMockup resultado={fakePayroll} />);
    expect(html).toContain("Demonstrativo de Pagamento (Holerite Mensal)");
    expect(html).toContain("INSS (Previdência Social)");
    expect(html).toContain("IRRF (Imposto de Renda)");
    expect(html).toContain("Salário Líquido no 5º Dia Útil");
    expect(html).toContain("FGTS do Mês");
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

  it("renders ToolInteractiveSearch successfully with 4 colorful illustrated cards", () => {
    const html = renderToStaticMarkup(<ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />);
    expect(html).toContain("Buscar ferramenta...");
    expect(html).toContain("Calculadora de Rescisão Trabalhista CLT");
    expect(html).toContain("Calculadora de Salário Líquido CLT");
    expect(html).toContain("FINANÇAS");
    expect(html).toContain("Calcular salário");
  });

  it("renders ToolsGuidesFeed with blog articles and Carregar mais button", () => {
    const published = blogPostsFromRegistry.filter((p) => p.status === "published");
    const html = renderToStaticMarkup(<ToolsGuidesFeed articles={published} />);
    expect(html).toContain("Últimos Guias e Artigos");
    expect(html).toContain("Carregar mais");
  });
});
