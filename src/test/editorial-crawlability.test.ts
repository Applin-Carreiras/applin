import { describe, expect, it } from "vitest";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  paginateItems,
  POSTS_PER_PAGE_RECENTES,
  POSTS_PER_PAGE_HUB,
  POSTS_PER_PAGE_AUTHOR,
} from "@/lib/editorial/pagination";
import { BLOG_HUBS } from "@/lib/editorial/hubs";
import { getBlogHubPosts } from "@/app/(pt)/(editorial)/blog/HubRouteViews";
import { getBlogPostsByAuthor, getBlogAuthors, getBlogAuthorSlug } from "@/lib/seo/blog";
import { EDITORIAL_AUTHORS } from "@/lib/editorial/authors";

describe("Editorial crawlability & pagination integrity (Issue #7)", () => {
  const publishedArticles = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (post) => post.status === "published" && post.locale === "pt-BR" && post.type !== "news"
  );

  it("guarantees 100% of published articles are reachable via paginated recent archive", () => {
    expect(publishedArticles.length).toBeGreaterThan(0);

    const { totalPages } = paginateItems(
      publishedArticles,
      1,
      POSTS_PER_PAGE_RECENTES
    );

    const reachableSlugs = new Set<string>();

    for (let page = 1; page <= totalPages; page++) {
      const { items } = paginateItems(
        publishedArticles,
        page,
        POSTS_PER_PAGE_RECENTES
      );
      expect(items.length).toBeLessThanOrEqual(POSTS_PER_PAGE_RECENTES);
      for (const item of items) {
        reachableSlugs.add(item.slug);
      }
    }

    // Zero órfãos de navegação: todo artigo publicado está em alguma página do arquivo de recentes
    for (const article of publishedArticles) {
      expect(reachableSlugs.has(article.slug)).toBe(true);
    }
    expect(reachableSlugs.size).toBe(publishedArticles.length);
  });

  it("guarantees all hub articles are reachable through hub pages and paginated subroutes", () => {
    for (const hub of BLOG_HUBS) {
      const hubArticles = getBlogHubPosts(hub.id);
      if (hubArticles.length === 0) continue;

      const { totalPages } = paginateItems(hubArticles, 1, POSTS_PER_PAGE_HUB);
      const hubReachableSlugs = new Set<string>();

      for (let page = 1; page <= totalPages; page++) {
        const { items } = paginateItems(hubArticles, page, POSTS_PER_PAGE_HUB);
        for (const item of items) {
          hubReachableSlugs.add(item.slug);
        }
      }

      for (const article of hubArticles) {
        expect(hubReachableSlugs.has(article.slug)).toBe(true);
      }
    }
  });

  it("guarantees all author articles are reachable through author pages and pagination", () => {
    const authorSlugs = [
      ...new Set([
        ...getBlogAuthors().map((a) => getBlogAuthorSlug(a)),
        ...EDITORIAL_AUTHORS.map((a) => a.slug),
      ]),
    ];

    for (const authorSlug of authorSlugs) {
      const authorPosts = getBlogPostsByAuthor(authorSlug);
      if (authorPosts.length === 0) continue;

      const { totalPages } = paginateItems(authorPosts, 1, POSTS_PER_PAGE_AUTHOR);
      const authorReachableSlugs = new Set<string>();

      for (let page = 1; page <= totalPages; page++) {
        const { items } = paginateItems(authorPosts, page, POSTS_PER_PAGE_AUTHOR);
        for (const item of items) {
          authorReachableSlugs.add(item.slug);
        }
      }

      for (const post of authorPosts) {
        expect(authorReachableSlugs.has(post.slug)).toBe(true);
      }
    }
  });

  it("enforces bounded list sizes per page avoiding link-dumping in pillar and hub pages", () => {
    expect(POSTS_PER_PAGE_RECENTES).toBeLessThanOrEqual(12);
    expect(POSTS_PER_PAGE_HUB).toBeLessThanOrEqual(8);
    expect(POSTS_PER_PAGE_AUTHOR).toBeLessThanOrEqual(12);
  });
});
