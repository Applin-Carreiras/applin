import { describe, expect, it } from "vitest";
import {
  compareProfissoes,
  extractCboDigits,
  formatCurrencyBrl,
  formatIntegerPtBr,
  getProfissaoHref,
  normalizeCboSearchText,
  searchCboOccupations,
  type ProfissaoDetalhe,
  type ProfissaoIndexItem,
  type ProfissaoSinonimoItem,
} from "./profissoes";

const SAMPLE_INDEX: readonly ProfissaoIndexItem[] = [
  {
    cbo: "514320",
    cbo_formatado: "5143-20",
    slug: "faxineiro-514320",
    titulo: "Faxineiro",
    familia_codigo: "5143",
    familia_titulo: "Trabalhadores nos serviços de manutenção de edificações",
    grande_grupo_codigo: "5",
    grande_grupo_titulo: "Trabalhadores dos serviços",
    ativa: true,
    prioritaria_mvp: true,
    tem_caged: true,
    tem_qbq: false,
    admissoes_12m: 1373255,
    saldo_12m: 140260,
    admissoes_45_mais_12m: 471700,
    saldo_45_mais_12m: 32304,
    salario_admissao_medio: 1703.15,
    salario_admissao_mediano: 1717.2,
  },
  {
    cbo: "782510",
    cbo_formatado: "7825-10",
    slug: "motorista-de-caminhao-rotas-regionais-e-internacionais",
    titulo: "Motorista De Caminhão (Rotas Regionais E Internacionais)",
    familia_codigo: "7825",
    familia_titulo: "Motoristas de veículos de cargas em geral",
    grande_grupo_codigo: "7",
    grande_grupo_titulo: "Trabalhadores da produção",
    ativa: true,
    prioritaria_mvp: true,
    tem_caged: true,
    tem_qbq: false,
    admissoes_12m: 520000,
    saldo_12m: 41000,
    admissoes_45_mais_12m: 210164,
    saldo_45_mais_12m: 18500,
    salario_admissao_medio: 2793.67,
    salario_admissao_mediano: 2679.41,
  },
  {
    cbo: "514399",
    cbo_formatado: "5143-99",
    slug: "faxineiro-514399",
    titulo: "Faxineiro",
    familia_codigo: "5143",
    familia_titulo: "Trabalhadores nos serviços de manutenção de edificações",
    grande_grupo_codigo: "5",
    grande_grupo_titulo: "Trabalhadores dos serviços",
    ativa: false,
    prioritaria_mvp: false,
    tem_caged: false,
    tem_qbq: false,
    admissoes_12m: null,
    saldo_12m: null,
    admissoes_45_mais_12m: null,
    saldo_45_mais_12m: null,
    salario_admissao_medio: null,
    salario_admissao_mediano: null,
  },
];

const SAMPLE_SINONIMOS: readonly ProfissaoSinonimoItem[] = [
  {
    sinonimo: "Auxiliar de limpeza",
    sinonimo_norm: "auxiliar de limpeza",
    cbo: "514320",
    titulo_oficial: "Faxineiro",
    slug: "faxineiro-514320",
  },
  {
    sinonimo: "Caminhoneiro",
    sinonimo_norm: "caminhoneiro",
    cbo: "782510",
    titulo_oficial: "Motorista De Caminhão (Rotas Regionais E Internacionais)",
    slug: "motorista-de-caminhao-rotas-regionais-e-internacionais",
  },
];

describe("profissoes CBO search engine", () => {
  it("normalizes accents and extracts CBO digits", () => {
    expect(normalizeCboSearchText("  Caminhão   Regional ")).toBe("caminhao regional");
    expect(extractCboDigits("5143-20")).toBe("514320");
  });

  it("finds exact CBO by formatted or unformatted code", () => {
    const res1 = searchCboOccupations("5143-20", SAMPLE_INDEX, SAMPLE_SINONIMOS);
    expect(res1).toHaveLength(1);
    expect(res1[0].item.cbo).toBe("514320");
    expect(res1[0].matchedBy).toBe("codigo");

    const res2 = searchCboOccupations("514320", SAMPLE_INDEX, SAMPLE_SINONIMOS);
    expect(res2[0].item.cbo).toBe("514320");
  });

  it("finds occupation by official synonym and returns matchedSinonimo", () => {
    const res = searchCboOccupations("auxiliar de limpeza", SAMPLE_INDEX, SAMPLE_SINONIMOS);
    expect(res).toHaveLength(1);
    expect(res[0].item.cbo).toBe("514320");
    expect(res[0].matchedBy).toBe("sinonimo");
    expect(res[0].matchedSinonimo).toBe("Auxiliar de limpeza");
  });

  it("ignores accents when searching by title", () => {
    const res = searchCboOccupations("caminhao", SAMPLE_INDEX, SAMPLE_SINONIMOS);
    expect(res[0].item.cbo).toBe("782510");
  });

  it("filters inactive CBO codes by default and includes them when requested", () => {
    const activeOnly = searchCboOccupations("faxineiro", SAMPLE_INDEX, SAMPLE_SINONIMOS, {
      apenasAtivas: true,
    });
    expect(activeOnly.map((r) => r.item.cbo)).toEqual(["514320"]);

    const withInactive = searchCboOccupations("faxineiro", SAMPLE_INDEX, SAMPLE_SINONIMOS, {
      apenasAtivas: false,
    });
    expect(withInactive.map((r) => r.item.cbo)).toEqual(["514320", "514399"]);
  });

  it("returns /profissoes/[slug] only for MVP priority occupations", () => {
    expect(getProfissaoHref("faxineiro-514320", true)).toBe("/profissoes/faxineiro-514320");
    expect(getProfissaoHref("faxineiro-514320", false)).toBeNull();
    expect(getProfissaoHref("faxineiro-514320")).toBeNull();
  });

  it("formats currency and integers safely", () => {
    expect(formatCurrencyBrl(1717.2)).toContain("1.717");
    expect(formatCurrencyBrl(null)).toBe("—");
    expect(formatIntegerPtBr(471700)).toBe("471.700");
    expect(formatIntegerPtBr(undefined)).toBe("—");
  });

  it("compares two occupations accurately for salary and 45+ balance", () => {
    const base = {
      versao_schema: "1.0.0",
      ativa: true,
      prioritaria_mvp: true,
      hierarquia: {
        grande_grupo: { codigo: "5", titulo: "Serviços" },
        subgrupo_principal: { codigo: "51", titulo: "Serviços" },
        subgrupo: { codigo: "514", titulo: "Conservação" },
        familia: { codigo: "5143", titulo: "Manutenção" },
      },
      sinonimos: [],
      ocupacoes_relacionadas: [],
      estoque_rais: null,
      qualificacao_qbq: {
        disponivel: false,
        nivel_qualificacao: null,
        escolaridade_referencia: null,
        descricao_sumaria: null,
        conhecimentos: [],
        habilidades: [],
        atitudes: [],
        atividades_cbo: [],
      },
      controle_temporal: {
        periodo_referencia: "2026-04",
        granularidade: "mensal_acumulado_12m",
        coletado_em: "2026-12-12T23:52:21-03:00",
        valido_para_noticia_ate: "2026-04-28",
        status_frescor: "evergreen_digital_pr" as const,
      },
      rastreabilidade: {
        fonte_primaria: "MTE",
        metodologia_curta: "CBO",
        citacao_pronta: "MTE",
        fontes_links: [],
      },
    };

    const a: ProfissaoDetalhe = {
      ...base,
      cbo: "514320",
      cbo_formatado: "5143-20",
      slug: "faxineiro-514320",
      titulo: "Faxineiro",
      mercado_caged_12m: {
        disponivel: true,
        janela_inicio: "2025-05",
        janela_fim: "2026-04",
        meses_cobertos: 12,
        geral: {
          admissoes: 1000,
          desligamentos: 900,
          saldo: 100,
          salario_admissao_medio: 1700,
          salario_admissao_mediano: 1600,
          salario_admissao_p25: 1500,
          salario_admissao_p75: 1800,
          amostra_salarial: 990,
        },
        recorte_45_mais: {
          admissoes: 400,
          desligamentos: 350,
          saldo: 50,
          participacao_admissoes_pct: 40,
          salario_admissao_medio: 1700,
          salario_admissao_mediano: 1600,
          salario_admissao_p25: 1500,
          salario_admissao_p75: 1800,
          amostra_salarial: 390,
        },
        por_uf: [],
      },
    };

    const b: ProfissaoDetalhe = {
      ...base,
      cbo: "715210",
      cbo_formatado: "7152-10",
      slug: "pedreiro",
      titulo: "Pedreiro",
      mercado_caged_12m: {
        disponivel: true,
        janela_inicio: "2025-05",
        janela_fim: "2026-04",
        meses_cobertos: 12,
        geral: {
          admissoes: 800,
          desligamentos: 750,
          saldo: 50,
          salario_admissao_medio: 2500,
          salario_admissao_mediano: 2400,
          salario_admissao_p25: 2100,
          salario_admissao_p75: 2700,
          amostra_salarial: 790,
        },
        recorte_45_mais: {
          admissoes: 200,
          desligamentos: 180,
          saldo: 20,
          participacao_admissoes_pct: 25,
          salario_admissao_medio: 2500,
          salario_admissao_mediano: 2400,
          salario_admissao_p25: 2100,
          salario_admissao_p75: 2700,
          amostra_salarial: 195,
        },
        por_uf: [],
      },
    };

    const cmp = compareProfissoes(a, b);
    expect(cmp.maiorSalario).toBe("b");
    expect(cmp.diferencaSalarioMedianoReais).toBe(-800);
    expect(cmp.diferencaSalarioMedianoPct).toBe(50);
    expect(cmp.maiorSaldo45Mais).toBe("a");
    expect(cmp.maiorParticipacao45Mais).toBe("a");
  });
});
