import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import ArticleContinueReadingCard, {
  resolveNextArticleInSection,
} from "./ArticleContinueReadingCard";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import type { BlogPost } from "@/lib/seo/blog";

const publishedGuides = (blogPostsFromRegistry as readonly BlogPost[]).filter(
  (p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news",
);

describe("ArticleContinueReadingCard", () => {
  it("selects a published guide from the same editorial section excluding currentSlug", () => {
    const current = publishedGuides.find((p) => p.slug === "curriculo-para-porteiro")!;
    const next = resolveNextArticleInSection(current, publishedGuides);

    expect(next).not.toBeNull();
    expect(next!.slug).not.toBe(current.slug);
    expect(next!.section).toBe(current.section);
  });

  it("renders clean continue reading callout without extra heading tags", () => {
    const current = publishedGuides[0]!;
    const html = renderToStaticMarkup(
      <ArticleContinueReadingCard currentPost={current} livePosts={publishedGuides} />,
    );

    expect(html).toContain('aria-label="Continue lendo"');
    expect(html).toContain("Continue lendo em ");
    expect(html).not.toMatch(/<h[1-6]\b/);
  });
});
