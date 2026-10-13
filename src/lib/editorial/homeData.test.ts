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
      {
        articleId: "art-5",
        slug: "art-5",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "MERCADO",
        category: "Mercado de Trabalho",
        title: "Artigo Mercado 2",
        updatedAt: "2026-10-04T02:00:00.000Z",
      },
      {
        articleId: "art-6",
        slug: "art-6",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "CARREIRA",
        category: "Carreira",
        title: "Artigo Carreira 2",
        updatedAt: "2026-10-03T02:00:00.000Z",
      },
      {
        articleId: "art-7",
        slug: "art-7",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "TECNOLOGIA",
        category: "Tecnologia",
        title: "Artigo Tech 2",
        updatedAt: "2026-10-02T02:00:00.000Z",
      },
      {
        articleId: "art-8",
        slug: "art-8",
        status: "published",
        locale: "pt-BR",
        type: "article",
        cluster: "unknown-cluster-xyz",
        category: "Geral",
        title: "Artigo Desconhecido 2",
        updatedAt: "2026-10-01T02:00:00.000Z",
      },
    ] as unknown as typeof blogPostsFromRegistry;

    expect(() => buildHomeEditorialData(mockArticles)).not.toThrow();
    const data = buildHomeEditorialData(mockArticles);
    expect(data.featured).toBeDefined();
    expect(data.secondary.length).toBe(3);
    expect(data.recent.length).toBe(4);
    const heroIds = new Set([data.featured?.articleId, ...data.secondary.map((s) => s.articleId)]);
    for (const r of data.recent) {
      expect(heroIds.has(r.articleId)).toBe(false);
    }
  });

  it("never duplicates hero (featured and secondary) articles in recent, byTheme, or editorPicks", () => {
    fc.assert(
      fc.property(fc.subarray(blogPostsFromRegistry, { minLength: 5 }), (articles) => {
        const data = buildHomeEditorialData(articles);
        const heroIds = new Set([
          ...(data.featured ? [data.featured.articleId] : []),
          ...data.secondary.map((a) => a.articleId),
        ]);

        for (const recentArticle of data.recent) {
          expect(heroIds.has(recentArticle.articleId)).toBe(false);
        }

        for (const themeArticles of Object.values(data.byTheme)) {
          for (const themeArticle of themeArticles) {
            expect(heroIds.has(themeArticle.articleId)).toBe(false);
          }
        }

        for (const pick of data.editorPicks) {
          expect(heroIds.has(pick.articleId)).toBe(false);
        }
      }),
      { numRuns: 100 },
    );
  });

  it("strictly ensures zero ID overlap between hero and all lower sections with registry articles", () => {
    const data = buildHomeEditorialData(blogPostsFromRegistry);
    const heroIds = new Set([
      ...(data.featured ? [data.featured.articleId] : []),
      ...data.secondary.map((a) => a.articleId),
    ]);

    expect(data.featured).not.toBeNull();
    expect(data.secondary.length).toBeGreaterThan(0);

    for (const r of data.recent) {
      expect(heroIds.has(r.articleId)).toBe(false);
    }
    for (const themeArticles of Object.values(data.byTheme)) {
      for (const t of themeArticles) {
        expect(heroIds.has(t.articleId)).toBe(false);
      }
    }
    for (const p of data.editorPicks) {
      expect(heroIds.has(p.articleId)).toBe(false);
    }
  });

  it("buildNewsEditorialData processes news articles safely with all clusters and avoids duplicates", () => {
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
      {
        articleId: "news-3",
        slug: "news-3",
        status: "published",
        locale: "pt-BR",
        type: "news",
        cluster: "CARREIRA",
        category: "Carreira",
        title: "Notícia Carreira",
        updatedAt: "2026-10-05T12:00:00.000Z",
      },
      {
        articleId: "news-4",
        slug: "news-4",
        status: "published",
        locale: "pt-BR",
        type: "news",
        cluster: "MERCADO",
        category: "Mercado",
        title: "Notícia Mercado 2",
        updatedAt: "2026-10-04T12:00:00.000Z",
      },
      {
        articleId: "news-5",
        slug: "news-5",
        status: "published",
        locale: "pt-BR",
        type: "news",
        cluster: "TECNOLOGIA",
        category: "Tecnologia",
        title: "Notícia Tech 2",
        updatedAt: "2026-10-03T12:00:00.000Z",
      },
    ] as unknown as typeof blogPostsFromRegistry;

    expect(() => buildNewsEditorialData(mockNews)).not.toThrow();
    const data = buildNewsEditorialData(mockNews);
    expect(data.featured?.slug).toBe("news-1");
    expect(data.recent.length).toBe(1);
    expect(data.recent[0].slug).toBe("news-5");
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
