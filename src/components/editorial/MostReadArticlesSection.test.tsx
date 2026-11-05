import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MostReadArticlesSection, { resolveMostReadArticles } from "./MostReadArticlesSection";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

const registryPosts = blogPostsFromRegistry as readonly BlogPost[];

describe("MostReadArticlesSection (Benchmark G1)", () => {
  it("renders top 5 most read articles with 01-05 large numbers and links", () => {
    const html = renderToStaticMarkup(
      <MostReadArticlesSection />
    );

    expect(html).toContain('id="most-read-heading"');
    expect(html).toContain("Mais lidos no Applin");
    expect(html).toContain("Em alta");
    expect(html).toContain("01");
    expect(html).toContain("02");
    expect(html).toContain("03");
    expect(html).toContain("04");
    expect(html).toContain("05");
    expect(html).toContain("/blog/");
  });

  it("excludes currentSlug from the resolved articles to avoid recommending current post", () => {
    const currentSlug: BlogPostSlug = "curriculo-com-ia";
    const resolved = resolveMostReadArticles(currentSlug);

    expect(resolved.length).toBeLessThanOrEqual(5);
    expect(resolved.some((p) => p.slug === currentSlug)).toBe(false);

    const html = renderToStaticMarkup(
      <MostReadArticlesSection currentSlug={currentSlug} />
    );
    const forbiddenTarget = `/blog/${currentSlug}`;
    expect(html).not.toContain(forbiddenTarget);
  });

  it("supports custom heading and custom articles prop", () => {
    const customList = registryPosts.slice(0, 3);
    const html = renderToStaticMarkup(
      <MostReadArticlesSection
        heading="Destaques Populares"
        articles={customList}
      />
    );

    expect(html).toContain("Destaques Populares");
    expect(html).toContain(">01</span>");
    expect(html).toContain(">02</span>");
    expect(html).toContain(">03</span>");
    expect(html).not.toContain(">04</span>");
  });

  it("returns null if articles array is empty", () => {
    const html = renderToStaticMarkup(
      <MostReadArticlesSection articles={[]} />
    );

    expect(html).toBe("");
  });

  it("renders thumbnail images for articles with media (Benchmark G1 layout)", () => {
    const html = renderToStaticMarkup(
      <MostReadArticlesSection />
    );

    expect(html).toContain("<img");
    expect(html).toContain("aspect-[16/10]");
  });
});
