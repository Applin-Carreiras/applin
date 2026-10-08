import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  fetchRemoteArticlesList,
  fetchRemoteArticleData,
  publishRemoteArticle,
} from "@/lib/editorial/articleService";
import { metadata as draftsHubMetadata } from "./page";
import { generateMetadata as generateDraftPreviewMetadata } from "./[slug]/page";
import { getDraftsSecret } from "@/lib/editorial/draftGuard";

// Mock next/navigation
vi.mock("next/navigation", () => ({
  notFound: vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

// Mock next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({
    get: vi.fn(() => undefined),
    set: vi.fn(),
    delete: vi.fn(),
  })),
}));

describe("Editorial Drafts Sandbox", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("should configure strict noindex on Drafts Hub page", () => {
    expect(draftsHubMetadata.robots).toEqual({ index: false, follow: false });
  });

  it("should throw notFound when Draft Preview is accessed without key", async () => {
    await expect(
      generateDraftPreviewMetadata({
        params: Promise.resolve({ slug: "artigo-rascunho" }),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("should configure strict noindex on Draft Preview page when authorized", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        found: true,
        article: {
          articleId: "test-draft",
          slug: "artigo-rascunho",
          title: "Artigo Rascunho",
          status: "draft",
          contentBlocks: [{ type: "paragraph", content: "Texto draft." }],
        },
      }),
    } as Response);

    const secret = getDraftsSecret();

    const meta = await generateDraftPreviewMetadata({
      params: Promise.resolve({ slug: "artigo-rascunho" }),
      searchParams: Promise.resolve({ key: secret }),
    });

    expect(meta.robots).toEqual({ index: false, follow: false });
    expect(meta.title).toContain("[Preview]");
  });

  it("should pass cache: 'no-store' when skipCache is requested in fetchRemoteArticlesList", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ articles: [] }),
    } as Response);

    await fetchRemoteArticlesList({ status: "draft", skipCache: true });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products/applin/blog/articles"),
      expect.objectContaining({
        cache: "no-store",
      })
    );
  });

  it("should pass cache: 'no-store' when skipCache is requested in fetchRemoteArticleData", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ found: true, article: { slug: "test" } }),
    } as Response);

    await fetchRemoteArticleData("test", { skipCache: true });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products/applin/blog/articles"),
      expect.objectContaining({
        cache: "no-store",
      })
    );
  });

  it("should post to API publish endpoint with reviewer name", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        article: { articleId: "test-123", status: "published", slug: "artigo-publicado" },
      }),
    } as Response);

    const result = await publishRemoteArticle("test-123", "Revisor Autorizado");

    expect(result.success).toBe(true);
    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("/v1/products/applin/blog/articles/test-123/publish"),
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ reviewerName: "Revisor Autorizado" }),
      })
    );
  });
});
