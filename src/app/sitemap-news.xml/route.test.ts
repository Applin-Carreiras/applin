import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET } from "./route";

vi.mock("@/lib/editorial/articleService", () => ({
  fetchRemoteArticlesList: vi.fn(),
}));

vi.mock("@/lib/seo/blog", () => ({
  getPublishedNewsPosts: vi.fn(),
}));

import { fetchRemoteArticlesList } from "@/lib/editorial/articleService";
import { getPublishedNewsPosts, type BlogPost } from "@/lib/seo/blog";

describe("Google News Sitemap (/sitemap-news.xml)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("generates valid Google News XML sitemap for articles published in the last 48 hours", async () => {
    const now = Date.now();
    const twoHoursAgo = new Date(now - 2 * 60 * 60 * 1000).toISOString();
    const seventyHoursAgo = new Date(now - 70 * 60 * 60 * 1000).toISOString();

    vi.mocked(fetchRemoteArticlesList).mockResolvedValue([
      {
        id: "mte-novas-regras-fgts",
        sourceUri: "https://applin.com.br/noticias/mte-novas-regras-fgts",
        status: "published",
        cluster: "carreira",
        category: "noticias",
        slug: "mte-novas-regras-fgts",
        title: "MTE & Governo Anunciam Novas Regras <2026>",
        type: "news",
        publishedAt: twoHoursAgo,
      },
      {
        id: "noticia-antiga",
        sourceUri: "https://applin.com.br/noticias/noticia-antiga",
        status: "published",
        cluster: "carreira",
        category: "noticias",
        slug: "noticia-antiga",
        title: "Notícia Desatualizada de 3 dias atrás",
        type: "news",
        publishedAt: seventyHoursAgo,
      },
    ]);

    vi.mocked(getPublishedNewsPosts).mockReturnValue([
      {
        slug: "gupy-relatorio-ia",
        title: "Gupy Publica Estudo de IA",
        type: "news",
        publishedAt: new Date(now - 5 * 60 * 60 * 1000).toISOString(),
      } as unknown as BlogPost,
    ]);

    const req = new Request("https://applin.com.br/sitemap-news.xml");
    const response = await GET(req);

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toContain("application/xml");
    expect(response.headers.get("Cache-Control")).toContain("max-age=120");

    const xml = await response.text();

    // XML declaration and schema namespaces
    expect(xml).toContain('<?xml version="1.0" encoding="UTF-8"?>');
    expect(xml).toContain('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"');

    // Recent remote news (< 48h) must be present
    expect(xml).toContain("<loc>https://applin.com.br/noticias/mte-novas-regras-fgts</loc>");
    expect(xml).toContain("<news:name>Applin Notícias</news:name>");
    expect(xml).toContain("<news:language>pt-BR</news:language>");
    expect(xml).toContain(`<news:publication_date>${new Date(twoHoursAgo).toISOString()}</news:publication_date>`);

    // Title must be properly escaped
    expect(xml).toContain("<news:title>MTE &amp; Governo Anunciam Novas Regras &lt;2026&gt;</news:title>");

    // Recent local news (< 48h) must be present
    expect(xml).toContain("<loc>https://applin.com.br/noticias/gupy-relatorio-ia</loc>");
    expect(xml).toContain("<news:title>Gupy Publica Estudo de IA</news:title>");

    // Old article (> 48h) MUST be filtered out
    expect(xml).not.toContain("noticia-antiga");
  });

  it("returns HTTP 304 when If-None-Match matches ETag", async () => {
    vi.mocked(fetchRemoteArticlesList).mockResolvedValue([]);
    vi.mocked(getPublishedNewsPosts).mockReturnValue([]);

    const req1 = new Request("https://applin.com.br/sitemap-news.xml");
    const res1 = await GET(req1);
    const etag = res1.headers.get("ETag");
    expect(etag).toBeDefined();

    const req2 = new Request("https://applin.com.br/sitemap-news.xml", {
      headers: { "If-None-Match": etag! },
    });
    const res2 = await GET(req2);
    expect(res2.status).toBe(304);
  });

  it("falls back to latest news articles when no news is strictly under 48 hours to avoid empty sitemap", async () => {
    const seventyHoursAgo = new Date(Date.now() - 70 * 60 * 60 * 1000).toISOString();
    vi.mocked(fetchRemoteArticlesList).mockResolvedValue([
      {
        id: "noticia-antiga",
        sourceUri: "https://applin.com.br/noticias/noticia-antiga",
        status: "published",
        cluster: "carreira",
        category: "noticias",
        slug: "noticia-antiga",
        title: "Notícia de 3 dias atrás",
        type: "news",
        publishedAt: seventyHoursAgo,
      },
    ]);
    vi.mocked(getPublishedNewsPosts).mockReturnValue([]);

    const req = new Request("https://applin.com.br/sitemap-news.xml");
    const res = await GET(req);
    const xml = await res.text();
    expect(res.status).toBe(200);
    expect(xml).toContain("<loc>https://applin.com.br/noticias/noticia-antiga</loc>");
  });

  it("filters out any news articles marked as noindex", async () => {
    const twoHoursAgo = new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString();
    vi.mocked(fetchRemoteArticlesList).mockResolvedValue([
      {
        id: "noindex-remote-news",
        sourceUri: "https://applin.com.br/noticias/california-revamps-ai-protections-workers-bill-signings",
        status: "published",
        cluster: "carreira",
        category: "noticias",
        slug: "california-revamps-ai-protections-workers-bill-signings",
        title: "Califórnia Assina Leis de IA",
        type: "news",
        publishedAt: twoHoursAgo,
      },
    ]);
    vi.mocked(getPublishedNewsPosts).mockReturnValue([
      {
        slug: "enamed-candidatos-checar-reaplicacao-aprovada",
        title: "Enamed Candidatos",
        type: "news",
        publishedAt: twoHoursAgo,
      } as unknown as BlogPost,
    ]);

    const req = new Request("https://applin.com.br/sitemap-news.xml");
    const res = await GET(req);
    const xml = await res.text();

    expect(res.status).toBe(200);
    expect(xml).not.toContain("california-revamps-ai-protections-workers-bill-signings");
    expect(xml).not.toContain("enamed-candidatos-checar-reaplicacao-aprovada");
  });
});

