import { describe, expect, it, vi } from "vitest";
import {
  parseCliArgs,
  extractUrlsFromSitemap,
  normalizeUrlOrigin,
  extractSlugsFromRegistry,
  collectFallbackUrls,
  resolveWarmupUrls,
  warmUrl,
  warmUrlsWithConcurrency,
  STATIC_FALLBACK_ROUTES,
} from "../../scripts/warm-cache.mjs";

describe("Cache Warmer - CLI & Parsing (Issue #71)", () => {
  it("uses default values when no CLI arguments are supplied", () => {
    const args = parseCliArgs([]);
    expect(args.baseUrl).toBe(process.env.NEXT_PUBLIC_SITE_URL || "https://applin.com.br");
    expect(args.concurrency).toBe(4);
    expect(args.dryRun).toBe(false);
  });

  it("parses CLI flags correctly and normalizes baseUrl trailing slashes", () => {
    const args = parseCliArgs([
      "--base-url",
      "https://custom-domain.com.br/",
      "--concurrency",
      "8",
      "--dry-run",
    ]);

    expect(args.baseUrl).toBe("https://custom-domain.com.br");
    expect(args.concurrency).toBe(8);
    expect(args.dryRun).toBe(true);
  });

  it("supports --base-url=value and --concurrency=value syntax", () => {
    const args = parseCliArgs([
      "--base-url=http://localhost:3000///",
      "--concurrency=2",
    ]);

    expect(args.baseUrl).toBe("http://localhost:3000");
    expect(args.concurrency).toBe(2);
    expect(args.dryRun).toBe(false);
  });
});

describe("Cache Warmer - Sitemap XML URL Extraction", () => {
  it("extracts unique URLs from simulated sitemap XML", () => {
    const sampleXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://applin.com.br</loc>
    <lastmod>2026-10-15T00:00:00.000Z</lastmod>
  </url>
  <url>
    <loc>https://applin.com.br/blog</loc>
  </url>
  <url>
    <loc>https://applin.com.br/blog/curriculo-ats-o-que-e</loc>
  </url>
  <url>
    <!-- URL duplicada para testar deduplicação -->
    <loc>https://applin.com.br/blog</loc>
  </url>
</urlset>`;

    const urls = extractUrlsFromSitemap(sampleXml);
    expect(urls).toEqual([
      "https://applin.com.br",
      "https://applin.com.br/blog",
      "https://applin.com.br/blog/curriculo-ats-o-que-e",
    ]);
  });

  it("returns empty array when XML is empty, null or lacks <loc> tags", () => {
    expect(extractUrlsFromSitemap("")).toEqual([]);
    expect(extractUrlsFromSitemap(null as unknown as string)).toEqual([]);
    expect(extractUrlsFromSitemap("<xml><other>data</other></xml>")).toEqual([]);
  });

  it("normalizes URL origin to the requested target baseUrl", () => {
    const originNormalized = normalizeUrlOrigin(
      "https://applin.com.br/blog/artigo-exemplo",
      "http://localhost:3000"
    );
    expect(originNormalized).toBe("http://localhost:3000/blog/artigo-exemplo");
  });
});

describe("Cache Warmer - Deterministic Fallback & Registry Extraction", () => {
  it("extracts slugs from registry file content", () => {
    const mockRegistry = `
      export const BLOG_ARTICLES = [
        { "translations": { "pt-BR": { "slug": "curriculo-com-ia" } } },
        { "translations": { "pt-BR": { "slug": "primeiro-emprego-guia" } } }
      ];
    `;

    const slugs = extractSlugsFromRegistry(mockRegistry);
    expect(slugs).toContain("curriculo-com-ia");
    expect(slugs).toContain("primeiro-emprego-guia");
    expect(slugs.length).toBe(2);
  });

  it("collects deterministic fallback URLs including static routes and career hubs", () => {
    const fallbackUrls = collectFallbackUrls("https://applin.com.br");

    // Deve conter todas as rotas estáticas e hubs essenciais
    for (const route of STATIC_FALLBACK_ROUTES) {
      expect(fallbackUrls).toContain(`https://applin.com.br${route}`);
    }

    // Deve conter rotas essenciais de governança e hubs de carreira
    expect(fallbackUrls).toContain("https://applin.com.br/");
    expect(fallbackUrls).toContain("https://applin.com.br/blog");
    expect(fallbackUrls).toContain("https://applin.com.br/blog/recentes");
    expect(fallbackUrls).toContain("https://applin.com.br/termos");
    expect(fallbackUrls).toContain("https://applin.com.br/privacidade");
    expect(fallbackUrls).toContain("https://applin.com.br/blog/curriculo");
    expect(fallbackUrls).toContain("https://applin.com.br/blog/carreira");
    expect(fallbackUrls).toContain("https://applin.com.br/blog/emprego");

    // Deve conter artigos do registry.generated.ts
    const sampleArticleUrl = "https://applin.com.br/blog/curriculo-auxiliar-administrativo";
    expect(fallbackUrls).toContain(sampleArticleUrl);
    expect(fallbackUrls.length).toBeGreaterThan(30);
  });
});

describe("Cache Warmer - URL Resolution (Sitemap vs Fallback)", () => {
  it("resolves URLs from sitemap when HTTP fetch succeeds", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      text: async () => `
        <urlset>
          <url><loc>https://applin.com.br/rota-sitemap-1</loc></url>
          <url><loc>https://applin.com.br/rota-sitemap-2</loc></url>
        </urlset>
      `,
    });

    const result = await resolveWarmupUrls("https://applin.com.br", {
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    expect(result.source).toBe("sitemap");
    expect(result.urls).toEqual([
      "https://applin.com.br/rota-sitemap-1",
      "https://applin.com.br/rota-sitemap-2",
    ]);
  });

  it("falls back to deterministic URLs when sitemap fetch fails", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("Connection refused"));

    const result = await resolveWarmupUrls("https://applin.com.br", {
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    expect(result.source).toBe("fallback");
    expect(result.urls.length).toBeGreaterThan(10);
    expect(result.urls).toContain("https://applin.com.br/blog");
  });
});

describe("Cache Warmer - Concurrency Pool & Request Execution", () => {
  it("executes warmUrl with correct headers and success status", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      status: 200,
      arrayBuffer: async () => new ArrayBuffer(0),
    });

    const res = await warmUrl("https://applin.com.br/blog", {
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    expect(mockFetch).toHaveBeenCalledWith(
      "https://applin.com.br/blog",
      expect.objectContaining({
        method: "GET",
        headers: {
          "User-Agent": "Applin-Cache-Warmer/1.0",
          Accept: "text/html",
        },
      })
    );
    expect(res.success).toBe(true);
    expect(res.status).toBe(200);
    expect(res.durationMs).toBeGreaterThanOrEqual(0);
  });

  it("handles fetch errors gracefully in warmUrl", async () => {
    const mockFetch = vi.fn().mockRejectedValue(new Error("Network timeout"));

    const res = await warmUrl("https://applin.com.br/rota-falha", {
      fetchFn: mockFetch as unknown as typeof fetch,
    });

    expect(res.success).toBe(false);
    expect(res.status).toBe(0);
    expect(res.error).toBe("Network timeout");
  });

  it("executes warmUrlsWithConcurrency within the specified concurrency pool", async () => {
    let currentInFlight = 0;
    let maxInFlightObserved = 0;

    const urls = [
      "https://applin.com.br/1",
      "https://applin.com.br/2",
      "https://applin.com.br/3",
      "https://applin.com.br/4",
      "https://applin.com.br/5",
      "https://applin.com.br/6",
    ];

    const mockWarmUrl = vi.fn().mockImplementation(async (url: string) => {
      currentInFlight++;
      maxInFlightObserved = Math.max(maxInFlightObserved, currentInFlight);
      // Simula latência de rede
      await new Promise((resolve) => setTimeout(resolve, 10));
      currentInFlight--;
      return {
        url,
        status: 200,
        durationMs: 10,
        success: true,
        error: null,
      };
    });

    const progressCalls: number[] = [];
    const results = await warmUrlsWithConcurrency(urls, 3, {
      warmUrlFn: mockWarmUrl,
      onProgress: (_res: unknown, current: number) => {
        progressCalls.push(current);
      },
    });

    expect(results.length).toBe(6);
    expect(results.every((r) => r.success)).toBe(true);
    expect(maxInFlightObserved).toBeLessThanOrEqual(3);
    expect(progressCalls.length).toBe(6);
  });
});
