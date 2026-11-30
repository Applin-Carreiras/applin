import { describe, expect, it, vi, beforeEach } from "vitest";
import { GET } from "@/app/news-sitemap.xml/route";
import * as articleService from "@/lib/editorial/articleService";

vi.mock("@/lib/editorial/articleService", async (importOriginal) => {
  const actual = await importOriginal<typeof articleService>();
  return {
    ...actual,
    fetchRemoteArticlesList: vi.fn(),
  };
});

describe("GET /news-sitemap.xml", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns 200 XML containing only type=news published within the last 48h", async () => {
    const now = Date.now();
    const recentIso = new Date(now - 2 * 60 * 60 * 1000).toISOString();
    const oldIso = new Date(now - 72 * 60 * 60 * 1000).toISOString();

    vi.mocked(articleService.fetchRemoteArticlesList).mockResolvedValue([
      {
        id: "news-1",
        sourceUri: "https://applin.com.br/noticias/salario-minimo-2027-regras",
        status: "published",
        cluster: "mercado",
        category: "Mercado de Trabalho",
        slug: "salario-minimo-2027-regras",
        title: "Novo salário mínimo entra em vigor",
        type: "news",
        publishedAt: recentIso,
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/salario-minimo-2027-regras/cover-horizontal.webp",
        },
        inlineImages: [
          "https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png",
        ],
      },
      {
        id: "news-2",
        sourceUri: "https://applin.com.br/noticias/noticia-antiga-fora-janela",
        status: "published",
        cluster: "mercado",
        category: "Mercado de Trabalho",
        slug: "noticia-antiga-fora-janela",
        title: "Notícia fora das 48h",
        type: "news",
        publishedAt: oldIso,
      },
      {
        id: "art-1",
        sourceUri: "https://applin.com.br/blog/guia-evergreen-curriculo",
        status: "published",
        cluster: "curriculo",
        category: "Currículo ATS",
        slug: "guia-evergreen-curriculo",
        title: "Guia evergreen não deve entrar",
        type: "article",
        publishedAt: recentIso,
      },
      {
        id: "news-without-publication-date",
        sourceUri: "https://applin.com.br/noticias/noticia-sem-data-original",
        status: "published",
        cluster: "mercado",
        category: "Mercado de Trabalho",
        slug: "noticia-sem-data-original",
        title: "Notícia sem data original não deve entrar",
        type: "news",
        updatedAt: recentIso,
      },
    ]);

    const res = await GET();
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toContain("application/xml");

    const xml = await res.text();
    expect(xml).toContain('xmlns:news="http://www.google.com/schemas/sitemap-news/0.9"');
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(xml).toContain("https://applin.com.br/noticias/salario-minimo-2027-regras");
    expect(xml).toContain("<image:loc>https://cdn.applin.com.br/blog/articles/salario-minimo-2027-regras/cover-horizontal.webp</image:loc>");
    expect(xml).toContain("<image:loc>https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png</image:loc>");
    expect(xml).not.toContain("noticia-antiga-fora-janela");
    expect(xml).not.toContain("guia-evergreen-curriculo");
    expect(xml).not.toContain("noticia-sem-data-original");
  });
});
