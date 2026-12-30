import { describe, expect, it } from "vitest";
import { buildToolsHubSchema, buildToolSchema } from "./StructuredData";
import { getToolsSitemapEntries } from "@/lib/seo/sitemaps";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";

describe("tools structured data schemas", () => {
  it("inclui o analisador no sitemap e descreve o aplicativo gratuito e a FAQ", () => {
    const tool = EDITORIAL_TOOLS.find(t => t.slug === "analisador-curriculo")!;
    const url = "https://applin.com.br/ferramentas/analisador-curriculo";
    expect(getToolsSitemapEntries().filter(entry => entry.url === url)).toHaveLength(1);
    const graph = buildToolSchema(tool)["@graph"] as Array<Record<string, unknown>>;
    const node = (type: string) => graph.find(item => item["@type"] === type);
    expect(node("WebPage")).toMatchObject({ url, mainEntity: { "@id": url + "#app" } });
    expect(node("WebApplication")).toMatchObject({
      "@id": url + "#app", isAccessibleForFree: true,
      about: [
        { sameAs: "https://www.wikidata.org/wiki/Q186649" },
        { sameAs: "https://www.wikidata.org/wiki/Q4781462" },
      ],
    });
    expect(node("BreadcrumbList")?.itemListElement).toHaveLength(3);
    expect(node("FAQPage")?.mainEntity).toHaveLength(9);
    expect(JSON.stringify(graph)).not.toMatch(/"offers"|"price"|"priceCurrency"|AggregateOffer/);
  });

  it("generates a canonical CollectionPage schema for the tools hub (/ferramentas)", () => {
    const data = buildToolsHubSchema();
    expect(data["@context"]).toBe("https://schema.org");

    const graph = data["@graph"] as Array<Record<string, unknown>>;
    expect(Array.isArray(graph)).toBe(true);

    const collection = graph.find((node) => node["@type"] === "CollectionPage");
    expect(collection).toBeDefined();
    expect(collection?.["@id"]).toBe("https://applin.com.br/ferramentas#collection");
    expect(collection?.url).toBe("https://applin.com.br/ferramentas");
    expect(collection?.name).toContain("Ferramentas Gratuitas");

    const about = collection?.about as Array<Record<string, unknown>>;
    expect(Array.isArray(about)).toBe(true);
    expect(about.some((thing) => thing.sameAs === "https://www.wikidata.org/wiki/Q186649")).toBe(true);
    expect(about.some((thing) => thing.sameAs === "https://www.wikidata.org/wiki/Q5163172")).toBe(true);

    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList");
    expect(breadcrumb).toBeDefined();
    expect(breadcrumb?.["@id"]).toBe("https://applin.com.br/ferramentas#breadcrumb");

    const items = breadcrumb?.itemListElement as Array<{ position: number; name: string; item: string }>;
    expect(items).toHaveLength(2);
    expect(items[0].name).toBe("Início");
    expect(items[0].item).toBe("https://applin.com.br");
    expect(items[1].name).toBe("Ferramentas Gratuitas");
    expect(items[1].item).toBe("https://applin.com.br/ferramentas");
  });

  it("generates a canonical WebApplication schema without price nodes or AggregateOffer", () => {
    const tool = EDITORIAL_TOOLS[0];
    const data = buildToolSchema(tool);
    expect(data["@context"]).toBe("https://schema.org");

    const graph = data["@graph"] as Array<Record<string, unknown>>;
    const webApp = graph.find((node) => node["@type"] === "WebApplication");
    expect(webApp).toBeDefined();
    expect(webApp?.["@id"]).toBe(`https://applin.com.br/ferramentas/${tool.slug}#app`);
    expect(webApp?.name).toBe(tool.name);
    expect(webApp?.isAccessibleForFree).toBe(true);

    // Guardrail mandatório: ZERO ofertas de preço comercial ou AggregateOffer
    expect(webApp?.offers).toBeUndefined();
    expect(webApp?.price).toBeUndefined();
    expect(webApp?.priceCurrency).toBeUndefined();

    const webPage = graph.find((node) => node["@type"] === "WebPage");
    expect(webPage).toBeDefined();
    expect(webPage?.["@id"]).toBe(`https://applin.com.br/ferramentas/${tool.slug}#webpage`);

    const breadcrumb = graph.find((node) => node["@type"] === "BreadcrumbList");
    expect(breadcrumb).toBeDefined();
    const items = breadcrumb?.itemListElement as Array<{ position: number; name: string; item: string }>;
    expect(items).toHaveLength(3);
    expect(items[2].name).toBe(tool.name);
    expect(items[2].item).toBe(`https://applin.com.br/ferramentas/${tool.slug}`);
  });

  it("generates valid WebApplication, FAQPage and Wikidata about for consulta-cbo without price nodes", () => {
    const tool = EDITORIAL_TOOLS.find((t) => t.slug === "consulta-cbo");
    expect(tool).toBeDefined();

    const data = buildToolSchema(tool!);
    const graph = data["@graph"] as Array<Record<string, unknown>>;

    const webApp = graph.find((node) => node["@type"] === "WebApplication");
    expect(webApp).toBeDefined();
    expect(webApp?.["@id"]).toBe("https://applin.com.br/ferramentas/consulta-cbo#app");
    expect(webApp?.isAccessibleForFree).toBe(true);
    expect(webApp?.offers).toBeUndefined();
    expect(webApp?.price).toBeUndefined();

    const about = webApp?.about as Array<Record<string, unknown>>;
    expect(Array.isArray(about)).toBe(true);
    expect(about.some((thing) => thing.sameAs === "https://www.wikidata.org/wiki/Q10330366")).toBe(true);

    const faq = graph.find((node) => node["@type"] === "FAQPage");
    expect(faq).toBeDefined();
  });

  it("generates valid WebApplication, BreadcrumbList and FAQPage for comparador-profissoes without price nodes", () => {
    const tool = EDITORIAL_TOOLS.find((t) => t.slug === "comparador-profissoes");
    expect(tool).toBeDefined();

    const data = buildToolSchema(tool!);
    const graph = data["@graph"] as Array<Record<string, unknown>>;

    const webApp = graph.find((node) => node["@type"] === "WebApplication");
    expect(webApp).toBeDefined();
    expect(webApp?.["@id"]).toBe("https://applin.com.br/ferramentas/comparador-profissoes#app");
    expect(webApp?.isAccessibleForFree).toBe(true);
    expect(webApp?.offers).toBeUndefined();
    expect(webApp?.price).toBeUndefined();

    expect(graph.find((node) => node["@type"] === "BreadcrumbList")).toBeDefined();
    expect(graph.find((node) => node["@type"] === "FAQPage")).toBeDefined();
  });

  it("generates valid WebApplication, Wikidata about and FAQPage for the 3 new tools without price nodes", () => {
    const expected = [
      { slug: "calculadora-pis-pasep", qid: "https://www.wikidata.org/wiki/Q10343381" },
      { slug: "simulador-clt-x-mei", qid: "https://www.wikidata.org/wiki/Q20059522" },
      { slug: "simulador-escala-6x1", qid: "https://www.wikidata.org/wiki/Q4886861" },
    ] as const;

    for (const item of expected) {
      const tool = EDITORIAL_TOOLS.find((t) => t.slug === item.slug);
      expect(tool).toBeDefined();

      const data = buildToolSchema(tool!);
      const graph = data["@graph"] as Array<Record<string, unknown>>;

      const webApp = graph.find((node) => node["@type"] === "WebApplication");
      expect(webApp).toBeDefined();
      expect(webApp?.["@id"]).toBe(`https://applin.com.br/ferramentas/${item.slug}#app`);
      expect(webApp?.isAccessibleForFree).toBe(true);
      expect(webApp?.offers).toBeUndefined();
      expect(webApp?.price).toBeUndefined();

      const about = webApp?.about as Array<Record<string, unknown>>;
      expect(Array.isArray(about)).toBe(true);
      expect(about.some((thing) => thing.sameAs === item.qid)).toBe(true);

      expect(graph.find((node) => node["@type"] === "BreadcrumbList")).toBeDefined();
      expect(graph.find((node) => node["@type"] === "FAQPage")).toBeDefined();
    }
  });
});
