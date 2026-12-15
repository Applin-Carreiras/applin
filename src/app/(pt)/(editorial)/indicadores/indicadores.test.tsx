import { describe, expect, it, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import IndicatorsHubPage, { metadata } from "./page";
import IndicatorDetailPage, {
  generateMetadata as generateDetailMetadata,
  generateStaticParams,
} from "./[slug]/page";
import { FALLBACK_INDICATORS } from "@/lib/editorial/indicators";

describe("IndicatorsHubPage (/indicadores) & Detail Pages (/indicadores/[slug])", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("exposes canonical SEO metadata for /indicadores", () => {
    expect(metadata.title).toContain("Indicadores do Trabalho e Economia");
    expect(metadata.alternates?.canonical).toBe("https://applin.com.br/indicadores");
    expect(metadata.openGraph?.url).toBe("https://applin.com.br/indicadores");
  });

  it("renders InfoMoney-style dashboard with SVG chart, dense tables, and Schema.org JSON-LD", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline test fallback")));

    const jsx = await IndicatorsHubPage();
    const html = renderToStaticMarkup(jsx);

    expect(html).toContain("<h1");
    expect(html).toContain("Indicadores do Trabalho e Economia");
    expect(html).toContain("<svg");
    expect(html).toContain('href="/indicadores/desemprego"');
    expect(html).toContain('href="/indicadores/salario-minimo"');
    expect(html).toContain('"@type":"CollectionPage"');
    expect(html).toContain('"@type":"Dataset"');
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  it("generates static params and renders individual indicator page with historical table and official source", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline test fallback")));

    const params = generateStaticParams();
    expect(params.map((p) => p.slug)).toContain("desemprego");
    expect(params.map((p) => p.slug)).toContain("selic");

    const jsx = await IndicatorDetailPage({ params: Promise.resolve({ slug: "desemprego" }) });
    const html = renderToStaticMarkup(jsx);

    expect(html).toContain("Desemprego (PNAD)");
    expect(html).toContain("<svg");
    expect(html).toContain("<table");
    expect(html).toContain("<details");
    expect(html).toContain('"@type":"FAQPage"');
    expect(html).toContain("https://www.wikidata.org/wiki/Q650462");
    expect(html).toContain("ibge.gov.br");
  });

  it("renders /indicadores/caged with UF 45+ ranking table, E-E-A-T sources, and enriched Dataset JSON-LD", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("editorial/indicators.json")) {
        return Promise.resolve(
          new Response(JSON.stringify({ indicators: FALLBACK_INDICATORS }), { status: 200 })
        );
      }
      if (url.includes("dados/caged_45_mais_uf/latest.json")) {
        return Promise.resolve(
          new Response(
            JSON.stringify({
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
                citacao_pronta:
                  "Fonte: Novo CAGED / MTE (referência 2026-04), via Base dos Dados e IBGE.",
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
                valor_atual: 382747,
                valor_periodo_anterior: 420879,
                variacao_mensal_pct: -9.1,
                unidade: "vagas",
              },
              gatilhos_noticia_rapida: [
                {
                  angulo_factual:
                    "São Paulo (SP) liderou proporcionalmente as contratações 45+ em 2026-04.",
                },
              ],
              ranking_local: [
                {
                  posicao: 1,
                  codigo_ibge: "35",
                  nome: "São Paulo",
                  uf: "SP",
                  valor: 130589,
                  valor_per_capita: 28.28,
                  variacao_anterior_pct: null,
                },
                {
                  posicao: 2,
                  codigo_ibge: "42",
                  nome: "Santa Catarina",
                  uf: "SC",
                  valor: 22767,
                  valor_per_capita: 27.39,
                  variacao_anterior_pct: null,
                },
              ],
            }),
            { status: 200 }
          )
        );
      }
      return Promise.reject(new Error(`Unexpected fetch: ${url}`));
    });
    vi.stubGlobal("fetch", fetchMock);

    const detailMeta = await generateDetailMetadata({ params: Promise.resolve({ slug: "caged" }) });
    expect(String(detailMeta.title)).toContain("Novo Caged: saldo de empregos formais e recorte 45+");
    expect(String(detailMeta.description)).toContain("recorte 45+ por estado (UF)");
    expect(detailMeta.alternates?.canonical).toBe("https://applin.com.br/indicadores/caged");

    const jsx = await IndicatorDetailPage({ params: Promise.resolve({ slug: "caged" }) });
    const html = renderToStaticMarkup(jsx);

    expect(html).toContain("Contratações Formais 45+ por Estado");
    expect(html).toContain("O que esse número diz");
    expect(html).toContain("Saldo positivo no Novo Caged significa vagas abertas?");
    expect(html).toContain("admissões / 10 mil hab.");
    expect(html).not.toContain("vagas / 10 mil hab.");
    expect(html).toContain("382.747");
    expect(html).toContain("São Paulo");
    expect(html).toContain("Santa Catarina");
    expect(html).toContain("basedosdados.org");
    expect(html).toContain("ibge.gov.br");
    expect(html).toContain('"@type":"DataDownload"');
    expect(html).toContain('"unitText":"admissões"');
    expect(html).toContain('"temporalCoverage":"2026-04"');
    expect(html).toContain('"url":"https://applin.com.br/indicadores/caged"');
  });

  it("degrades gracefully on /indicadores/caged when UF Gold CDN fetch fails", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Offline test fallback")));

    const jsx = await IndicatorDetailPage({ params: Promise.resolve({ slug: "caged" }) });
    const html = renderToStaticMarkup(jsx);

    expect(html).toContain("Saldo de empregos CLT (Caged)");
    expect(html).not.toContain("Contratações Formais 45+ por Estado");
  });
});
