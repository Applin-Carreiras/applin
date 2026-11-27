import { describe, expect, it, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import IndicatorsHubPage, { metadata } from "./page";
import IndicatorDetailPage, { generateStaticParams } from "./[slug]/page";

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
    expect(html).toContain("ibge.gov.br");
  });
});
