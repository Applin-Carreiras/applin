import { describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { POST } from "./route";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

describe("POST /api/revalidate", () => {
  it("rejects request with invalid secret", async () => {
    const request = new NextRequest(
      "http://localhost:3000/api/revalidate?secret=wrong",
      {
        method: "POST",
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(401);
    const json = await response.json();
    expect(json.message).toBe("Invalid revalidation secret");
  });

  it("revalidates tag and path when secret is valid", async () => {
    const request = new NextRequest(
      "http://localhost:3000/api/revalidate?secret=applin-editorial-revalidate-secret&tag=blog-post-curriculo-operador-de-caixa&path=/blog/curriculo-operador-de-caixa",
      {
        method: "POST",
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.revalidated).toBe(true);
    expect(json.tag).toBe("blog-post-curriculo-operador-de-caixa");
    expect(json.path).toBe("/blog/curriculo-operador-de-caixa");
  });

  it("returns 400 if neither tag nor path is provided", async () => {
    const request = new NextRequest(
      "http://localhost:3000/api/revalidate?secret=applin-editorial-revalidate-secret",
      {
        method: "POST",
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("revalidates multiple tags via body.tags array", async () => {
    const request = new NextRequest(
      "http://localhost:3000/api/revalidate?secret=applin-editorial-revalidate-secret",
      {
        method: "POST",
        body: JSON.stringify({
          tags: [
            "blog-feed",
            "blog-post-novo-artigo",
            "blog-category-carreira",
          ],
        }),
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.revalidated).toBe(true);
    expect(json.tags).toEqual([
      "blog-feed",
      "blog-post-novo-artigo",
      "blog-category-carreira",
    ]);
  });

  it("revalidates news tags and revalidates /noticias and /sitemap-news.xml", async () => {
    const request = new NextRequest(
      "http://localhost:3000/api/revalidate?secret=applin-editorial-revalidate-secret&tag=news-feed&path=/noticias/nova-vaga",
      {
        method: "POST",
      },
    );

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.revalidated).toBe(true);
    expect(json.tag).toBe("news-feed");
    expect(json.path).toBe("/noticias/nova-vaga");
  });
});
