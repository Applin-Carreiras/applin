import { describe, expect, it } from "vitest";
import { resolveArticleFunnelKit } from "./funnelBanners";

describe("resolveArticleFunnelKit (Padrão RD Station)", () => {
  it("mapeia artigos de currículo/carreira para banner WebP de currículo e /analise quando funil ativo", () => {
    const kit = resolveArticleFunnelKit({
      slug: "como-enviar-curriculo-pelo-whatsapp",
      cluster: "oficios-e-curriculo",
    });

    expect(kit.openingBanner.desktopSrc).toBe("/banners/banner-curriculo-desktop.webp");
    expect(kit.openingBanner.mobileSrc).toBe("/banners/banner-curriculo-mobile.webp");
    expect(kit.openingBanner.href).toContain("/ferramentas/gerador-curriculo-ats");
    expect(kit.inlineAction?.href).toContain("/servicos/analisar-curriculo");
    expect(kit.inlineCallout.href).toContain("/ferramentas/gerador-mensagem-whatsapp");
  });

  it("mapeia artigos de direitos CLT/INSS para banner WebP de CLT e calculadoras correspondentes", () => {
    const kit = resolveArticleFunnelKit({
      slug: "tabela-inss-2027-faixas-aliquotas-calcular",
      cluster: "direitos-e-dinheiro",
    });

    expect(kit.openingBanner.desktopSrc).toBe("/banners/banner-clt-desktop.webp");
    expect(kit.openingBanner.mobileSrc).toBe("/banners/banner-clt-mobile.webp");
    expect(kit.openingBanner.href).toContain("/ferramentas/calculadora-salario-liquido-clt");
    expect(kit.inlineAction?.href).toContain("/ferramentas/calculadora-salario-liquido-clt");
    expect(kit.inlineCallout.href).toContain("/ferramentas/gerador-curriculo-ats");
  });

  it("omite oferta paga de currículo em notícias legislativas/gerais e usa ferramentas/indicadores", () => {
    const kit = resolveArticleFunnelKit({
      slug: "lei-idade-maxima-policias-bombeiros-militares",
      cluster: "carreira",
      type: "news",
    });

    expect(kit.inlineAction).toBeNull();
    expect(kit.openingBanner.href).toContain("/ferramentas?");
    expect(kit.inlineCallout.href).toContain("/indicadores?");
  });
});
