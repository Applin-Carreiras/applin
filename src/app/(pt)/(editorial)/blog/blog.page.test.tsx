import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogHeroSearch from "@/components/blog/BlogHeroSearch";
import BlogFeaturedSpotlight from "@/components/blog/BlogFeaturedSpotlight";
import BlogQueryPagination from "@/components/blog/BlogQueryPagination";
import ArticleCard from "@/components/editorial/ArticleCard";
import BlogHubPage from "./page";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Blog Hub Page Reformulation (Fase 1 & 2)", () => {
  const publishedArticles = blogPostsFromRegistry.filter(
    (p) => p.status === "published"
  ) as BlogRegistryPost[];
  const heroArticle = publishedArticles[0];
  const rankedArticles = publishedArticles.slice(1, 4);

  it("renders BlogHeroSearch with accessible search input, action and suggestions", () => {
    const html = renderToStaticMarkup(<BlogHeroSearch totalArticles={44} />);

    expect(html).toContain("Guias práticos e mensagens prontas");
    expect(html).toContain('action="/busca"');
    expect(html).toContain('name="q"');
    expect(html).toContain("mensagem para recrutador");
    expect(html).toContain("Buscas frequentes:");
    expect(html).toContain("44 guias práticos");
  });

  it("renders BlogFeaturedSpotlight with MAIS LIDO DA SEMANA and 01-03 ranking", () => {
    const html = renderToStaticMarkup(
      <BlogFeaturedSpotlight
        heroArticle={heroArticle}
        rankedArticles={rankedArticles}
      />
    );

    expect(html).toContain("MAIS LIDO DA SEMANA");
    expect(html).toContain("Mais lidos da semana");
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("Ler guia completo");
  });

  it("renders BlogQueryPagination with accessible page links and query params", () => {
    const html = renderToStaticMarkup(
      <BlogQueryPagination
        currentPage={1}
        totalPages={4}
        currentCategory="oficios-praticos"
        currentSort="rapida"
      />
    );

    expect(html).toContain("Anterior");
    expect(html).toContain("Próxima");
    expect(html).toContain('href="/blog?categoria=oficios-praticos&amp;ordem=rapida&amp;pagina=2#blog-feed-title"');
  });

  it("renders ArticleCard with semantic badge and explicit Ler CTA", () => {
    const sample = publishedArticles.find((a) => a.slug.includes("whatsapp")) || heroArticle;
    const html = renderToStaticMarkup(<ArticleCard article={sample} />);

    expect(html).toContain("WhatsApp");
    expect(html).toContain("Ler");
  });

  it("renders complete BlogHubPage with hero, spotlight, articles, sorting and FAQ", async () => {
    const pageComponent = await BlogHubPage({
      searchParams: Promise.resolve({ ordem: "rapida" }),
    });
    const html = renderToStaticMarkup(pageComponent);

    expect(html).toContain("Guias práticos e mensagens prontas");
    expect(html).toContain("Dúvidas frequentes sobre currículo e vagas");
    expect(html).toContain("schema.org");
    expect(html).toContain("Ordenar:");
  });
});
