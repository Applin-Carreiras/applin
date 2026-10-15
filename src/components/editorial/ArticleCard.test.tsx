import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleCard from "./ArticleCard";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

describe("ArticleCard (Heading Hierarchy & Semantic SEO)", () => {
  const sampleArticle = blogPostsFromRegistry[0] as BlogRegistryPost;

  it("renders heading as h3 by default for backward compatibility", () => {
    const html = renderToStaticMarkup(<ArticleCard article={sampleArticle} />);
    expect(html).toContain("<h3");
    expect(html).not.toContain("<h2");
  });

  it("renders heading as h2 when headingLevel is explicitly h2", () => {
    const html = renderToStaticMarkup(
      <ArticleCard article={sampleArticle} headingLevel="h2" />
    );
    expect(html).toContain("<h2");
    expect(html).not.toContain("<h3");
  });

  it("renders heading as h3 when headingLevel is explicitly h3", () => {
    const html = renderToStaticMarkup(
      <ArticleCard article={sampleArticle} headingLevel="h3" />
    );
    expect(html).toContain("<h3");
    expect(html).not.toContain("<h2");
  });
});
