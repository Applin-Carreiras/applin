import { describe, expect, it } from "vitest";
import ToolsHubPage, { metadata as hubMetadata } from "./page";
import EditorialToolPage, {
  generateMetadata as generateToolMetadata,
  generateStaticParams,
} from "./[slug]/page";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";

describe("Tools Hub Page (/ferramentas)", () => {
  it("exposes indexable metadata with canonical URL", () => {
    expect(hubMetadata.title).toContain("Ferramentas Gratuitas");
    expect(hubMetadata.alternates?.canonical).toBe("https://applin.com.br/ferramentas");
  });

  it("renders the tools hub page with all tools when no category filter is applied", async () => {
    const page = await ToolsHubPage({});
    expect(page).toBeDefined();
  });

  it("renders filtered tools when category is provided in searchParams", async () => {
    const page = await ToolsHubPage({
      searchParams: Promise.resolve({ categoria: "comunicacao-whatsapp" }),
    });
    expect(page).toBeDefined();
  });
});

describe("Dynamic Tool Page (/ferramentas/[slug])", () => {
  it("generateStaticParams pre-renders all registered tools", async () => {
    const params = await generateStaticParams();
    expect(params.length).toBe(EDITORIAL_TOOLS.length);
    expect(params.map((p) => p.slug)).toEqual(EDITORIAL_TOOLS.map((t) => t.slug));
  });

  it("generates correct metadata and canonical for a valid tool", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "gerador-mensagem-whatsapp" }),
    });
    expect(meta.title).toBe("Gerador de Mensagem para WhatsApp de Emprego Grátis | Applin");
    expect(meta.alternates?.canonical).toBe(
      "https://applin.com.br/ferramentas/gerador-mensagem-whatsapp"
    );
  });

  it("returns fallback title for an unknown tool in generateMetadata", async () => {
    const meta = await generateToolMetadata({
      params: Promise.resolve({ slug: "ferramenta-inexistente" }),
    });
    expect(meta.title).toBe("Ferramenta não encontrada | Applin");
  });

  it("renders a tool page successfully for a registered slug", async () => {
    const page = await EditorialToolPage({
      params: Promise.resolve({ slug: "calculadora-rescisao-clt" }),
    });
    expect(page).toBeDefined();
  });
});
