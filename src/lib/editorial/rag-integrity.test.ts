import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

describe("Blog RAG & Registry Content Integrity", () => {
  const blogDir = path.resolve(__dirname, "../../content/blog");

  it("ensures all published posts have required RAG metadata for embeddings", () => {
    for (const post of blogPostsFromRegistry.filter(
      (p) => p.status === "published",
    )) {
      expect(post.articleId).toBeDefined();
      expect(post.articleId.trim().length).toBeGreaterThan(0);
      expect(post.title).toBeDefined();
      expect(post.slug).toBeDefined();
      expect(post.excerpt).toBeDefined();
      expect(post.excerpt.trim().length).toBeGreaterThan(0);
      expect(post.primaryTopicId).toBeDefined();
      expect(post.cluster).toBeDefined();
      expect(post.category).toBeDefined();
    }
  });

  it("ensures all blog articles in registry have valid and unique identifiers", () => {
    if (fs.existsSync(blogDir)) {
      const entries = fs.readdirSync(blogDir, { withFileTypes: true });
      const articleDirs = entries
        .filter(
          (e) =>
            e.isDirectory() &&
            fs.existsSync(path.join(blogDir, e.name, "article.ast.json")),
        )
        .map((e) => e.name);

      const registeredIds = new Set(
        blogPostsFromRegistry.map((p) => p.articleId),
      );
      for (const dirName of articleDirs) {
        expect(
          registeredIds.has(
            dirName as unknown as Parameters<typeof registeredIds.has>[0],
          ),
          `Directory '${dirName}' has an article.ast.json but is not registered. Run 'npm run blog:sync'.`,
        ).toBe(true);
      }
    } else {
      // In remote-first architecture, blog content is served via API/PostgreSQL
      expect(blogPostsFromRegistry.length).toBeGreaterThan(0);
      const registeredIds = new Set<string>();
      for (const post of blogPostsFromRegistry) {
        expect(post.articleId).toBeDefined();
        expect(registeredIds.has(post.articleId)).toBe(false);
        registeredIds.add(post.articleId);
      }
    }
  });

  it("guarantees no duplicate slugs exist in the editorial registry", () => {
    const slugs = new Set<string>();
    for (const post of blogPostsFromRegistry) {
      expect(
        slugs.has(post.slug),
        `Duplicate slug '${post.slug}' detected in editorial registry!`,
      ).toBe(false);
      slugs.add(post.slug);
    }
  });
});
