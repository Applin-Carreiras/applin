import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogHeroSearch from "@/components/blog/BlogHeroSearch";
import BlogFeaturedSpotlight from "@/components/blog/BlogFeaturedSpotlight";
import BlogArticleFeed from "@/components/blog/BlogArticleFeed";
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
    const html = renderToStaticMarkup(<BlogHeroSearch />);

    expect(html).toContain("Guias práticos e mensagens prontas");
    expect(html).toContain('action="/busca"');
    expect(html).toContain('name="q"');
    expect(html).toContain("mensagem para recrutador");
    expect(html).toContain("Buscas frequentes:");
    expect(html).toContain("Editorial Applin Carreiras");
    expect(html).not.toContain("guias práticos");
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

  it("renders BlogArticleFeed with clean load more button", () => {
    const html = renderToStaticMarkup(
      <BlogArticleFeed
        articles={publishedArticles}
        initialVisible={12}
        pageSize={12}
        currentCategory="oficios-praticos"
        currentSort="rapida"
      />
    );

    expect(html).toContain("Carregar mais");
  });

  it("renders ArticleCard with semantic badge and explicit Ler CTA", () => {
    const sample = publishedArticles.find((a) => a.slug.includes("whatsapp")) || heroArticle;
    const html = renderToStaticMarkup(<ArticleCard article={sample} />);

    expect(html).toContain("WhatsApp");
    expect(html).toContain("Ler");
  });

  it("renders complete BlogHubPage with hero, structured data and continuous editorial clusters", async () => {
    const pageComponent = await BlogHubPage({
      searchParams: Promise.resolve({}),
    });
    const html = renderToStaticMarkup(pageComponent);

    expect(html).toContain("Guias práticos e mensagens prontas");
    expect(html).toContain("schema.org");
    expect(html).toContain('id="clusters-editoriais"');
    expect(html).toContain("Ofícios Práticos");
    expect(html).not.toContain("Dúvidas frequentes sobre currículo e vagas");
  });
});
