import { metadata } from "./page";

describe("home metadata", () => {
  // Canonical Domain Invariant — home institucional
  it("uses the canonical public domain and institutional title", () => {
    const canonical = metadata.alternates?.canonical;
    expect(String(canonical)).toMatch(/^https:\/\/applin\.com\.br(?:\/|$)/);
    const metadataBase = metadata.metadataBase;
    const origin = metadataBase instanceof URL ? metadataBase.origin : String(metadataBase);
    expect(origin).toBe("https://applin.com.br");
    expect(metadata.title).toBe("Applin — Currículo Profissional com IA Aprovado em ATS");
    expect((metadata.title as string).length).toBeLessThanOrEqual(60);
  });
});
