import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAllSitemapEntries as sitemap } from "@/lib/seo/sitemaps";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { isNoindexSlug } from "@/lib/seo/noindex";

describe("blog performance safeguards", () => {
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
    const entries = await sitemap();
    const urls = new Set(entries.map((entry) => entry.url));
    const missing = blogPostsFromRegistry
      .filter((post) => post.status === "published" && post.type !== "news" && !isNoindexSlug(post.slug))
      .filter((post) => !urls.has(`https://applin.com.br${getBlogPostUrl(post)}`));
    expect(missing).toEqual([]);
  });
});
