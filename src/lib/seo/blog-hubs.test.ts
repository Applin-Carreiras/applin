import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { getAllSitemapEntries as sitemap } from "@/lib/seo/sitemaps";
import { BLOG_HUBS, CLUSTER_TO_HUB } from "@/lib/editorial/hubs";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { getSeoRedirects } from "@/lib/seo/redirects";
import {
  BLOG_CATEGORY_FILTERS,
  normalizeCategoryQuery,
} from "@/lib/editorial/categories";
import { UNIFIED_BLOG_FAQ } from "@/lib/editorial/hubFaq";

describe("unified blog and hub redirects (Issues #137 e #140)", () => {
  it("has permanent 301 redirects for all 5 legacy hub routes pointing to /blog?categoria=...", () => {
    const redirects = getSeoRedirects();
    const legacyHubs = [
      { source: "/blog/curriculo", destination: "/?categoria=curriculo" },
      { source: "/blog/carreira", destination: "/?categoria=carreira" },
      { source: "/blog/emprego", destination: "/?categoria=emprego" },
      { source: "/blog/profissoes", destination: "/?categoria=profissoes" },
      { source: "/blog/mercado-de-trabalho", destination: "/?categoria=mercado-de-trabalho" },
    ];

    for (const legacy of legacyHubs) {
      const match = redirects.find((r) => r.source === legacy.source);
      expect(match).toBeDefined();
      expect(match?.destination).toBe(legacy.destination);
      expect(match?.statusCode).toBe(301);
    }
  });

  it("ensures legacy hub subdirectories are pruned from src/app/(pt)/(editorial)/blog", () => {
    const root = path.resolve(__dirname, "../../app/(pt)/(editorial)/blog");
    const legacyFolders = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

    for (const folder of legacyFolders) {
      expect(fs.existsSync(path.join(root, folder))).toBe(false);
    }
  });

  it("ensures sitemap includes canonical /blog and excludes 301 legacy hub URLs", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => String(entry.url));

    expect(urls).toContain("https://applin.com.br");
    expect(urls).not.toContain("https://applin.com.br/blog");

    for (const hub of ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"]) {
      expect(urls).not.toContain(`https://applin.com.br/blog/${hub}`);
    }
    expect(urls.some((url) => url.includes("/blog/topicos/"))).toBe(false);
  }, 15000);

  it("covers every published cluster and maps tags to semantic topic routes", () => {
    const ids = new Set(BLOG_HUBS.map((hub) => hub.id));
    for (const post of blogPostsFromRegistry.filter((post) => post.status === "published")) {
      expect(ids.has(CLUSTER_TO_HUB[post.cluster])).toBe(true);
    }

    const tagsSource = fs.readFileSync(
      path.resolve(__dirname, "../../components/blog/BlogTopicTags.tsx"),
      "utf8",
    );
    expect(tagsSource).not.toContain("<Link");
    expect(tagsSource).not.toContain("getTopicUrl");
    expect(tagsSource).not.toContain("/blog/topicos/");
  });

  it("structures accessible filter categories for the 4 persona axes", () => {
    expect(BLOG_CATEGORY_FILTERS.length).toBe(5);
    const filterIds = BLOG_CATEGORY_FILTERS.map((f) => f.id);
    expect(filterIds).toEqual([
      "todos",
      "oficios-praticos",
      "maturidade-45",
      "trabalho-informal",
      "whatsapp-abordagem",
    ]);

    // Normalização de queries legadas e novas
    expect(normalizeCategoryQuery("profissoes")).toBe("oficios-praticos");
    expect(normalizeCategoryQuery("carreira")).toBe("maturidade-45");
    expect(normalizeCategoryQuery("mercado-de-trabalho")).toBe("maturidade-45");
    expect(normalizeCategoryQuery("curriculo")).toBe("whatsapp-abordagem");
    expect(normalizeCategoryQuery("emprego")).toBe("whatsapp-abordagem");
    expect(normalizeCategoryQuery("oficios-praticos")).toBe("oficios-praticos");
    expect(normalizeCategoryQuery("maturidade-45")).toBe("maturidade-45");
    expect(normalizeCategoryQuery("trabalho-informal")).toBe("trabalho-informal");
    expect(normalizeCategoryQuery("whatsapp-abordagem")).toBe("whatsapp-abordagem");
    expect(normalizeCategoryQuery(null)).toBe("todos");
  });

  it("configures practical FAQs aligned with the mature persona in UNIFIED_BLOG_FAQ", () => {
    expect(UNIFIED_BLOG_FAQ.length).toBeGreaterThanOrEqual(4);
    for (const faq of UNIFIED_BLOG_FAQ) {
      expect(faq.question.trim().length).toBeGreaterThan(10);
      expect(faq.answer.trim().length).toBeGreaterThan(20);
    }
  });

  it("ensures all blog hubs have meta descriptions standardized between 140 and 160 characters", () => {
    for (const hub of BLOG_HUBS) {
      expect(hub.description.length).toBeGreaterThanOrEqual(140);
      expect(hub.description.length).toBeLessThanOrEqual(160);
    }
  });
});
