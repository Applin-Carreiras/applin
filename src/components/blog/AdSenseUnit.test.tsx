import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import AdSenseUnit, {
  AdSenseDisplay,
  AdSenseInArticle,
  AdSenseMultiplex,
  AdSenseSidebar,
  isAllowedAdSenseHost,
} from "./AdSenseUnit";

describe("AdSenseUnit (desativado no Marco 2)", () => {
  it("não renderiza nenhum markup de anúncio em produção ou homologação", () => {
    const html = renderToStaticMarkup(
      <>
        <AdSenseUnit slot="4005549296" />
        <AdSenseDisplay />
        <AdSenseInArticle />
        <AdSenseMultiplex />
        <AdSenseSidebar />
      </>
    );

    expect(html).toBe("");
    expect(isAllowedAdSenseHost("applin.com.br")).toBe(false);
  });

  it("não referencia adsbygoogle.js nem ca-pub no código-fonte do módulo", () => {
    const src = readFileSync(
      path.join(process.cwd(), "src/components/blog/AdSenseUnit.tsx"),
      "utf8"
    );

    expect(src).not.toContain("googlesyndication.com");
    expect(src).not.toContain("adsbygoogle");
    expect(src).not.toContain("ca-pub-");
  });
});
