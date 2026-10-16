import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import sitemap from "@/app/sitemap";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/lib/editorial/hubs";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { buildBlogEditorialHubMetadata, buildBlogHubStructuredData, getBlogHubPosts } from "@/app/(pt)/(editorial)/blog/HubRouteViews";

describe("indexable blog hubs", () => {
  it("has exactly five generated routes, indexable metadata and sitemap entries", async () => {
    expect(BLOG_HUBS).toHaveLength(5);
    const root = path.resolve(__dirname, "../../app/(pt)/(editorial)/blog");
    expect(BLOG_HUBS.filter((hub) => fs.existsSync(path.join(root, hub.id, "page.tsx")))).toHaveLength(5);
    for (const hub of BLOG_HUBS) {
      expect(buildBlogEditorialHubMetadata(hub.id).robots).toMatchObject({
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          "max-image-preview": "large",
          "max-snippet": -1,
        },
      });
    }
    const entries = await sitemap();
    const urls = entries.map((entry) => String(entry.url));
    expect(BLOG_HUBS.every((hub) => urls.includes(`https://applin.com.br${hub.path}`))).toBe(true);
    expect(urls.some((url) => url.includes("/blog/topicos/"))).toBe(false);
  }, 15000);

  it("covers every published cluster and points tags to semantic topic routes", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    const tagsSource = fs.readFileSync(path.resolve(__dirname, "../../components/blog/BlogTopicTags.tsx"), "utf8");
    expect(tagsSource).toContain("<Link");
    expect(tagsSource).toContain("getTopicUrl");
    expect(tagsSource).not.toContain("/blog/topicos/");
  });

  it("configures visible hub FAQs in the structured data", () => {
    for (const hub of BLOG_HUBS) {
      expect(hub.clusters.length).toBeGreaterThan(0);
      const graph = buildBlogHubStructuredData(hub.id, getBlogHubPosts(hub.id))["@graph"] as Array<{ "@type"?: string; mainEntity?: unknown[] }>;
      expect(graph.find((node) => node["@type"] === "CollectionPage")).toBeTruthy();
      expect(graph.find((node) => node["@type"] === "FAQPage")?.mainEntity?.length).toBeGreaterThan(hub.clusters.flatMap((cluster) => cluster.questions).length);
    }
  });

  it("delivers at least two coherent clusters per hub with complete metadata", () => {
    for (const hub of BLOG_HUBS) {
      expect(hub.clusters.length).toBeGreaterThanOrEqual(2);
      for (const cluster of hub.clusters) {
        expect(cluster.id).toBeTruthy();
        expect(cluster.title.trim().length).toBeGreaterThan(0);
        expect(cluster.description.trim().length).toBeGreaterThan(0);
        expect(cluster.questions.length).toBeGreaterThan(0);
        expect(CLUSTER_TO_HUB[cluster.id]).toBe(hub.id);
      }
    }
  });

  it("ensures all blog hubs have meta descriptions standardized between 140 and 160 characters", () => {
    for (const hub of BLOG_HUBS) {
      expect(hub.description.length).toBeGreaterThanOrEqual(140);
      expect(hub.description.length).toBeLessThanOrEqual(160);
    }
  });
});
