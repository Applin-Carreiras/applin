import { describe, expect, it } from "vitest";
import {
  buildAtividadeSeoDetail,
  buildProfissaoEditorialSections,
  buildProfissaoMetaDescription,
  buildProfissaoSeoTitle,
  formatPortugueseJobTitle,
  resolveRelatedGuidesForProfissao,
  resolveWikidataEntitiesForProfissao,
} from "./profissoesContent";
import type { ProfissaoDetalhe } from "./profissoes";
import type { BlogPost } from "@/lib/seo/blog";

const SAMPLE_DETALHE: ProfissaoDetalhe = {
  versao_schema: "1.0.0",
  cbo: "421125",
  cbo_formatado: "4211-25",
  slug: "operador-de-caixa",
  titulo: "Operador De Caixa",
  ativa: true,
  prioritaria_mvp: true,
  hierarquia: {
    grande_grupo: { codigo: "4", titulo: "Trabalhadores de serviços administrativos" },
    subgrupo_principal: { codigo: "42", titulo: "Trabalhadores de atendimento ao público" },
    subgrupo: { codigo: "421", titulo: "Caixas, bilheteiros e afins" },
    familia: { codigo: "4211", titulo: "Caixas e bilheteiros (exceto caixa de banco)" },
  },
  sinonimos: ["Caixa De Supermercado", "Fiscal De Caixa"],
  ocupacoes_relacionadas: [],
  mercado_caged_12m: {
    disponivel: true,
    janela_inicio: "2025-05",
    janela_fim: "2026-04",
    meses_cobertos: 12,
    geral: {
      admissoes: 310000,
      desligamentos: 290000,
      saldo: 20000,
      salario_admissao_medio: 1780,
      salario_admissao_mediano: 1720,
      salario_admissao_p25: 1580,
      salario_admissao_p75: 1920,
      amostra_salarial: 305000,
    },
    recorte_45_mais: {
      admissoes: 62000,
      desligamentos: 58000,
      saldo: 4000,
      participacao_admissoes_pct: 20.0,
      salario_admissao_medio: 1795,
      salario_admissao_mediano: 1740,
      salario_admissao_p25: 1600,
      salario_admissao_p75: 1940,
      amostra_salarial: 61000,
    },
    por_uf: [
      {
        uf: "SP",
        codigo_ibge: "35",
        nome_uf: "São Paulo",
        admissoes: 98000,
        desligamentos: 90000,
        saldo: 8000,
        admissoes_45_mais: 21000,
        saldo_45_mais: 1500,
        salario_admissao_medio: 1890,
        salario_admissao_mediano: 1820,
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
    atividades_cbo: ["Registrar mercadorias no ponto de venda", "Realizar fechamento de caixa"],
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
    metodologia_curta: "CBO + CAGED",
    citacao_pronta: "MTE",
    fontes_links: [],
  },
};

describe("profissoesContent SEO/GEO helpers", () => {
  it("normalizes Portuguese job titles while preserving acronyms", () => {
    expect(formatPortugueseJobTitle("Motorista De Caminhão (Rotas Regionais E Internacionais)")).toBe(
      "Motorista de caminhão (rotas regionais e internacionais)",
    );
    expect(formatPortugueseJobTitle("Operador De Caixa")).toBe("Operador de caixa");
    expect(formatPortugueseJobTitle("Analista De RH E TI CLT")).toBe("Analista de RH e TI CLT");
  });

  it("builds 4 rich factual editorial sections with CAGED and CBO figures", () => {
    const sections = buildProfissaoEditorialSections(SAMPLE_DETALHE);
    expect(sections).toHaveLength(4);
    expect(sections.map((s) => s.id)).toEqual([
      "o-que-faz",
      "quanto-ganha",
      "mercado-45-mais",
      "curriculo-ats",
    ]);
    const fullText = sections.flatMap((s) => [s.heading, ...s.paragraphs]).join(" ");
    expect(fullText).toContain("4211-25");
    expect(fullText).toContain("1.720");
    expect(fullText).toContain("São Paulo");
    expect(fullText).toContain("Gupy");
  });

  it("resolves Wikidata entities matching the occupation plus MTE base", () => {
    const entities = resolveWikidataEntitiesForProfissao(SAMPLE_DETALHE);
    expect(entities.some((e) => e.qid === "Q15975416")).toBe(true); // Operador de caixa
    expect(entities.some((e) => e.qid === "Q10330366")).toBe(true); // MTE
  });

  it("resolves up to 3 related guides prioritizing matching occupation keywords", () => {
    const posts = [
      {
        slug: "curriculo-operador-de-caixa",
        title: "Currículo para Operador de Caixa: Modelos Prontos",
        status: "published",
        type: "guide",
        tags: ["operador-de-caixa", "curriculo"],
      },
      {
        slug: "curriculo-para-servicos-gerais",
        title: "Currículo para Serviços Gerais",
        status: "published",
        type: "guide",
        tags: ["curriculo"],
      },
      {
        slug: "estados-que-mais-contratam-45-mais",
        title: "Estados que mais contratam 45+",
        status: "published",
        type: "guide",
        tags: ["caged"],
      },
      {
        slug: "como-enviar-curriculo-pelo-whatsapp",
        title: "Como enviar currículo pelo WhatsApp",
        status: "published",
        type: "guide",
        tags: ["whatsapp"],
      },
    ] as unknown as BlogPost[];

    const guides = resolveRelatedGuidesForProfissao(SAMPLE_DETALHE, posts, 3);
    expect(guides).toHaveLength(3);
    expect(guides[0].slug).toBe("curriculo-operador-de-caixa");
  });

  it("prioritizes explicit bidirectional matrix guides for mapped occupations (LNK-01..14)", () => {
    const frentistaDetalhe = { ...SAMPLE_DETALHE, slug: "frentista", titulo: "Frentista", sinonimos: [] };
    const posts = [
      {
        slug: "como-passar-na-gupy-dicas-curriculo",
        title: "Como passar na Gupy",
        status: "published",
        type: "guide",
        tags: ["gupy"],
      },
      {
        slug: "curriculo-para-frentista",
        title: "Currículo para Frentista",
        status: "published",
        type: "guide",
        tags: ["frentista"],
      },
    ] as unknown as BlogPost[];

    const guides = resolveRelatedGuidesForProfissao(frentistaDetalhe, posts, 3);
    expect(guides[0].slug).toBe("curriculo-para-frentista");
  });

  it("keeps buildProfissaoSeoTitle within 60 chars even for long CBO titles", () => {
    const cases: Array<[string, string]> = [
      ["Faxineiro", "5143-20"],
      ["Motorista de caminhão (rotas regionais e internacionais)", "7825-10"],
      ["Trabalhador de serviços de limpeza e conservação de áreas públicas", "5142-25"],
      ["Trabalhador da manutenção de edificações", "5143-25"],
    ];

    for (const [titulo, cbo] of cases) {
      const seoTitle = buildProfissaoSeoTitle(titulo, cbo);
      expect(seoTitle.length).toBeLessThanOrEqual(60);
      expect(seoTitle).toContain(cbo);
    }
  });

  it("does not repeat the official job title inside the synonym parenthesis in section 4", () => {
    const sections = buildProfissaoEditorialSections(SAMPLE_DETALHE);
    const sec4 = sections.find((s) => s.id === "curriculo-ats");
    expect(sec4?.paragraphs[0]).not.toContain("como Operador de caixa");
  });

  it("builds expandable SEO explanation and resume example for each CBO activity", () => {
    const detail = buildAtividadeSeoDetail("Realizar fechamento de caixa", SAMPLE_DETALHE);
    expect(detail.resumoPratico).toContain("Operador de caixa");
    expect(detail.resumoPratico).toContain("4211-25");
    expect(detail.exemploCurriculo).toContain("realizar fechamento de caixa");
  });

  it("uses curated pilot SEO titles without trailing prepositions and keeps meta descriptions within 152 chars", () => {
    expect(
      buildProfissaoSeoTitle(
        "Trabalhador de serviços de limpeza e conservação de áreas públicas",
        "5142-25",
        60,
        "trabalhador-de-servicos-de-limpeza-e-conservacao-de-areas-publicas",
      ),
    ).toBe("CBO 5142-25: Limpeza e Conservação de Áreas Públicas");

    expect(
      buildProfissaoSeoTitle(
        "Motorista de furgão ou veículo similar",
        "7823-10",
        60,
        "motorista-de-furgao-ou-veiculo-similar",
      ),
    ).toBe("CBO 7823-10: Motorista de Furgão, Salário e Funções");

    expect(
      buildProfissaoSeoTitle(
        "Vendedor de comércio varejista",
        "5211-10",
        60,
        "vendedor-de-comercio-varejista",
      ),
    ).toBe("CBO 5211-10: Vendedor de Comércio Varejista e Salário");

    const fallback = buildProfissaoSeoTitle(
      "Trabalhador de serviços de limpeza e conservação de áreas públicas",
      "5142-25",
    );
    expect(fallback).not.toMatch(/\s(de|da|do|e)\s+\(CBO/i);

    const metaLong = buildProfissaoMetaDescription(
      "Trabalhador de serviços de limpeza e conservação de áreas públicas",
      "5142-25",
      "R$ 1.693",
      12,
    );
    expect(metaLong.length).toBeLessThanOrEqual(152);
    expect(metaLong).toContain("5142-25");
    expect(metaLong).toContain("45+");
  });
});
