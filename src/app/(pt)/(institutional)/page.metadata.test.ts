import { metadata } from "./page";

describe("home metadata", () => {
  // Canonical Domain Invariant — home editorial
  it("uses the canonical public domain and editorial title", () => {
    const canonical = metadata.alternates?.canonical;
    expect(String(canonical)).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
    const metadataBase = metadata.metadataBase;
    const origin = metadataBase instanceof URL ? metadataBase.origin : String(metadataBase);
    expect(origin).toBe("https://applin.com.br");
    expect(metadata.title).toBe("Applin Carreiras — Guias Práticos de Currículo e Emprego");
    expect((metadata.title as string).length).toBeLessThanOrEqual(60);
  });

  it("configures Bing Webmaster Tools site verification", () => {
    const other = metadata.verification?.other as Record<string, string> | undefined;
    expect(other?.["msvalidate.01"]).toBe("4BDACA152F36BE52B03A2483FF157688");
  });

  it("configures RSS feed auto-discovery alternate link", () => {
    const types = metadata.alternates?.types as Record<string, string> | undefined;
    expect(types?.["application/rss+xml"]).toBe("https://applin.com.br/feed.xml");
  });
});
