import { describe, it, expect, vi, beforeEach } from "vitest";
import { getAllSitemapEntries as sitemap, resolveArticleLastModified, getBlogSitemapEntries, getNewsSitemapEntries, getInstitutionalSitemapEntries, SITEMAP_INDEX_PATHS, renderSitemapIndexXml, STATIC_PAGE_LAST_MODIFIED } from "@/lib/seo/sitemaps";
import * as articleService from "@/lib/editorial/articleService";
import * as podcastCatalog from "@/lib/editorial/applinLePodcasts";

describe("Sitemap Generation & Google Image Sitemap (sitemap.ts)", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue([]);
  });

  it("uses the latest podcast publication for /podcasts and falls back to the static date", async () => {
    const episodes = podcastCatalog.getAllApplinLePodcasts();
    const publishedAt = "2026-12-04T16:01:37Z";
    vi.mocked(podcastCatalog.getLiveApplinLePodcasts).mockResolvedValueOnce([
      { ...episodes[0], publishedAt },
      ...episodes,
    ]);
    const podcastUrl = "https://applin.com.br/podcasts";
    expect((await sitemap()).find((entry) => entry.url === podcastUrl)?.lastModified).toBe(publishedAt);
    expect((await sitemap()).find((entry) => entry.url === podcastUrl)?.lastModified).toBe(STATIC_PAGE_LAST_MODIFIED["/podcasts"]);
  });

  it("generates valid sitemap entries for static, blog, author and hub pages", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(30);

    // Static pages
    const home = entries.find((e) => e.url === "https://applin.com.br");
    expect(home).toBeDefined();
    expect("priority" in (home ?? {})).toBe(false);
    expect("changeFrequency" in (home ?? {})).toBe(false);
    expect(home?.lastModified).toBeDefined();
    expect(home?.images).toContain("https://applin.com.br/opengraph-image");

    // Ferramentas hub
    const ferramentasHub = entries.find((e) => e.url === "https://applin.com.br/ferramentas");
    expect(ferramentasHub).toBeDefined();
    expect(ferramentasHub?.lastModified).toBeDefined();

    // Ferramentas dinâmicas
    const whatsTool = entries.find(
      (e) => e.url === "https://applin.com.br/ferramentas/gerador-mensagem-whatsapp"
    );
    expect(whatsTool).toBeDefined();
    expect(whatsTool?.lastModified).toBeDefined();

    // /blog consolidado via 301 para / e não consta no sitemap
    const blogHub = entries.find((e) => e.url === "https://applin.com.br/blog");
    expect(blogHub).toBeUndefined();
    // /busca is noindexed and must never be in sitemap
    const busca = entries.find((e) => e.url === "https://applin.com.br/busca");
    expect(busca).toBeUndefined();
  });

  it("never includes priority or changeFrequency on any sitemap entry", async () => {
    const entries = await sitemap();
    expect(entries.length).toBeGreaterThan(0);

    for (const entry of entries) {
      expect("priority" in entry).toBe(false);
      expect("changeFrequency" in entry).toBe(false);
    }
  });

  it("does not include 301 redirects such as /reembolso", async () => {
    const entries = await sitemap();
    const urls = entries.map((e) => e.url);
    expect(urls).not.toContain("https://applin.com.br/reembolso");
  });

  it("ensures 100% of sitemap entries have a coherent ISO 8601 lastModified", async () => {
    const entries = await sitemap();
    const iso8601Regex = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})?)?$/;

    for (const entry of entries) {
      expect(entry.lastModified).toBeDefined();
      const lastModStr =
        entry.lastModified instanceof Date
          ? entry.lastModified.toISOString()
          : String(entry.lastModified);
      expect(lastModStr).toMatch(iso8601Regex);
      expect(Number.isNaN(new Date(lastModStr).getTime())).toBe(false);
    }
  });

  it("resolves lastModified prioritizing lastReviewedAt/reviewedAt and prevents false batch updatedAt", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "reviewed-article",
        sourceUri: "https://applin.com.br/articles/reviewed-article",
        title: "Artigo com Revisao Humana",
        status: "published",
        cluster: "carreira",
        category: "Carreira",
        slug: "artigo-com-revisao-humana",
        publishedAt: "2026-07-24T00:00:00.000Z",
        updatedAt: "2026-10-01T07:00:22.000Z",
        lastReviewedAt: "2026-10-20T14:30:00.000Z",
      },
      {
        id: "batch-article",
        sourceUri: "https://applin.com.br/articles/batch-article",
        title: "Artigo com Timestamp de Lote Sintetico",
        status: "published",
        cluster: "carreira",
        category: "Carreira",
        slug: "artigo-com-timestamp-de-lote-sintetico",
        publishedAt: "2026-10-01T03:00:00.000Z",
        updatedAt: "2026-10-01T03:00:15.000Z",
      },
    ]);

    const entries = await sitemap();

    const reviewed = entries.find(
      (e) => e.url === "https://applin.com.br/blog/artigo-com-revisao-humana"
    );
    expect(reviewed).toBeDefined();
    expect(reviewed?.lastModified).toBe("2026-10-20T14:30:00.000Z");

    const batch = entries.find(
      (e) => e.url === "https://applin.com.br/blog/artigo-com-timestamp-de-lote-sintetico"
    );
    expect(batch).toBeDefined();
    expect(batch?.lastModified).toBe("2026-10-01T03:00:00.000Z");
  });

  it("resolveArticleLastModified correctly handles all priority tiers and edge cases", () => {
    // 1. Prioridade a lastReviewedAt
    expect(
      resolveArticleLastModified({
        publishedAt: "2026-07-01T00:00:00.000Z",
        updatedAt: "2026-08-01T00:00:00.000Z",
        lastReviewedAt: "2026-10-22T10:00:00.000Z",
      })
    ).toBe("2026-10-22T10:00:00.000Z");

    // 2. Prioridade a reviewedAt se lastReviewedAt ausente
    expect(
      resolveArticleLastModified({
        publishedAt: "2026-07-01T00:00:00.000Z",
        updatedAt: "2026-08-01T00:00:00.000Z",
        reviewedAt: "2026-10-21T09:00:00.000Z",
      })
    ).toBe("2026-10-21T09:00:00.000Z");

    // 3. Diferença de segundos entre pub e upd (artefato de lote) -> mantém publishedAt
    expect(
      resolveArticleLastModified({
        publishedAt: "2026-10-01T03:00:00.115Z",
        updatedAt: "2026-10-01T03:00:19.393Z",
      })
    ).toBe("2026-10-01T03:00:00.115Z");

    // 4. Edição posterior genuína (dias/semanas depois sem lote) -> utiliza updatedAt
    expect(
      resolveArticleLastModified({
        publishedAt: "2026-09-22T00:00:00.000Z",
        updatedAt: "2026-09-25T00:47:22.291Z",
      })
    ).toBe("2026-09-25T00:47:22.291Z");

    // 5. Fallback para publishedAt quando updatedAt ausente
    expect(
      resolveArticleLastModified({
        publishedAt: "2026-09-20T12:00:00.000Z",
      })
    ).toBe("2026-09-20T12:00:00.000Z");

    // 6. Fallback para updatedAt quando publishedAt ausente
    expect(
      resolveArticleLastModified({
        updatedAt: "2026-09-20T12:00:00.000Z",
      })
    ).toBe("2026-09-20T12:00:00.000Z");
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

  it("includes correct CDN cover images for doorman resume article", async () => {
    const entries = await sitemap();
    const porteiroPost = entries.find(
      (e) => e.url === "https://applin.com.br/blog/curriculo-para-porteiro"
    );

    expect(porteiroPost).toBeDefined();
    expect(porteiroPost?.images).toBeDefined();
    expect(porteiroPost?.images).toEqual(
      expect.arrayContaining([
        "https://cdn.applin.com.br/blog/articles/curriculo-para-porteiro/cover-horizontal.webp",
        "https://cdn.applin.com.br/blog/articles/curriculo-para-porteiro/cover-square.webp",
      ])
    );
  });

  it("merges remote published articles from VPS and deduplicates properly", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "remote-1",
        sourceUri: "https://applin.com.br/articles/remote-1",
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
        sourceUri: "https://applin.com.br/articles/remote-2",
        title: "Notícia Remota de Teste",
        status: "published",
        type: "news",
        publishedSection: "mercado-e-dados",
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
    expect("priority" in (remoteArticle ?? {})).toBe(false);
    expect(remoteArticle?.images).toContain(
      "https://cdn.applin.com.br/blog/articles/artigo-remoto-de-teste/cover-horizontal.webp"
    );

    const remoteNews = entries.find(
      (e) => e.url === "https://applin.com.br/noticias/mercado-e-dados/noticia-remota-de-teste"
    );
    expect(remoteNews).toBeDefined();
    expect(remoteNews?.lastModified).toBe("2026-10-08T13:00:00.000Z");

    const blogOnly = await getBlogSitemapEntries([
      {
        id: "remote-2",
        sourceUri: "https://applin.com.br/articles/remote-2",
        title: "Notícia Remota de Teste",
        status: "published",
        type: "news",
        publishedSection: "mercado-e-dados",
        cluster: "mercado",
        category: "Notícias",
        slug: "noticia-remota-de-teste",
        publishedAt: "2026-10-08T13:00:00.000Z",
      },
    ]);
    expect(
      blogOnly.find(
        (e) => e.url === "https://applin.com.br/noticias/mercado-e-dados/noticia-remota-de-teste"
      )
    ).toBeUndefined();
  });

  it("filters out any articles marked as noindex from the sitemap", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "noindex-1",
        sourceUri: "https://applin.com.br/articles/noindex-1",
        title: "Ghost Jobs Artigo Fora do ICP",
        status: "published",
        type: "news",
        publishedSection: "mercado-e-dados",
        cluster: "mercado",
        category: "Notícias",
        slug: "ghost-jobs-fake-applicants-hiring-trust-gap",
        publishedAt: "2026-10-08T12:00:00.000Z",
      },
      {
        id: "noindex-2",
        sourceUri: "https://applin.com.br/articles/noindex-2",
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

  it("does not publish topic pages and includes only canonical editorial sections", async () => {
    const entries = await sitemap();
    const topicUrls = entries
      .filter((e) => e.url.startsWith("https://applin.com.br/topico/"))
      .map((e) => e.url);
    expect(topicUrls).toEqual([]);
    for (const slug of [
      "carreira",
      "mercado-e-dados",
      "oficios-e-curriculo",
      "maturidade-50",
      "negocios-e-mei",
      "direitos-e-dinheiro",
    ]) {
      expect(entries.some((entry) => entry.url === `https://applin.com.br/${slug}`)).toBe(true);
    }
  });

  it("excludes all 28 pruned anti-persona articles from the sitemap (Issue #147)", async () => {
    const { PRUNED_ARTICLE_SLUGS } = await import("@/proxy");
    const entries = await sitemap();
    const sitemapUrls = new Set(entries.map((e) => e.url));

    for (const slug of PRUNED_ARTICLE_SLUGS) {
      expect(
        sitemapUrls.has(`https://applin.com.br/blog/${slug}`),
        `Slug podada ${slug} não deve estar no sitemap`
      ).toBe(false);
    }
  });

  it("includes inlineImages alongside cover images in sitemap entries for remote evergreen articles", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValueOnce([
      {
        id: "chart-article",
        sourceUri: "https://applin.com.br/blog/vaga-de-emprego-novembro",
        title: "Vaga de Emprego Novembro",
        status: "published",
        type: "article",
        publishedSection: "mercado-e-dados",
        cluster: "carreira",
        category: "Carreira & Nichos",
        slug: "vaga-de-emprego-novembro",
        publishedAt: "2026-11-27T00:05:00-03:00",
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/vaga-de-emprego-novembro/cover-horizontal.webp",
        },
        inlineImages: [
          "https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png",
        ],
      },
    ]);

    const entries = await getBlogSitemapEntries();
    const articleEntry = entries.find(
      (e) => e.url === "https://applin.com.br/blog/vaga-de-emprego-novembro",
    );
    expect(articleEntry).toBeDefined();
    expect(articleEntry?.images).toContain(
      "https://cdn.applin.com.br/blog/articles/vaga-de-emprego-novembro/cover-horizontal.webp",
    );
    expect(articleEntry?.images).toContain(
      "https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png",
    );
  });

  it("includes published news beyond 48h in getNewsSitemapEntries and updates /noticias lastmod from live CDN", async () => {
    const oldNewsDate = "2026-11-10T10:00:00.000Z";
    const latestNewsDate = "2026-12-10T15:30:00.000Z";
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValue([
      {
        id: "news-old",
        sourceUri: "https://applin.com.br/noticias/mercado-e-dados/caged-outubro-2026",
        title: "Novo CAGED de outubro",
        status: "published",
        type: "news",
        publishedSection: "mercado-e-dados",
        cluster: "mercado",
        category: "Notícias",
        slug: "caged-outubro-2026",
        publishedAt: oldNewsDate,
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/caged-outubro-2026/cover-horizontal.webp",
        },
      },
      {
        id: "news-latest",
        sourceUri: "https://applin.com.br/noticias/direitos-e-dinheiro/abono-salarial-2027",
        title: "Abono salarial 2027",
        status: "published",
        type: "news",
        publishedSection: "direitos-e-dinheiro",
        cluster: "direitos",
        category: "Notícias",
        slug: "abono-salarial-2027",
        publishedAt: latestNewsDate,
      },
    ]);

    const newsEntries = await getNewsSitemapEntries();
    expect(
      newsEntries.find((e) => e.url === "https://applin.com.br/noticias/mercado-e-dados/caged-outubro-2026")
    ).toBeDefined();
    expect(
      newsEntries.find((e) => e.url === "https://applin.com.br/noticias/direitos-e-dinheiro/abono-salarial-2027")
    ).toBeDefined();

    const institutional = await getInstitutionalSitemapEntries();
    expect(institutional.find((e) => e.url === "https://applin.com.br/noticias")?.lastModified).toBe(latestNewsDate);
    expect(institutional.find((e) => e.url === "https://applin.com.br")?.lastModified).toBe(latestNewsDate);
  });

  it("generates Sitemap Index XML referencing all 6 separated sub-sitemaps", () => {
    const xml = renderSitemapIndexXml(SITEMAP_INDEX_PATHS);
    expect(xml).toContain("<sitemapindex");
    expect(xml).toContain("https://applin.com.br/sitemap-blog.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-noticias.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-indicadores.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-ferramentas.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-profissoes.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-institucional.xml");
    expect(xml).toContain("https://applin.com.br/sitemap-web-stories.xml");
  });

  it("paginates beyond 200 mixed items so older blog guides after recent news are never omitted", async () => {
    // Simula 210 notícias mais recentes seguidas de 115 guias de blog (325 itens ao todo)
    const mixedCatalog: articleService.RemoteArticleListItem[] = [
      ...Array.from({ length: 210 }, (_, i) => ({
        id: `news-${i}`,
        sourceUri: `https://applin.com.br/noticias/direitos-e-dinheiro/noticia-${i}`,
        title: `Notícia ${i}`,
        status: "published",
        type: "news",
        publishedSection: "direitos-e-dinheiro",
        cluster: "direitos",
        category: "Notícias",
        slug: `noticia-${i}`,
        publishedAt: "2026-12-20T10:00:00.000Z",
      })),
      ...Array.from({ length: 115 }, (_, i) => ({
        id: `guide-${i}`,
        sourceUri: `https://applin.com.br/blog/guia-paginado-${i}`,
        title: `Guia Paginado ${i}`,
        status: "published",
        cluster: "carreira",
        category: "Carreira",
        slug: `guia-paginado-${i}`,
        publishedAt: "2026-10-01T10:00:00.000Z",
      })),
    ];

    vi.spyOn(articleService, "fetchRemoteArticlesList").mockImplementation(async (opts) => {
      let list = mixedCatalog;
      if (opts?.type) {
        list = list.filter((item) => item.type === opts.type);
      }
      const offset = opts?.offset ?? 0;
      const limit = opts?.limit ?? 100;
      return list.slice(offset, offset + limit);
    });

    const blogEntries = await getBlogSitemapEntries();
    for (let i = 0; i < 115; i++) {
      expect(blogEntries.some((e) => e.url === `https://applin.com.br/blog/guia-paginado-${i}`)).toBe(true);
    }
    expect(blogEntries.some((e) => e.url.includes("/noticias/"))).toBe(false);

    const allEntries = await sitemap();
    expect(allEntries.some((e) => e.url === "https://applin.com.br/blog/guia-paginado-114")).toBe(true);
    expect(allEntries.some((e) => e.url === "https://applin.com.br/noticias/direitos-e-dinheiro/noticia-209")).toBe(true);
  });
});
