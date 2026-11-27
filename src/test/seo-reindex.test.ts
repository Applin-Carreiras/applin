import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  DEFAULT_LEADER_SLUGS,
  DEFAULT_STRUCTURAL_PATHS,
  DEFAULT_REVALIDATE_TAGS,
  runSeoReindex,
} from "../../scripts/seo-reindex.mjs";

describe("SEO Reindex Protocol (#149)", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
    vi.spyOn(console, "log").mockImplementation(() => {});
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("contains all 7 leader slugs from issue #148 consolidation", () => {
    expect(DEFAULT_LEADER_SLUGS).toHaveLength(7);
    expect(DEFAULT_LEADER_SLUGS).toContain("curriculo-para-eletricista");
    expect(DEFAULT_LEADER_SLUGS).toContain("como-colocar-trabalho-autonomo-no-curriculo");
    expect(DEFAULT_LEADER_SLUGS).toContain("curriculo-para-motorista");
    expect(DEFAULT_LEADER_SLUGS).toContain("como-enviar-curriculo-pelo-whatsapp");
    expect(DEFAULT_LEADER_SLUGS).toContain("como-resumir-muita-experiencia-no-curriculo");
    expect(DEFAULT_LEADER_SLUGS).toContain("curriculo-para-profissionais-acima-de-50-anos");
    expect(DEFAULT_LEADER_SLUGS).toContain("alternativa-ao-canva-para-curriculo-ats");
  });

  it("contains structural paths and default revalidate tags", () => {
    expect(DEFAULT_STRUCTURAL_PATHS).toEqual([
      "/",
      "/blog",
      "/noticias",
      "/sitemap.xml",
      "/news-sitemap.xml",
    ]);
    expect(DEFAULT_REVALIDATE_TAGS).toEqual(["blog-feed", "news-feed", "sitemap-news"]);
  });

  it("executes dry-run without external HTTP calls", async () => {
    const fetchMock = vi.fn();
    global.fetch = fetchMock;

    const result = await runSeoReindex({ dryRun: true });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.urls).toHaveLength(12);
    expect(result.urls).toContain("https://applin.com.br/sitemap.xml");
    expect(result.urls).toContain("https://applin.com.br/news-sitemap.xml");
    expect(result.urls).toContain("https://applin.com.br/noticias");
    expect(result.urls).toContain("https://applin.com.br/blog/curriculo-para-eletricista");
  });

  it("dispatches IndexNow and revalidation successfully", async () => {
    const fetchMock = vi.fn().mockImplementation((url) => {
      if (typeof url === "string" && url.includes("api.indexnow.org")) {
        return Promise.resolve(new Response(null, { status: 200 }));
      }
      return Promise.resolve(
        new Response(JSON.stringify({ revalidated: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        })
      );
    });
    global.fetch = fetchMock;

    const result = await runSeoReindex({
      dryRun: false,
      revalidate: true,
      targetEnv: "prod",
    });

    expect(result.indexNow?.success).toBe(true);
    expect(result.indexNow?.status).toBe(200);
    expect(result.revalidation).toHaveLength(1);
    expect(result.revalidation[0].base).toBe("https://applin.com.br");
    expect(fetchMock).toHaveBeenCalled();
  });
});
