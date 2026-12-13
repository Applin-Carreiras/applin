import { describe, expect, it } from "vitest";
import { buildProfissaoSchema, buildProfissoesHubSchema } from "./profissoesSchema";
import { buildProfissaoFaqItems, type ProfissaoDetalhe } from "@/lib/editorial/profissoes";

const SAMPLE_DETALHE: ProfissaoDetalhe = {
  versao_schema: "1.0.0",
  cbo: "514320",
  cbo_formatado: "5143-20",
  slug: "faxineiro-514320",
  titulo: "Faxineiro",
  ativa: true,
  prioritaria_mvp: true,
  hierarquia: {
    grande_grupo: { codigo: "5", titulo: "Trabalhadores dos serviços" },
    subgrupo_principal: { codigo: "51", titulo: "Trabalhadores dos serviços" },
    subgrupo: { codigo: "514", titulo: "Conservação e manutenção" },
    familia: { codigo: "5143", titulo: "Trabalhadores nos serviços de manutenção de edificações" },
  },
  sinonimos: ["Auxiliar de limpeza", "Servente de limpeza"],
  ocupacoes_relacionadas: [
    { cbo: "514325", slug: "trabalhador-da-manutencao-de-edificacoes", titulo: "Trabalhador da manutenção de edificações" },
  ],
  mercado_caged_12m: {
    disponivel: true,
    janela_inicio: "2025-05",
    janela_fim: "2026-04",
    meses_cobertos: 12,
    geral: {
      admissoes: 1373255,
      desligamentos: 1232995,
      saldo: 140260,
      salario_admissao_medio: 1703.15,
      salario_admissao_mediano: 1717.2,
      salario_admissao_p25: 1601.55,
      salario_admissao_p75: 1804.0,
      amostra_salarial: 1370279,
    },
    recorte_45_mais: {
      admissoes: 471700,
      desligamentos: 439396,
      saldo: 32304,
      participacao_admissoes_pct: 34.35,
      salario_admissao_medio: 1710.3,
      salario_admissao_mediano: 1717.2,
      salario_admissao_p25: 1610.0,
      salario_admissao_p75: 1821.89,
      amostra_salarial: 470715,
    },
    por_uf: [
      {
        uf: "SP",
        codigo_ibge: "35",
        nome_uf: "São Paulo",
        admissoes: 511457,
        desligamentos: 474088,
        saldo: 37369,
        admissoes_45_mais: 189323,
        saldo_45_mais: 8897,
        salario_admissao_medio: 1788.37,
        salario_admissao_mediano: 1717.23,
      },
    ],
  },
  estoque_rais: null,
  qualificacao_qbq: {
    disponivel: false,
    nivel_qualificacao: null,
    escolaridade_referencia: null,
    descricao_sumaria: null,
    conhecimentos: [],
    habilidades: [],
    atitudes: [],
    atividades_cbo: ["Limpar ambientes internos e externos", "Controlar estoque de materiais"],
  },
  controle_temporal: {
    periodo_referencia: "2026-04",
    granularidade: "mensal_acumulado_12m",
    coletado_em: "2026-12-12T23:52:21-03:00",
    valido_para_noticia_ate: "2026-04-28",
    status_frescor: "evergreen_digital_pr",
  },
  rastreabilidade: {
    fonte_primaria: "MTE",
    metodologia_curta: "CBO 2002 + Novo CAGED 12m",
    citacao_pronta: "Fonte: MTE / Base dos Dados.",
    fontes_links: [{ nome: "CBO", url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo" }],
  },
};

describe("profissoes structured data schemas", () => {
  it("builds CollectionPage schema for /profissoes hub", () => {
    const data = buildProfissoesHubSchema(null);
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    const collection = graph.find((n) => n["@type"] === "CollectionPage");
    expect(collection).toBeDefined();
    expect(collection?.url).toBe("https://applin.com.br/profissoes");
  });

  it("builds Occupation + BreadcrumbList + FAQPage without Article or commercial offers", () => {
    const faqItems = buildProfissaoFaqItems(SAMPLE_DETALHE);
    expect(faqItems).toHaveLength(4);

    const data = buildProfissaoSchema(SAMPLE_DETALHE, faqItems);
    const graph = data["@graph"] as Array<Record<string, unknown>>;

    const occ = graph.find((n) => n["@type"] === "Occupation");
    expect(occ).toBeDefined();
    expect(occ?.name).toBe("Faxineiro");
    expect(occ?.occupationalCategory).toBe("5143-20");

    const salary = occ?.estimatedSalary as Record<string, unknown>;
    expect(salary?.["@type"]).toBe("MonetaryAmountDistribution");
    expect(salary?.currency).toBe("BRL");
    expect(salary?.median).toBe(1717.2);

    // Guardrails estritos anti-canibalização, Schema.org válido e zero comercial
    expect(graph.find((n) => n["@type"] === "Article" || n["@type"] === "BlogPosting")).toBeUndefined();
    expect(occ?.offers).toBeUndefined();
    expect(occ?.about).toBeUndefined();

    const webPage = graph.find((n) => n["@type"] === "WebPage");
    expect(webPage).toBeDefined();
    expect(Array.isArray(webPage?.about)).toBe(true);
    expect(graph.find((n) => n["@type"] === "BreadcrumbList")).toBeDefined();
    expect(graph.find((n) => n["@type"] === "FAQPage")).toBeDefined();
  });

  it("uses natural Portuguese capitalization in WebPage/BreadcrumbList and omits empty estimatedSalary", () => {
    const detalheSemMediana: ProfissaoDetalhe = {
      ...SAMPLE_DETALHE,
      titulo: "Porteiro De Edifícios",
      mercado_caged_12m: {
        ...SAMPLE_DETALHE.mercado_caged_12m,
        geral: {
          ...SAMPLE_DETALHE.mercado_caged_12m.geral!,
          salario_admissao_mediano: null,
          salario_admissao_p25: null,
          salario_admissao_p75: null,
          salario_admissao_medio: 1950,
        },
      },
    };

    const data = buildProfissaoSchema(detalheSemMediana, []);
    const graph = data["@graph"] as Array<Record<string, unknown>>;
    const occ = graph.find((n) => n["@type"] === "Occupation");
    const webPage = graph.find((n) => n["@type"] === "WebPage");
    const breadcrumb = graph.find((n) => n["@type"] === "BreadcrumbList") as {
      itemListElement: Array<{ position: number; name: string }>;
    };

    expect(webPage?.name).toContain("Porteiro de edifícios");
    expect(webPage?.name).not.toContain("Porteiro De Edifícios");
    expect(breadcrumb.itemListElement[2]?.name).toContain("Porteiro de edifícios");
    expect(occ?.estimatedSalary).toBeUndefined();
  });
});
