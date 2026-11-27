import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MostRecentArticlesSection, {
  resolveMostRecentArticles,
  parseArticleDate,
} from "./MostRecentArticlesSection";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

const registryPosts = blogPostsFromRegistry as readonly BlogPost[];

describe("MostRecentArticlesSection (Benchmark G1)", () => {
  it("renders top 5 most recent articles with 01-05 large numbers, links, and recém-publicados badge", () => {
    const html = renderToStaticMarkup(<MostRecentArticlesSection />);

    expect(html).toContain('id="most-recent-heading"');
    expect(html).toContain("Mais recentes no Applin");
    expect(html).toContain("Recém-publicados");
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("04");
    expect(html).toContain("05");
    expect(html).toMatch(/\/(blog|noticias)\//);
  });

  it("excludes currentSlug from the resolved articles to avoid recommending current post", () => {
    const currentSlug: BlogPostSlug = "curriculo-com-ia";
    const resolved = resolveMostRecentArticles(currentSlug);

    expect(resolved.length).toBeLessThanOrEqual(5);
    expect(resolved.some((p) => p.slug === currentSlug)).toBe(false);

    const html = renderToStaticMarkup(
      <MostRecentArticlesSection currentSlug={currentSlug} />
    );
    const forbiddenTarget = `/blog/${currentSlug}`;
    expect(html).not.toContain(forbiddenTarget);
  });

  it("excludes all slugs passed in excludeSlugs array", () => {
    const excludeSlugs = ["curriculo-com-ia", "como-enviar-curriculo-pelo-whatsapp"];
    const resolved = resolveMostRecentArticles(undefined, "pt-BR", undefined, 5, excludeSlugs);

    for (const slug of excludeSlugs) {
      expect(resolved.some((p) => p.slug === slug)).toBe(false);
    }

    const html = renderToStaticMarkup(
      <MostRecentArticlesSection excludeSlugs={excludeSlugs} />
    );
    for (const slug of excludeSlugs) {
      expect(html).not.toContain(`/blog/${slug}`);
    }
  });

  it("sorts articles in descending chronological order (newest first)", () => {
    const resolved = resolveMostRecentArticles();
    for (let i = 0; i < resolved.length - 1; i++) {
      const dateA = parseArticleDate(resolved[i]);
      const dateB = parseArticleDate(resolved[i + 1]);
      expect(dateA).toBeGreaterThanOrEqual(dateB);
    }
  });

  it("supports custom heading, custom description and showAllLink", () => {
    const customList = registryPosts.slice(0, 3);
    const html = renderToStaticMarkup(
      <MostRecentArticlesSection
        heading="Últimas Análises"
        description="Confira as novidades do mercado de trabalho."
        articles={customList}
        showAllLink={true}
      />
    );

    expect(html).toContain("Últimas Análises");
    expect(html).toContain("Confira as novidades do mercado de trabalho.");
    expect(html).toContain("/blog/recentes");
    expect(html).toContain("Ver arquivo completo →");
    expect(html).toContain(">01</span>");
    expect(html).toContain(">02</span>");
    expect(html).toContain(">03</span>");
    expect(html).not.toContain(">04</span>");
  });

  it("respects custom limit prop", () => {
    const resolved = resolveMostRecentArticles(undefined, "pt-BR", undefined, 3);
    expect(resolved.length).toBe(3);

    const html = renderToStaticMarkup(
      <MostRecentArticlesSection limit={2} />
    );
    expect(html).toContain(">01</span>");
    expect(html).toContain(">02</span>");
    expect(html).not.toContain(">03</span>");
  });

  it("returns null if articles array is empty", () => {
    const html = renderToStaticMarkup(
      <MostRecentArticlesSection articles={[]} />
    );

    expect(html).toBe("");
  });

  it("renders thumbnail images and publication date for articles", () => {
    const html = renderToStaticMarkup(<MostRecentArticlesSection />);

    expect(html).toContain("<img");
    expect(html).toContain("aspect-[16/10]");
    expect(html).toContain("<time");
  });

  it("filters only news posts when filterType is news and supports custom allHref", () => {
    const resolvedNews = resolveMostRecentArticles(undefined, "pt-BR", undefined, 5, undefined, "news");
    expect(resolvedNews.length).toBeGreaterThan(0);
    expect(resolvedNews.every((p) => p.type === "news")).toBe(true);

    const html = renderToStaticMarkup(
      <MostRecentArticlesSection
        filterType="news"
        badgeLabel="Tempo real"
        heading="Últimas notícias"
        showAllLink
        allHref="/noticias"
        allLabel="Ver todas as notícias →"
      />
    );

    expect(html).toContain("Tempo real");
    expect(html).toContain("Últimas notícias");
    expect(html).toContain('href="/noticias"');
    expect(html).toContain("Ver todas as notícias →");
  });

  it("renders Carregar mais button and slices to initialVisible when more articles exist", () => {
    const customList = registryPosts.slice(0, 10);
    const html = renderToStaticMarkup(
      <MostRecentArticlesSection
        articles={customList}
        limit={10}
        initialVisible={5}
        pageSize={5}
      />
    );

    expect(html).toContain("Carregar mais");
    expect(html).toContain(">05</span>");
    expect(html).not.toContain(">06</span>");
  });
});
