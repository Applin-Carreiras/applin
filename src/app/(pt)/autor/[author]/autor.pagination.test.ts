import { describe, expect, it } from "vitest";
import { generateStaticParams as generateRootAuthorStaticParams, generateMetadata as generateRootAuthorMetadata } from "./page";
import {
  generateStaticParams as generatePaginatedAuthorStaticParams,
  generateMetadata as generatePaginatedAuthorMetadata,
} from "./page/[page]/page";

describe("Author pagination and static routes", () => {
  it("generates root static params for registered authors", () => {
    const params = generateRootAuthorStaticParams();
    expect(params.length).toBeGreaterThan(0);
    expect(params.some((p) => p.author === "genildo-burgos")).toBe(true);
    expect(params.some((p) => p.author === "equipe-editorial-applin")).toBe(true);
  });

  it("generates paginated static params for authors with multiple pages", async () => {
    const paginatedParams = await generatePaginatedAuthorStaticParams();
    // Equipe editorial applin tem mais de 12 artigos, portanto deve ter ao menos a página 2
    expect(paginatedParams.length).toBeGreaterThan(0);
    const equipePages = paginatedParams.filter((p) => p.author === "equipe-editorial-applin");
    expect(equipePages.length).toBeGreaterThanOrEqual(1);
    expect(equipePages.some((p) => p.page === "2")).toBe(true);
  });

  it("builds consistent metadata for root author page", async () => {
    const meta = await generateRootAuthorMetadata({
      params: Promise.resolve({ author: "genildo-burgos" }),
    });

    expect(meta.title).toContain("Genildo Burgos");
    expect(meta.alternates?.canonical).toBe("https://applin.com.br/autor/genildo-burgos");
    expect(meta.description?.length).toBeGreaterThanOrEqual(140);
    expect(meta.description?.length).toBeLessThanOrEqual(160);
    expect(meta.robots).toMatchObject({
      index: true,
      follow: true,
    });
  });

  it("builds consistent metadata for paginated author page", async () => {
    const meta = await generatePaginatedAuthorMetadata({
      params: Promise.resolve({ author: "equipe-editorial-applin", page: "2" }),
    });

    expect(meta.title).toContain("Página 2 de");
    expect(meta.alternates?.canonical).toBe(
      "https://applin.com.br/autor/equipe-editorial-applin/page/2"
    );
    expect(meta.robots).toMatchObject({
      index: true,
      follow: true,
    });
  });

  it("returns empty metadata for out of range page numbers", async () => {
    const meta = await generatePaginatedAuthorMetadata({
      params: Promise.resolve({ author: "genildo-burgos", page: "999" }),
    });

    expect(meta).toEqual({});
  });

  it("returns empty metadata for invalid page parameter", async () => {
    const meta = await generatePaginatedAuthorMetadata({
      params: Promise.resolve({ author: "genildo-burgos", page: "abc" }),
    });

    expect(meta).toEqual({});
  });
});
