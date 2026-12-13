import { describe, expect, it } from "vitest";
import { resolveRelatedProfissaoForPost } from "./profissoesMatching";
import type { ProfissaoDestaque } from "./profissoes";

const SAMPLE_MVP: ProfissaoDestaque[] = [
  {
    cbo: "514320",
    cbo_formatado: "5143-20",
    slug: "faxineiro-514320",
    titulo: "Faxineiro",
    admissoes_45_mais_12m: 471700,
    salario_admissao_mediano: 1717.2,
  },
  {
    cbo: "411010",
    cbo_formatado: "4110-10",
    slug: "assistente-administrativo",
    titulo: "Assistente Administrativo",
    admissoes_45_mais_12m: 58300,
    salario_admissao_mediano: 2150,
  },
  {
    cbo: "414140",
    cbo_formatado: "4141-40",
    slug: "auxiliar-de-logistica",
    titulo: "Auxiliar De Logística",
    admissoes_45_mais_12m: 49200,
    salario_admissao_mediano: 1980,
  },
  {
    cbo: "421125",
    cbo_formatado: "4211-25",
    slug: "operador-de-caixa",
    titulo: "Operador De Caixa",
    admissoes_45_mais_12m: 67500,
    salario_admissao_mediano: 1690,
  },
];

describe("resolveRelatedProfissaoForPost", () => {
  it("casa artigos de currículo por sinônimo popular (Auxiliar de Limpeza -> Faxineiro)", () => {
    const match = resolveRelatedProfissaoForPost(
      {
        slug: "curriculo-auxiliar-de-limpeza-modelo-pronto",
        title: "Currículo para Auxiliar de Limpeza: Modelo Pronto em 5 Passos",
        tags: ["currículo", "limpeza"],
      },
      SAMPLE_MVP,
    );

    expect(match?.slug).toBe("faxineiro-514320");
  });

  it("casa artigos de Auxiliar Administrativo com Assistente Administrativo", () => {
    const match = resolveRelatedProfissaoForPost(
      {
        slug: "curriculo-auxiliar-administrativo-modelos",
        title: "Currículo Auxiliar Administrativo: 3 Modelos Prontos em PDF",
        tags: ["currículo", "administrativo"],
      },
      SAMPLE_MVP,
    );

    expect(match?.slug).toBe("assistente-administrativo");
  });

  it("casa artigos de Logística e Estoque com Auxiliar de Logística", () => {
    const match = resolveRelatedProfissaoForPost(
      {
        slug: "curriculo-logistica-estoque-wms",
        title: "Currículo para Logística e Estoque: Modelos Prontos com WMS",
        tags: ["logística"],
      },
      SAMPLE_MVP,
    );

    expect(match?.slug).toBe("auxiliar-de-logistica");
  });

  it("retorna null para artigos genéricos sem cargo específico", () => {
    const match = resolveRelatedProfissaoForPost(
      {
        slug: "como-fazer-curriculo-simples-2026",
        title: "Como Fazer um Currículo Simples que Passa na Triagem em 2026",
        tags: ["currículo", "emprego", "entrevista"],
      },
      SAMPLE_MVP,
    );

    expect(match).toBeNull();
  });
});
