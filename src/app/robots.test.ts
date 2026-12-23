import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it, expect } from "vitest";

const robotsTxt = readFileSync(path.join(process.cwd(), "public/robots.txt"), "utf8");

describe("Robots.txt Rules (public/robots.txt)", () => {
  it("allows general crawling while disallowing private/API endpoints", () => {
    expect(robotsTxt).toContain("Sitemap: https://applin.com.br/sitemap.xml");
    expect(robotsTxt).toContain("Sitemap: https://applin.com.br/news-sitemap.xml");
    expect(robotsTxt).toContain("User-Agent: *\nAllow: /");
    expect(robotsTxt).toContain("Disallow: /api/");
    expect(robotsTxt).toContain("Disallow: /checkout/");
    expect(robotsTxt).toContain("Disallow: /v1/");
    expect(robotsTxt).toContain("Disallow: /drafts/");
    expect(robotsTxt).toContain("Disallow: /*/opengraph-image");
  });

  it("explicitly allows AI search and crawler bots for GEO readiness", () => {
    for (const bot of [
      "Googlebot",
      "Bingbot",
      "Bravebot",
      "OAI-SearchBot",
      "GPTBot",
      "PerplexityBot",
      "ClaudeBot",
      "Claude-SearchBot",
      "Claude-User",
    ]) {
      expect(robotsTxt).toContain(`User-Agent: ${bot}`);
    }
  });
});
