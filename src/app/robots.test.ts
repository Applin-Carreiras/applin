import { describe, it, expect } from "vitest";
import robots from "./robots";

describe("Robots.txt Rules (robots.ts)", () => {
  it("allows general crawling while disallowing private/API endpoints", () => {
    const config = robots();

    expect(config.sitemap).toEqual([
      "https://applin.com.br/sitemap.xml",
      "https://applin.com.br/news-sitemap.xml",
    ]);

    const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
    expect(rules.userAgent).toBe("*");
    expect(rules.allow).toBe("/");

    const disallowList = Array.isArray(rules.disallow)
      ? rules.disallow
      : [rules.disallow];

    expect(disallowList).toContain("/api/");
    expect(disallowList).toContain("/checkout/");
    expect(disallowList).toContain("/v1/");
    expect(disallowList).toContain("/drafts/");
    expect(disallowList).toContain("/*/opengraph-image");
  });

  it("explicitly allows AI search and crawler bots for GEO readiness with safe disallow mirroring", () => {
    const config = robots();
    const rulesList = Array.isArray(config.rules) ? config.rules : [config.rules];
    const aiRule = rulesList.find(
      (r) => Array.isArray(r.userAgent) && r.userAgent.includes("OAI-SearchBot")
    );

    expect(aiRule).toBeDefined();
    expect(aiRule?.allow).toBe("/");
    expect(aiRule?.disallow).toEqual([
      "/api/",
      "/checkout/",
      "/v1/",
      "/drafts/",
      "/*/opengraph-image",
    ]);
    expect(aiRule?.userAgent).toEqual(
      expect.arrayContaining([
        "Googlebot",
        "Bingbot",
        "Bravebot",
        "OAI-SearchBot",
        "GPTBot",
        "PerplexityBot",
        "ClaudeBot",
        "Claude-SearchBot",
        "Claude-User",
      ])
    );
  });

  it("disallows all crawlers and omits sitemaps in staging environment", () => {
    const prev = process.env.NEXT_PUBLIC_APP_ENV;
    process.env.NEXT_PUBLIC_APP_ENV = "staging";
    try {
      const config = robots();
      expect(config.sitemap).toBeUndefined();
      const rules = Array.isArray(config.rules) ? config.rules[0] : config.rules;
      expect(rules.userAgent).toBe("*");
      expect(rules.disallow).toBe("/");
    } finally {
      if (prev === undefined) {
        delete process.env.NEXT_PUBLIC_APP_ENV;
      } else {
        process.env.NEXT_PUBLIC_APP_ENV = prev;
      }
    }
  });
});
