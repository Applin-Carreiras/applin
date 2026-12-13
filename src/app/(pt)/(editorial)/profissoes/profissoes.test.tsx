import { afterEach, describe, expect, it, vi } from "vitest";
import ProfissoesHubPage, { metadata as hubMetadata } from "./page";
import ProfissaoDetailPage, {
  generateMetadata,
  generateStaticParams,
} from "./[slug]/page";
import type { ProfissaoDetalhe, ProfissoesManifest } from "@/lib/editorial/profissoes";

const MOCK_MANIFEST: ProfissoesManifest = {
  versao_schema: "1.0.0",
  gerado_em: "2026-12-12T23:52:21-03:00",
  controle_temporal: {
    periodo_referencia_caged: "2026-04",
    janela_caged_inicio: "2025-05",
    janela_caged_fim: "2026-04",
    janela_meses: 12,
    coletado_em: "2026-12-12T23:52:21-03:00",
    valido_para_noticia_ate: "2026-04-28",
    status_frescor: "evergreen_digital_pr",
  },
  totais: {
    ocupacoes_total: 2846,
    ocupacoes_ativas: 2725,
    familias: 627,
    sinonimos: 7716,
    ocupacoes_com_caged: 2665,
    ocupacoes_com_qbq: 0,
  },
  ocupacoes_destaque: [
    {
      cbo: "514320",
      cbo_formatado: "5143-20",
      slug: "faxineiro-514320",
      titulo: "Faxineiro",
      admissoes_45_mais_12m: 471700,
      salario_admissao_mediano: 1717.2,
    },
  ],
  rastreabilidade: {
    fonte_primaria: "MTE",
    metodologia_curta: "CBO + Novo CAGED 12m",
    citacao_pronta: "Fonte: MTE / Base dos Dados.",
    fontes_links: [{ nome: "CBO", url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo" }],
  },
};

const MOCK_DETALHE: ProfissaoDetalhe = {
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
    familia: { codigo: "5143", titulo: "Manutenção de edificações" },
  },
  sinonimos: ["Auxiliar de limpeza"],
  ocupacoes_relacionadas: [],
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
    atividades_cbo: ["Limpar ambientes internos"],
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
    citacao_pronta: "Fonte: MTE.",
    fontes_links: [{ nome: "CBO", url: "https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/cbo" }],
  },
};

function mockCdnFetch() {
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input) => {
    const url = String(input);
    if (url.endsWith("/manifest.json")) {
      return new Response(JSON.stringify(MOCK_MANIFEST), { status: 200 });
    }
    if (url.endsWith("/ocupacoes/514320.json")) {
      return new Response(JSON.stringify(MOCK_DETALHE), { status: 200 });
    }
    return new Response("Not Found", { status: 404 });
  });
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("Profissoes vertical (/profissoes and /profissoes/[slug])", () => {
  it("exposes canonical metadata for /profissoes hub", () => {
    expect(hubMetadata.alternates?.canonical).toBe("https://applin.com.br/profissoes");
  });

  it("renders /profissoes hub successfully", async () => {
    mockCdnFetch();
    const el = await ProfissoesHubPage();
    expect(el).toBeDefined();
  });

  it("pre-renders only MVP highlight slugs in generateStaticParams", async () => {
    mockCdnFetch();
    const params = await generateStaticParams();
    expect(params).toEqual([{ slug: "faxineiro-514320" }]);
  });

  it("builds canonical metadata for an MVP slug and fallback for non-MVP slugs", async () => {
    mockCdnFetch();
    const okMeta = await generateMetadata({
      params: Promise.resolve({ slug: "faxineiro-514320" }),
    });
    expect(okMeta.title).toContain("Faxineiro");
    expect(okMeta.title).toContain("5143-20");
    expect(okMeta.alternates?.canonical).toBe("https://applin.com.br/profissoes/faxineiro-514320");

    const missingMeta = await generateMetadata({
      params: Promise.resolve({ slug: "cargo-fora-do-mvp" }),
    });
    expect(missingMeta.title).toBe("Profissão não encontrada | Applin");
  });

  it("renders detail page for an MVP occupation", async () => {
    mockCdnFetch();
    const el = await ProfissaoDetailPage({
      params: Promise.resolve({ slug: "faxineiro-514320" }),
    });
    expect(el).toBeDefined();
  });
});
