import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import HeroFeatureSection from "./HeroFeatureSection";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

describe("HeroFeatureSection (Responsive Sizes & Semantic Alt)", () => {
  const sampleArticle = blogPostsFromRegistry[0] as BlogRegistryPost;

  it("returns null when featured article is null", () => {
    const html = renderToStaticMarkup(<HeroFeatureSection featured={null} />);
    expect(html).toBe("");
  });

  it("configures responsive sizes attribute (66vw desktop, 100vw mobile) for hero banner (Issue #101)", () => {
    const featuredWithCover: BlogRegistryPost = {
      ...sampleArticle,
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/hero.webp",
        coverAlt: "Visão executiva do modelo de currículo moderno",
      },
    };

    const html = renderToStaticMarkup(<HeroFeatureSection featured={featuredWithCover} />);
    expect(html).toContain('sizes="(min-width: 1024px) 66vw, 100vw"');
    expect(html).toContain('alt="Visão executiva do modelo de currículo moderno"');
  });

  it("provides fallback descriptive alt in Portuguese when coverAlt is omitted", () => {
    const featuredWithoutCoverAlt: BlogRegistryPost = {
      ...sampleArticle,
      title: "Guia Completo de Transição de Carreira aos 40",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/hero.webp",
      },
    };

    const html = renderToStaticMarkup(<HeroFeatureSection featured={featuredWithoutCoverAlt} />);
    expect(html).toContain('alt="Ilustração do artigo de destaque: Guia Completo de Transição de Carreira aos 40"');
  });
});
