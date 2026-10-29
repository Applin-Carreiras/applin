import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import {
  notifyIndexNow,
  getIndexNowKeyLocation,
  INDEXNOW_KEY,
  INDEXNOW_HOST,
} from "./indexnow";

describe("IndexNow Client", () => {
  const originalFetch = global.fetch;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("builds the correct keyLocation URL", () => {
    const loc = getIndexNowKeyLocation();
    expect(loc).toBe(`https://${INDEXNOW_HOST}/${INDEXNOW_KEY}.txt`);
  });

  it("normalizes relative URLs to absolute URLs and sends payload", async () => {
    let capturedBody: string | undefined;

    global.fetch = vi.fn().mockImplementation((_url, init) => {
      capturedBody = init?.body as string;
      return Promise.resolve(new Response(null, { status: 200 }));
    });

    const result = await notifyIndexNow([
      "/blog/como-fazer-curriculo",
      "https://applin.com.br/blog/dicas-entrevista",
    ]);

    expect(result.success).toBe(true);
    expect(result.status).toBe(200);
    expect(result.urls).toEqual([
      "https://applin.com.br/blog/como-fazer-curriculo",
      "https://applin.com.br/blog/dicas-entrevista",
    ]);

    expect(capturedBody).toBeDefined();
    const parsed = JSON.parse(capturedBody!);
    expect(parsed.host).toBe("applin.com.br");
    expect(parsed.key).toBe(INDEXNOW_KEY);
    expect(parsed.urlList).toHaveLength(2);
  });

  it("handles IndexNow network error gracefully without throwing", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("IndexNow offline"));

    const result = await notifyIndexNow("/blog/artigo-teste");

    expect(result.success).toBe(false);
    expect(result.error).toContain("IndexNow offline");
  });
});
