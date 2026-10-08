import fc from "fast-check";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { buildHomeEditorialData, buildNewsEditorialData, CLUSTER_TO_HUB_MAP, getBlogSectionHref } from "./homeData";

describe("buildHomeEditorialData", () => {
  // Feature: seo-media-portal-foundation, Property 4: Home Section Data Transformation Preserves Articles
  it("only places input articles in their mapped sections", () => {
    fc.assert(fc.property(fc.subarray(blogPostsFromRegistry), (articles) => {
      const data = buildHomeEditorialData(articles);
      if (data.featured) expect(articles).toContain(data.featured);
      expect(data.secondary).not.toContain(data.featured);
      for (const [section, sectionArticles] of Object.entries(data.byTheme)) {
        for (const article of sectionArticles) {
          expect(articles).toContain(article);
          expect(CLUSTER_TO_HUB_MAP[article.cluster]).toBe(section);
        }
      }
    }), { numRuns: 100 });
  });

  it("handles remote articles with uppercase or unmapped clusters without throwing", () => {
    const mockArticles = [
      {
        articleId: "art-1",
        slug: "art-1",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "MERCADO",
        category: "Mercado de Trabalho",
        title: "Artigo Mercado",
        updatedAt: "2026-10-07T02:00:00.000Z",
      },
      {
        articleId: "art-2",
        slug: "art-2",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "CARREIRA",
        category: "Carreira",
        title: "Artigo Carreira",
        updatedAt: "",
      },
      {
        articleId: "art-3",
        slug: "art-3",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "TECNOLOGIA",
        category: "Tecnologia",
        title: "Artigo Tech",
        updatedAt: "invalid-date",
      },
      {
        articleId: "art-4",
        slug: "art-4",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "unknown-cluster-xyz",
        category: "Geral",
        title: "Artigo Desconhecido",
      },
    ] as unknown as typeof blogPostsFromRegistry;

    expect(() => buildHomeEditorialData(mockArticles)).not.toThrow();
    const data = buildHomeEditorialData(mockArticles);
    expect(data.featured).toBeDefined();
    expect(data.recent.length).toBe(4);
  });

  it("buildNewsEditorialData processes news articles safely with all clusters", () => {
    const mockNews = [
      {
        articleId: "news-1",
        slug: "news-1",
        status: "published",
        locale: "pt-BR",
        type: "news",
        cluster: "MERCADO",
        category: "Mercado",
        title: "Notícia Mercado",
        updatedAt: "2026-10-07T02:00:00.000Z",
      },
      {
        articleId: "news-2",
        slug: "news-2",
        status: "published",
        locale: "pt-BR",
        type: "news",
        cluster: "TECNOLOGIA",
        category: "Tecnologia",
        title: "Notícia Tech",
        updatedAt: "2026-10-06T12:00:00.000Z",
      },
    ] as unknown as typeof blogPostsFromRegistry;

    expect(() => buildNewsEditorialData(mockNews)).not.toThrow();
    const data = buildNewsEditorialData(mockNews);
    expect(data.featured?.slug).toBe("news-1");
  });
});

describe("blog section links", () => {
  it("maps clusters to real blog section anchors", () => {
    expect(getBlogSectionHref("plataformas-recrutamento")).toBe("/blog/emprego");
    expect(getBlogSectionHref("profissoes-oficios")).toBe("/blog/profissoes");
    expect(getBlogSectionHref("ats-fundamentos")).toBe("/blog/curriculo");
    expect(getBlogSectionHref("formatacao-legibilidade")).toBe("/blog/curriculo");
  });
});
