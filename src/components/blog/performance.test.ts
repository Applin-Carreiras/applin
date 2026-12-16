import fs from "node:fs";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { getAllSitemapEntries as sitemap } from "@/lib/seo/sitemaps";
import * as articleService from "@/lib/editorial/articleService";
import * as podcastCatalog from "@/lib/editorial/applinLePodcasts";
import * as profissoesModule from "@/lib/editorial/profissoes";
import * as cdnStore from "@/lib/editorial/cdnStore";
import * as dynamoWebStories from "@/lib/db/dynamoWebStories";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { isNoindexSlug } from "@/lib/seo/noindex";

describe("blog performance safeguards", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps the article TOC server-generated and avoids DOM heading discovery", () => {
    const toc = fs.readFileSync(path.resolve(__dirname, "BlogTableOfContents.tsx"), "utf8");
    const layout = fs.readFileSync(path.resolve(__dirname, "BlogArticleLayout.tsx"), "utf8");
    expect(toc).not.toContain("document.querySelectorAll");
    expect(layout).toContain("getBlogArticleToc(post.articleId)");
    expect(layout).toContain("BlogArticleContent");
    expect(layout).toContain("items={tocItems}");
  });

  it("uses optimized lazy images for related posts and preserves their links", () => {
    const source = fs.readFileSync(path.resolve(__dirname, "RelatedBlogPosts.tsx"), "utf8");
    expect(source).toContain('import Image from "next/image"');
    expect(source).toContain('loading="lazy"');
    expect(source).not.toMatch(/<img\b/);
    const posts = blogPostsFromRegistry.filter((post) => post.status === "published");
    expect(posts.length).toBeGreaterThan(0);
    expect(posts.every((post) => post.slug && post.articleId)).toBe(true);
  });

  it("includes every published article in the sitemap", async () => {
    vi.spyOn(articleService, "fetchRemoteArticlesList").mockResolvedValue([]);
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue([]);
    vi.spyOn(profissoesModule, "fetchProfissoesManifest").mockResolvedValue(null);
    vi.spyOn(cdnStore, "fetchCdnWebStoriesIndex").mockResolvedValue(null);
    vi.spyOn(dynamoWebStories, "listWebStoriesFromDynamo").mockResolvedValue([]);

    const entries = await sitemap();
    const urls = new Set(entries.map((entry) => entry.url));
    const missing = blogPostsFromRegistry
      .filter((post) => post.status === "published" && post.type !== "news" && !isNoindexSlug(post.slug))
      .filter((post) => !urls.has(`https://applin.com.br${getBlogPostUrl(post)}`));
    expect(missing).toEqual([]);
  });
});
