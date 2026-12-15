import { describe, expect, it } from "vitest";
import {
  PROFISSOES_CURADORIA_30,
  getProfissaoCuradoria,
  resolveAtividadesProfissao,
  resolveFerramentasProfissao,
  resolveMediaProfissao,
} from "./profissoesCuradoria";
import { EDITORIAL_TOOLS } from "./tools";
import { buildPtBrCsvContent } from "@/components/editorial/CsvDownloadButton";
import type { ProfissaoDetalhe } from "./profissoes";

const ALL_30_MVP_CBOS = [
  "514320", "782510", "784205", "715210", "717020",
  "521110", "513505", "513205", "517410", "421125",
  "521140", "517330", "411010", "514225", "411005",
  "414140", "521125", "621005", "322205", "622020",
  "514325", "517420", "514120", "422105", "782310",
  "848510", "521135", "710205", "782410", "724315",
] as const;

function makeMockDetalhe(cbo: string, atividadesRaw: string[]): ProfissaoDetalhe {
  return {
    versao_schema: "1.0",
    cbo,
    cbo_formatado: `${cbo.slice(0, 4)}-${cbo.slice(4)}`,
    slug: "mock-slug",
    titulo: "Mock Cargo",
    ativa: true,
    prioritaria_mvp: true,
    hierarquia: {
      grande_grupo: { codigo: "5", titulo: "Serviços" },
      subgrupo_principal: { codigo: "52", titulo: "Comércio" },
      subgrupo: { codigo: "521", titulo: "Vendedores" },
      familia: { codigo: "5211", titulo: "Operadores do comércio" },
    },
    sinonimos: [],
    ocupacoes_relacionadas: [],
    mercado_caged_12m: {
      disponivel: false,
      janela_inicio: null,
      janela_fim: null,
      meses_cobertos: 12,
      geral: null,
      recorte_45_mais: null,
      por_uf: [],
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
      atividades_cbo: atividadesRaw,
    },
    controle_temporal: {
      periodo_referencia: "2026-04",
      granularidade: "12m",
      coletado_em: "2026-12-01T00:00:00Z",
      valido_para_noticia_ate: "2027-01-01",
      status_frescor: "evergreen_digital_pr",
    },
    rastreabilidade: {
      fonte_primaria: "MTE",
      metodologia_curta: "CAGED",
      citacao_pronta: "Fonte: MTE",
      fontes_links: [],
    },
  };
}

describe("profissoesCuradoria — cobertura e saneamento das 30 fichas MVP", () => {
  it("cobre exatamente todas as 30 ocupações MVP com atividades limpas e mídia WebP na CDN", () => {
    expect(Object.keys(PROFISSOES_CURADORIA_30)).toHaveLength(30);

    const activeToolSlugs = new Set(
      EDITORIAL_TOOLS.filter((t) => t.status === "active").map((t) => t.slug),
    );

    for (const cbo of ALL_30_MVP_CBOS) {
      const entry = getProfissaoCuradoria(cbo);
      expect(entry, `Falta curadoria para CBO ${cbo}`).not.toBeNull();
      expect(activeToolSlugs.has(entry!.ferramentaPrincipalSlug), `Ferramenta inválida para CBO ${cbo}`).toBe(true);
      expect(entry!.atividadesCuradas.length).toBeGreaterThanOrEqual(6);
      expect(entry!.media.coverHorizontal).toMatch(/^https:\/\/cdn\.applin\.com\.br\/.+\.webp$/);
      expect((entry!.media.coverAlt ?? "").trim().length).toBeGreaterThan(15);
      expect(entry!.media.photographer?.trim().length).toBeGreaterThan(0);
    }
  });

  it("prioriza a ferramenta principal da Matriz v2.0 em resolveFerramentasProfissao sem duplicatas", () => {
    const pedreiro = makeMockDetalhe("715210", []);
    const vigilante = makeMockDetalhe("517330", []);
    const logistica = makeMockDetalhe("414140", []);

    expect(resolveFerramentasProfissao(pedreiro).map((t) => t.slug)[0]).toBe("gerador-mensagem-whatsapp");
    expect(resolveFerramentasProfissao(vigilante).map((t) => t.slug)[0]).toBe("calculadora-salario-liquido-clt");
    expect(resolveFerramentasProfissao(logistica).map((t) => t.slug)[0]).toBe("comparador-profissoes");
    expect(new Set(resolveFerramentasProfissao(pedreiro).map((t) => t.slug)).size).toBe(3);
  });

  it("elimina vazamentos de família CBO (enfermagem em repositor, explosivos em logística, aparar unhas em alimentação)", () => {
    const repositor = makeMockDetalhe("521125", ["Aplicar noções básicas de enfermagem"]);
    const logistica = makeMockDetalhe("414140", ["Armazenar explosivos em paiol"]);
    const alimentacao = makeMockDetalhe("513505", ["Aparar unhas"]);

    expect(resolveAtividadesProfissao(repositor).join(" ").toLowerCase()).not.toContain("enfermagem");
    expect(resolveAtividadesProfissao(logistica).join(" ").toLowerCase()).not.toContain("explosivos");
    expect(resolveAtividadesProfissao(alimentacao).join(" ").toLowerCase()).not.toContain("aparar unhas");
    expect(resolveMediaProfissao(repositor)?.coverHorizontal).toContain("cdn.applin.com.br");
  });

  it("aplica filtro defensivo global para ocupações futuras fora do mapa das 30", () => {
    const futura = makeMockDetalhe("999999", [
      "Organizar prateleiras",
      "Aplicar noções básicas de enfermagem",
      "Armazenar explosivos em paiol",
    ]);
    expect(resolveAtividadesProfissao(futura)).toEqual(["Organizar prateleiras"]);
  });

  it("gera CSV em formato PT-BR com BOM UTF-8 e separador ponto-e-vírgula", () => {
    const csv = buildPtBrCsvContent(
      ["UF", "Estado", "Salário"],
      [["PE", "Pernambuco", 1740]],
    );
    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("UF;Estado;Salário\r\n");
    expect(csv).toContain("PE;Pernambuco;1740\r\n");
  });
});
