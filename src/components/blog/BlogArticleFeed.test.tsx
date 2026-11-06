import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogArticleFeed from "./BlogArticleFeed";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

describe("BlogArticleFeed (Progressive Load More & SEO Fallback)", () => {
  const publishedArticles = blogPostsFromRegistry.filter(
    (p) => p.status === "published"
  ) as BlogRegistryPost[];

  it("renders initial slice with load more button and no progress clutter", () => {
    const html = renderToStaticMarkup(
      <BlogArticleFeed
        articles={publishedArticles}
        initialVisible={12}
        pageSize={12}
        currentCategory="oficios-praticos"
      />
    );

    expect(html).toContain("Carregar mais");
    expect(html).not.toContain("Exibindo");
    expect(html).not.toContain('role="progressbar"');
  });

  it("renders noscript semantic fallback link for crawlers without JavaScript", () => {
    const html = renderToStaticMarkup(
      <BlogArticleFeed
        articles={publishedArticles}
        initialVisible={12}
        pageSize={12}
        currentCategory="oficios-praticos"
      />
    );

    expect(html).toContain("<noscript>");
    expect(html).toContain('href="/blog?categoria=oficios-praticos&amp;pagina=2"');
    expect(html).toContain("Página seguinte");
  });

  it("renders friendly empty message when no articles match", () => {
    const html = renderToStaticMarkup(
      <BlogArticleFeed
        articles={[]}
        initialVisible={12}
        pageSize={12}
      />
    );

    expect(html).toContain("Nenhum guia encontrado para esta categoria no momento.");
  });

  it("renders end of list message when all articles are displayed", () => {
    const subset = publishedArticles.slice(0, 10);
    const html = renderToStaticMarkup(
      <BlogArticleFeed
        articles={subset}
        initialVisible={10}
        pageSize={12}
      />
    );

    expect(html).not.toContain("Carregar mais");
  });
});
