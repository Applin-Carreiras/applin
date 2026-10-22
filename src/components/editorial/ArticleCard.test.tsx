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

  it("configures responsive sizes attribute to prevent oversized image downloads (Issue #101)", () => {
    const articleWithCover: BlogRegistryPost = {
      ...sampleArticle,
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover.webp",
        coverAlt: "Capa do guia profissional em português",
      },
    };

    const html = renderToStaticMarkup(<ArticleCard article={articleWithCover} />);
    expect(html).toContain('sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"');
    expect(html).toContain('alt="Capa do guia profissional em português"');
  });

  it("provides fallback descriptive alt in Portuguese when coverAlt is not given", () => {
    const articleWithoutCoverAlt: BlogRegistryPost = {
      ...sampleArticle,
      title: "Como Fazer Currículo para Primeiro Emprego",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover.webp",
      },
    };

    const html = renderToStaticMarkup(<ArticleCard article={articleWithoutCoverAlt} />);
    expect(html).toContain('alt="Ilustração do artigo: Como Fazer Currículo para Primeiro Emprego"');
  });
});
