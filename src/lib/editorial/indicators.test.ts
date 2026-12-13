import { describe, expect, it, vi, afterEach } from "vitest";
import {
  CAGED_UF_CDN_URL,
  FALLBACK_INDICATORS,
  fetchCaged45MaisUf,
  fetchWorkerIndicators,
  formatYearMonthPtBr,
  resolveRegionFromIbgeCode,
} from "./indicators";

describe("fetchWorkerIndicators", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prefers pre-synced Cloudflare CDN JSON without calling BCB API", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("cdn.applin.com.br/editorial/indicators.json")) {
        return Promise.resolve(
          new Response(JSON.stringify({ updatedAt: "2026-11-27T00:00:00Z", indicators: FALLBACK_INDICATORS }), { status: 200 })
        );
      }
      return Promise.reject(new Error("Should not call BCB when CDN succeeds"));
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchWorkerIndicators();
    expect(result).toEqual(FALLBACK_INDICATORS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to live BCB SGS series when CDN is unavailable and computes period delta", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("cdn.applin.com.br")) {
        return Promise.resolve(new Response("Not found", { status: 404 }));
      }
      if (url.includes("24369")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/08/2026", valor: "5.4" }, { data: "01/09/2026", valor: "5.2" }]), { status: 200 })
        );
      }
      if (url.includes("1619")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/12/2025", valor: "1412.0" }, { data: "01/01/2026", valor: "1518.0" }]), { status: 200 })
        );
      }
      if (url.includes("13522")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/08/2026", valor: "4.65" }, { data: "01/09/2026", valor: "4.80" }]), { status: 200 })
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify([{ data: "01/08/2026", valor: "14.25" }, { data: "01/09/2026", valor: "14.25" }]), { status: 200 })
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchWorkerIndicators();
    expect(result).toHaveLength(5);

    const desemprego = result.find((i) => i.id === "desemprego");
    expect(desemprego?.value).toBe("5,2%");
    expect(desemprego?.delta).toBe("-0,2 p.p.");
    expect(desemprego?.trend).toBe("down");

    const salario = result.find((i) => i.id === "salario-minimo");
    expect(salario?.value).toBe("R$ 1.518");
    expect(salario?.trend).toBe("up");

    const selic = result.find((i) => i.id === "selic");
    expect(selic?.value).toBe("14,25%");
    expect(selic?.trend).toBe("neutral");
  });

  it("falls back safely when both CDN and BCB API fail or time out", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network timeout")));

    const result = await fetchWorkerIndicators();
    expect(result).toEqual(FALLBACK_INDICATORS);
  });
});

const SAMPLE_CAGED_UF_PAYLOAD = {
  versao_schema: "1.0.0",
  estudo_id: "caged_45_mais_uf",
  titulo_tecnico: "Contratações Formais de Profissionais 45+ por Estado (Novo CAGED)",
  controle_temporal: {
    periodo_referencia: "2026-04",
    coletado_em: "2026-12-10T08:42:00+00:00",
  },
  rastreabilidade: {
    fonte_primaria: "Ministério do Trabalho e Emprego (Novo CAGED)",
    intermediario: "Base dos Dados + IBGE População",
    metodologia_curta:
      "Admissões formais com idade >= 45 anos por UF, normalizadas por 10 mil habitantes (IBGE).",
    citacao_pronta: "Fonte: Novo CAGED / MTE (referência 2026-04), via Base dos Dados e IBGE.",
    fontes_links: [
      {
        nome: "Base dos Dados — Novo CAGED",
        url: "https://basedosdados.org/dataset/562b56a3-0b01-4735-a049-eeac5681f056",
      },
      {
        nome: "IBGE — Estimativas de População",
        url: "https://www.ibge.gov.br/estatisticas/sociais/populacao/9103-estimativas-de-populacao.html",
      },
    ],
  },
  resumo_nacional: {
    valor_atual: 382747.0,
    valor_periodo_anterior: 420879.0,
    variacao_mensal_pct: -9.1,
    unidade: "vagas",
  },
  gatilhos_noticia_rapida: [
    {
      angulo_factual:
        "São Paulo (SP) liderou proporcionalmente as contratações 45+ em 2026-04 com 28.3 admissões por 10 mil habitantes.",
    },
  ],
  ranking_local: [
    {
      posicao: 2,
      codigo_ibge: "42",
      nome: "Santa Catarina",
      uf: "sc",
      valor: 22767.0,
      valor_per_capita: 27.39,
      variacao_anterior_pct: null,
    },
    {
      posicao: 1,
      codigo_ibge: "35",
      nome: "São Paulo",
      uf: "SP",
      valor: 130589.0,
      valor_per_capita: 28.28,
      variacao_anterior_pct: null,
    },
    {
      posicao: 27,
      codigo_ibge: "21",
      nome: "Maranhão",
      uf: "MA",
      valor: 3009.0,
      valor_per_capita: 4.28,
      variacao_anterior_pct: null,
    },
  ],
  serie_historica_recente: [
    { periodo_referencia: "2026-03", valor: 420879.0 },
    { periodo_referencia: "2026-04", valor: 382747.0 },
  ],
};

describe("fetchCaged45MaisUf", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("parses Gold CDN JSON, sorts ranking by position, and resolves IBGE macro-regions", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url === CAGED_UF_CDN_URL) {
        return Promise.resolve(new Response(JSON.stringify(SAMPLE_CAGED_UF_PAYLOAD), { status: 200 }));
      }
      return Promise.reject(new Error(`Unexpected URL: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    const dataset = await fetchCaged45MaisUf();
    expect(dataset).not.toBeNull();
    expect(dataset?.referencePeriod).toBe("2026-04");
    expect(dataset?.referenceLabel).toBe("04/2026");
    expect(dataset?.nationalSummary.currentAdmissions).toBe(382747);
    expect(dataset?.nationalSummary.monthlyDeltaPct).toBe(-9.1);
    expect(dataset?.ranking.map((item) => item.uf)).toEqual(["SP", "SC", "MA"]);
    expect(dataset?.ranking[0].region).toBe("Sudeste");
    expect(dataset?.ranking[1].region).toBe("Sul");
    expect(dataset?.ranking[2].region).toBe("Nordeste");
    expect(dataset?.sourceLinks).toHaveLength(2);
    expect(dataset?.recentHistory.map((p) => p.label)).toEqual(["03/2026", "04/2026"]);
  });

  it("returns null on HTTP error, network failure, or empty ranking_local", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("Not found", { status: 404 })));
    expect(await fetchCaged45MaisUf()).toBeNull();

    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Timeout")));
    expect(await fetchCaged45MaisUf()).toBeNull();

    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response(JSON.stringify({ ranking_local: [] }), { status: 200 }))
    );
    expect(await fetchCaged45MaisUf()).toBeNull();
  });

  it("maps IBGE first digit to all 5 macro-regions and formats YYYY-MM labels", () => {
    expect(resolveRegionFromIbgeCode("13")).toBe("Norte");
    expect(resolveRegionFromIbgeCode("29")).toBe("Nordeste");
    expect(resolveRegionFromIbgeCode("35")).toBe("Sudeste");
    expect(resolveRegionFromIbgeCode("41")).toBe("Sul");
    expect(resolveRegionFromIbgeCode("53")).toBe("Centro-Oeste");
    expect(formatYearMonthPtBr("2026-04")).toBe("04/2026");
    expect(formatYearMonthPtBr("2026-Q3")).toBe("2026-Q3");
  });
});
