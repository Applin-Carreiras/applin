import { describe, expect, it } from "vitest";
import {
  getArticlePublicPath,
  getIndexNowPaths,
  getRevalidatePayload,
  normalizeArticleType,
} from "../../../scripts/lib/editorial-paths.mjs";

describe("editorial-paths (CLI routing & revalidation)", () => {
  it("normalizes article types safely with guide fallback", () => {
    expect(normalizeArticleType("news")).toBe("news");
    expect(normalizeArticleType("guide")).toBe("guide");
    expect(normalizeArticleType("article")).toBe("article");
    expect(normalizeArticleType("unknown")).toBe("guide");
  });

  it("routes news to /noticias/<slug> and guides/articles to /blog/<slug>", () => {
    expect(getArticlePublicPath("novo-salario-minimo", "news")).toBe("/noticias/novo-salario-minimo");
    expect(getArticlePublicPath("guia-curriculo-ats", "guide")).toBe("/blog/guia-curriculo-ats");
    expect(getArticlePublicPath("artigo-entrevista", "article")).toBe("/blog/artigo-entrevista");
  });

  it("builds news-specific revalidate payload and IndexNow paths", () => {
    const payload = getRevalidatePayload("novo-salario-minimo", "news");
    expect(payload.path).toBe("/noticias/novo-salario-minimo");
    expect(payload.tags).toEqual(
      expect.arrayContaining(["news-feed", "sitemap-news", "blog-feed", "blog-post-novo-salario-minimo"]),
    );

    const indexNow = getIndexNowPaths("novo-salario-minimo", "news");
    expect(indexNow).toEqual([
      "/noticias/novo-salario-minimo",
      "/noticias",
      "/news-sitemap.xml",
      "/feed.xml",
      "/sitemap.xml",
    ]);
  });

  it("builds blog-specific revalidate payload and IndexNow paths for guides", () => {
    const payload = getRevalidatePayload("guia-curriculo-ats", "guide");
    expect(payload.path).toBe("/blog/guia-curriculo-ats");
    expect(payload.tags).toEqual(["blog-feed", "blog-post-guia-curriculo-ats"]);

    const indexNow = getIndexNowPaths("guia-curriculo-ats", "guide");
    expect(indexNow).toEqual([
      "/blog/guia-curriculo-ats",
      "/blog",
      "/feed.xml",
      "/sitemap.xml",
    ]);
  });
});
