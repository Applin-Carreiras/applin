import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import EditorialSectionPage, { generateMetadata, generateStaticParams } from "./page";

describe("Editorial section pages (/[section])", () => {
  it("exposes exactly the six canonical sections", () => {
    expect(generateStaticParams().map((item) => item.section)).toEqual([
      "carreira",
      "mercado-e-dados",
      "oficios-e-curriculo",
      "maturidade-50",
      "negocios-e-mei",
      "direitos-e-dinheiro",
    ]);
  });

  it("uses the canonical section URL in metadata", async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ section: "carreira" }) });
    expect(metadata.alternates?.canonical).toBe("https://applin.com.br/carreira");
  });

  it("renders a section using explicit primary section data", async () => {
    const html = renderToStaticMarkup(
      await EditorialSectionPage({ params: Promise.resolve({ section: "maturidade-50" }) }),
    );
    expect(html).toContain("Maturidade 50+");
    expect(html).toContain("Buscar em maturidade 50+...");
  });
});
