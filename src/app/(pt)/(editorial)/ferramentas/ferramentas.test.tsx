import { describe, expect, it } from "vitest";
import ToolsHubPage, { metadata as hubMetadata } from "./page";
import EditorialToolPage, {
  generateMetadata as generateToolMetadata,
  generateStaticParams,
} from "./[slug]/page";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";

describe("Tools Hub Page (/ferramentas)", () => {
  it("exposes indexable metadata with canonical URL", () => {
    expect(hubMetadata.title).toContain("Ferramentas");
    expect(hubMetadata.alternates?.canonical).toBe("https://applin.com.br/ferramentas");
  });

  it("renders the tools hub page with all tools and guides feed", () => {
    const page = ToolsHubPage();
    expect(page).toBeDefined();
  });
});

describe("Dynamic Tool Page (/ferramentas/[slug])", () => {
  it("generateStaticParams pre-renders all registered tools", async () => {
    const params = await generateStaticParams();
    expect(params.length).toBe(EDITORIAL_TOOLS.length);
    expect(params.filter(p => p.slug === "analisador-curriculo")).toHaveLength(1);
    expect(params.map((p) => p.slug)).toEqual(EDITORIAL_TOOLS.map((t) => t.slug));
    expect(params.map((p) => p.slug)).toContain("consulta-cbo");
    expect(params.map((p) => p.slug)).toContain("comparador-profissoes");
    expect(params.map((p) => p.slug)).toContain("calculadora-pis-pasep");
    expect(params.map((p) => p.slug)).toContain("simulador-clt-x-mei");
    expect(params.map((p) => p.slug)).toContain("simulador-escala-6x1");
  });

  it("generates correct metadata and canonical for a valid tool", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "calculadora-salario-liquido-clt" }),
    });
    expect(meta.title).toBe("Calculadora de Salário Líquido CLT 2026 Grátis | Applin");
    expect(meta.alternates?.canonical).toBe(
      "https://applin.com.br/ferramentas/calculadora-salario-liquido-clt"
    );
  });

  it("mantém a URL canônica e o título do analisador", async () => {
    const meta = await generateToolMetadata({ params: Promise.resolve({ slug: "analisador-curriculo" }) });
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/ferramentas/analisador-curriculo");
    expect(meta.title).toBe("Analisador de Currículo Grátis: Confira seu CV Online");
  });

  it("returns fallback title for an unknown tool in generateMetadata", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "ferramenta-inexistente" }),
    });
    expect(meta.title).toBe("Ferramenta não encontrada | Applin");
  });

  it("renders a tool page successfully for a registered slug", async () => {
    const page = await EditorialToolPage({
      params: Promise.resolve({ slug: "calculadora-salario-liquido-clt" }),
    });
    expect(page).toBeDefined();
  });

  it("generates canonical metadata for consulta-cbo", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "consulta-cbo" }),
    });
    expect(meta.title).toContain("Consulta CBO 2002");
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/ferramentas/consulta-cbo");
  });

  it("generates canonical metadata for comparador-profissoes", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "comparador-profissoes" }),
    });
    expect(meta.title).toContain("Comparador de Profissões");
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/ferramentas/comparador-profissoes");
  });

  it("generates canonical metadata and renders the 3 new tools (pis-pasep, clt-x-mei, escala-6x1)", async () => {
    const newSlugs = [
      "calculadora-pis-pasep",
      "simulador-clt-x-mei",
      "simulador-escala-6x1",
    ] as const;

    for (const slug of newSlugs) {
      const meta = await generateToolMetadata({ params: Promise.resolve({ slug }) });
      expect(meta.alternates?.canonical).toBe(`https://applin.com.br/ferramentas/${slug}`);

      const page = await EditorialToolPage({ params: Promise.resolve({ slug }) });
      expect(page).toBeDefined();
    }
  });
});
