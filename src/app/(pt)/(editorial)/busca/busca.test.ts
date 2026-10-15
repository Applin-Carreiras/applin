import { describe, expect, it } from "vitest";
import { generateMetadata } from "./page";

describe("BuscaPage metadata", () => {
  it("enforces noindex on empty search query to prevent thin content", async () => {
    const meta = await generateMetadata({
      searchParams: Promise.resolve({}),
    });

    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/busca");
  });

  it("enforces noindex on search results query", async () => {
    const meta = await generateMetadata({
      searchParams: Promise.resolve({ q: "curriculo ats" }),
    });

    expect(meta.robots).toEqual({ index: false, follow: true });
    expect(meta.title).toBe('Busca: "curriculo ats" | Applin');
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/busca");
  });
});
