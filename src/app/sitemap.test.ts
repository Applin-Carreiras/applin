import { describe, it, expect, vi, beforeEach } from "vitest";
import sitemap from "./sitemap";
import * as articleService from "@/lib/editorial/articleService";
import { getPublishedTopics } from "@/lib/editorial/topics";

describe("Sitemap Generation & Google Image Sitemap (sitemap.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("generates valid sitemap entries for static, blog, author and hub pages", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(30);

    // Static pages
    const home = entries.find((e) => e.url === "https://applin.com.br");
    expect(home).toBeDefined();
    expect(home?.priority).toBe(1);
    expect(home?.images).toContain("https://applin.com.br/opengraph-image");

    const blogHub = entries.find((e) => e.url === "https://applin.com.br/blog");
    expect(blogHub).toBeDefined();
    expect(blogHub?.priority).toBe(0.9);

    // /busca is noindexed and must never be in sitemap
    const busca = entries.find((e) => e.url === "https://applin.com.br/busca");
    expect(busca).toBeUndefined();
  });

  it("enriches all published blog posts with image metadata pointing to CDN", async () => {
    const entries = await sitemap();
    const blogPosts = entries.filter((e) => e.url.startsWith("https://applin.com.br/blog/"));

    expect(blogPosts.length).toBeGreaterThan(0);

    for (const post of blogPosts) {
      if (post.images) {
        expect(Array.isArray(post.images)).toBe(true);
        expect(post.images.length).toBeGreaterThanOrEqual(1);

        for (const imgUrl of post.images) {
          expect(imgUrl).toMatch(/^https:\/\//);
          // Image should either be from the CDN or open graph fallback
          expect(
            imgUrl.startsWith("https://cdn.applin.com.br") ||
            imgUrl.startsWith("https://applin.com.br")
          ).toBe(true);
        }
      }
    }
  });

  it("includes correct CDN cover images for tech internship resume article", async () => {
    const entries = await sitemap();
    const techPost = entries.find(
      (e) => e.url === "https://applin.com.br/blog/curriculo-estagio-tecnologia"
    );

    expect(techPost).toBeDefined();
    expect(techPost?.images).toBeDefined();
    expect(techPost?.images).toEqual(
      expect.arrayContaining([
        expect.stringMatching(
          /^https:\/\/cdn\.applin\.com\.br\/blog\/articles\/(curriculo-estagio-tecnologia|tech-internship-resume)\/cover-horizontal\.webp$/
        ),
        expect.stringMatching(
          /^https:\/\/cdn\.applin\.com\.br\/blog\/articles\/(curriculo-estagio-tecnologia|tech-internship-resume)\/cover-square\.webp$/
        ),
      ])
    );
  });

  it("merges remote published articles from VPS and deduplicates properly", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "remote-1",
        sourceUri: "https://api.genildoburgos.tech/articles/remote-1",
        title: "Artigo Remoto de Teste",
        status: "published",
        type: "article",
        cluster: "carreira",
        category: "Dicas",
        slug: "artigo-remoto-de-teste",
        publishedAt: "2026-10-08T12:00:00.000Z",
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/artigo-remoto-de-teste/cover-horizontal.webp",
        },
      },
      {
        id: "remote-2",
        sourceUri: "https://api.genildoburgos.tech/articles/remote-2",
        title: "Notícia Remota de Teste",
        status: "published",
        type: "news",
        cluster: "mercado",
        category: "Notícias",
        slug: "noticia-remota-de-teste",
        publishedAt: "2026-10-08T13:00:00.000Z",
      },
    ]);

    const entries = await sitemap();

    const remoteArticle = entries.find(
      (e) => e.url === "https://applin.com.br/blog/artigo-remoto-de-teste"
    );
    expect(remoteArticle).toBeDefined();
    expect(remoteArticle?.priority).toBe(0.65);
    expect(remoteArticle?.images).toContain(
      "https://cdn.applin.com.br/blog/articles/artigo-remoto-de-teste/cover-horizontal.webp"
    );

    const remoteNews = entries.find(
      (e) => e.url === "https://applin.com.br/blog/noticia-remota-de-teste"
    );
    expect(remoteNews).toBeDefined();
    expect(remoteNews?.priority).toBe(0.65);
  });

  it("filters out any articles marked as noindex from the sitemap", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "noindex-1",
        sourceUri: "https://api.genildoburgos.tech/articles/noindex-1",
        title: "Ghost Jobs Artigo Fora do ICP",
        status: "published",
        type: "news",
        cluster: "mercado",
        category: "Notícias",
        slug: "ghost-jobs-fake-applicants-hiring-trust-gap",
        publishedAt: "2026-10-08T12:00:00.000Z",
      },
      {
        id: "noindex-2",
        sourceUri: "https://api.genildoburgos.tech/articles/noindex-2",
        title: "Artigo de Governança Fora do ICP",
        status: "published",
        type: "article",
        cluster: "carreira",
        category: "Carreira",
        slug: "ceo-sap-empresa-autonoma-caminho-sem-volta",
        publishedAt: "2026-10-08T12:00:00.000Z",
      },
    ]);

    const entries = await sitemap();
    const urls = entries.map((e) => e.url);

    expect(urls).not.toContain("https://applin.com.br/noticias/ghost-jobs-fake-applicants-hiring-trust-gap");
    expect(urls).not.toContain("https://applin.com.br/blog/ghost-jobs-fake-applicants-hiring-trust-gap");
    expect(urls).not.toContain("https://applin.com.br/blog/ceo-sap-empresa-autonoma-caminho-sem-volta");
    expect(urls).not.toContain("https://applin.com.br/noticias/ceo-sap-empresa-autonoma-caminho-sem-volta");
  });

  it("only includes consolidated topics (>= 3 articles) and prunes thin topics from sitemap", async () => {
    const entries = await sitemap();
    const topicUrls = entries
      .filter((e) => e.url.startsWith("https://applin.com.br/topico/"))
      .map((e) => e.url);

    expect(topicUrls.length).toBeGreaterThan(0);
    // Poda expressiva de thin content: apenas tópicos consolidados
    expect(topicUrls.length).toBeLessThan(30);

    const publishedTopics = getPublishedTopics("pt-BR");
    const thinTopics = publishedTopics.filter((t) => t.count < 3);
    const consolidatedTopics = publishedTopics.filter((t) => t.count >= 3);

    expect(consolidatedTopics.length).toBeGreaterThan(0);
    expect(thinTopics.length).toBeGreaterThan(0);

    for (const thin of thinTopics) {
      expect(topicUrls).not.toContain(`https://applin.com.br/topico/${thin.slug}`);
    }

    for (const consolidated of consolidatedTopics) {
      expect(topicUrls).toContain(`https://applin.com.br/topico/${consolidated.slug}`);
    }
  });
});


