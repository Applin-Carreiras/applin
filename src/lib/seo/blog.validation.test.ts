import { describe, expect, it } from "vitest";
import { blogPostsFromRegistry, BLOG_ARTICLES } from "@/lib/editorial/registry";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/lib/editorial/hubs";
import { EDITORIAL_SECTIONS } from "@/lib/editorial/taxonomy";
import {
  buildBlogArticleMetadata,
  getBlogArticleOgImageUrl,
  getBlogBreadcrumb,
  getBlogPostUrl,
  getBlogPostUrlByArticleId,
  getRelatedBlogPosts,
} from "@/lib/seo/blog";
import { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { getSeoRedirects } from "@/lib/seo/redirects";
import { isNoindexSlug } from "@/lib/seo/noindex";

const published = blogPostsFromRegistry.filter(
  (post) => post.status === "published",
);
describe("blog editorial integrity", () => {
  it("preserves article URLs, relationships and primary topic data", () => {
    const slugs = new Set<string>();
    const ids = new Set<string>(
      blogPostsFromRegistry.map((post) => post.articleId),
    );
    for (const post of published) {
      expect(slugs.has(post.slug)).toBe(false);
      slugs.add(post.slug);
      expect(post.relatedArticleIds.every((id) => ids.has(id))).toBe(true);
      expect(post.primaryTopicId.trim()).not.toBe("");
      expect(post.tags.length).toBeGreaterThan(0);
      expect(
        getBlogPostUrlByArticleId(
          post.articleId as Parameters<typeof getBlogPostUrlByArticleId>[0],
        ),
      ).toBe(getBlogPostUrl(post as Parameters<typeof getBlogPostUrl>[0]));
    }
    expect(
      getBlogPostUrlByArticleId(
        "article-inexistente" as unknown as Parameters<
          typeof getBlogPostUrlByArticleId
        >[0],
      ),
    ).toBeUndefined();
  });
  it("resolves news URLs by the stable published section", () => {
    expect(
      getBlogPostUrl({
        locale: "pt-BR",
        slug: "novo-caged",
        type: "news",
        section: "mercado-e-dados",
        publishedSection: "mercado-e-dados",
      }),
    ).toBe("/noticias/mercado-e-dados/novo-caged");
  });
  it("has exactly five hubs and no article without a hub", () => {
    expect(BLOG_HUBS).toHaveLength(5);
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of published)
      expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
  });

  it("keeps hub shortcuts mapped to published registry articles", () => {
    const publishedKeys = new Set(
      published.flatMap((post) => [post.articleId, post.slug]),
    );

    for (const hub of BLOG_HUBS) {
      for (const articleId of hub.shortcutArticleIds) {
        expect(
          publishedKeys.has(articleId),
          `Hub '${hub.id}' references unpublished shortcut '${articleId}'`,
        ).toBe(true);
      }
    }
  });
  it("keeps visual and JSON-LD breadcrumbs on the same hub", () => {
    for (const post of published) {
      const breadcrumb = getBlogBreadcrumb(post);
      const graph = buildBlogPostingStructuredData(post)["@graph"] as Array<{
        "@type"?: string;
        itemListElement?: Array<{ item: string }>;
      }>;
      const structured = graph.find(
        (node) => node["@type"] === "BreadcrumbList",
      )!;
      expect(breadcrumb.href).toBe(
        `${structured.itemListElement![1].item}`.replace(
          "https://applin.com.br",
          "",
        ),
      );
      expect(EDITORIAL_SECTIONS.some((section) =>
        section.label === breadcrumb.label && `/${section.slug}` === breadcrumb.href,
      )).toBe(true);
    }
  });
  it("keeps article metadata and OG image URLs canonical", () => {
    for (const post of published) {
      const metadata = buildBlogArticleMetadata(post);
      expect(String(metadata.alternates?.canonical)).toBe(
        `https://applin.com.br${getBlogPostUrl(post)}`,
      );
      if (isNoindexSlug(post.slug)) {
        expect(metadata.robots).toMatchObject({ index: false, follow: true });
      } else {
        expect(metadata.robots).toMatchObject({ index: true, follow: true });
      }
      const ogImages = metadata.openGraph?.images as Array<{ alt?: string }>;
      expect(ogImages?.[0]?.alt).toBe(post.media?.coverAlt || post.title);
    }
    const withCover = published.find((post) => post.media?.coverHorizontal);
    if (withCover) {
      const graph = buildBlogPostingStructuredData(withCover)[
        "@graph"
      ] as Array<{
        "@type"?: string;
        image?: { url: string } | Array<{ url: string }>;
      }>;
      const image = graph.find((node) => node["@type"] === "BlogPosting")?.image;
      const imageUrl = Array.isArray(image) ? image[0]?.url : image?.url;
      expect(
        imageUrl,
      ).toBe(getBlogArticleOgImageUrl(withCover));
    }
  });
  it("does not conflict with public article redirects", () => {
    const slugs = new Set(published.map((post) => post.slug));
    for (const redirect of getSeoRedirects().filter((item) =>
      /^\/blog\/[^/]+$/.test(item.source),
    ))
      expect(slugs.has(redirect.source.slice(6))).toBe(false);
  });

  it("validates that all registry articles are defined and contain valid translations", () => {
    expect(BLOG_ARTICLES.length).toBeGreaterThan(0);
    for (const article of BLOG_ARTICLES) {
      expect(
        article,
        "BLOG_ARTICLES must not contain undefined or null elements",
      ).toBeDefined();
      expect(
        article.articleId,
        "Article in BLOG_ARTICLES must have a valid string articleId",
      ).toBeTypeOf("string");
      expect(
        article.translations,
        `Article '${article.articleId}' must define a translations dictionary`,
      ).toBeDefined();
      expect(
        typeof article.translations,
        `Article '${article.articleId}' translations must be an object`,
      ).toBe("object");
      expect(
        article.translations["pt-BR"],
        `Article '${article.articleId}' must have pt-BR translation`,
      ).toBeDefined();
    }
  });

  it("ensures blogPostsFromRegistry gracefully filters out malformed or missing manifests without throwing", () => {
    expect(Array.isArray(blogPostsFromRegistry)).toBe(true);
    for (const post of blogPostsFromRegistry) {
      expect(post.articleId).toBeDefined();
      expect(post.slug).toBeDefined();
      expect(post.locale).toBe("pt-BR");
    }
  });

  it("getRelatedBlogPosts returns up to 3 posts with automatic cluster fallback", () => {
    const samplePost = published[0]!;
    const related = getRelatedBlogPosts(samplePost);

    expect(related.length).toBeLessThanOrEqual(3);
    expect(related.length).toBeGreaterThan(0);
    expect(related.some((p) => p.articleId === samplePost.articleId)).toBe(false);
    expect(related.every((p) => p.status === "published")).toBe(true);

    const simulatedPost: typeof samplePost = {
      ...samplePost,
      relatedArticleIds: [],
    };
    const fallbackRelated = getRelatedBlogPosts(simulatedPost);
    expect(fallbackRelated.length).toBeGreaterThan(0);
    expect(fallbackRelated.length).toBeLessThanOrEqual(3);
    expect(fallbackRelated.some((p) => p.articleId === samplePost.articleId)).toBe(false);
    expect(fallbackRelated.every((p) => p.status === "published")).toBe(true);
  });
});
