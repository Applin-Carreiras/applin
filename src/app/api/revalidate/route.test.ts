import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { revalidatePath, revalidateTag } from "next/cache";
import { POST } from "./route";

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
}));

const TEST_SECRET = "fake-test-value-not-a-real-secret";
const BASE = "http://localhost:3000/api/revalidate";

function req(query: string, init: { body?: string; headers?: Record<string, string> } = {}) {
  return new NextRequest(`${BASE}?${query}`, { method: "POST", ...init });
}

describe("POST /api/revalidate", () => {
  beforeEach(() => {
    process.env.REVALIDATION_SECRET = TEST_SECRET;
  });

  afterEach(() => {
    delete process.env.REVALIDATION_SECRET;
  });

  it("returns 500 when REVALIDATION_SECRET is not configured", async () => {
    delete process.env.REVALIDATION_SECRET;
    const response = await POST(req(`secret=${TEST_SECRET}&tag=x`));
    expect(response.status).toBe(500);
    const json = await response.json();
    expect(json.message).toBe("Revalidação não configurada");
  });

  it("rejects request with invalid secret", async () => {
    const response = await POST(req("secret=wrong&tag=x"));
    expect(response.status).toBe(401);
    const json = await response.json();
    expect(json.message).toBe("Invalid revalidation secret");
  });

  it("rejects request without any secret", async () => {
    const response = await POST(req("tag=x"));
    expect(response.status).toBe(401);
  });

  it("accepts the secret via x-revalidate-secret header", async () => {
    const response = await POST(
      req("tag=blog-feed", { headers: { "x-revalidate-secret": TEST_SECRET } }),
    );
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.revalidated).toBe(true);
    expect(json.tag).toBe("blog-feed");
  });

  it("revalidates tag and path when secret query is valid", async () => {
    const response = await POST(
      req(
        `secret=${TEST_SECRET}&tag=blog-post-curriculo-operador-de-caixa&path=/blog/curriculo-operador-de-caixa`,
      ),
    );
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.revalidated).toBe(true);
    expect(json.tag).toBe("blog-post-curriculo-operador-de-caixa");
    expect(json.path).toBe("/blog/curriculo-operador-de-caixa");
  });

  it("returns 400 if neither tag nor path is provided", async () => {
    const response = await POST(req(`secret=${TEST_SECRET}`));
    expect(response.status).toBe(400);
  });

  it("revalidates multiple tags via body.tags array", async () => {
    const response = await POST(
      req(`secret=${TEST_SECRET}`, {
        body: JSON.stringify({
          tags: ["blog-feed", "blog-post-novo-artigo", "blog-category-carreira"],
        }),
      }),
    );
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.tags).toEqual([
      "blog-feed",
      "blog-post-novo-artigo",
      "blog-category-carreira",
    ]);
  });

  it("revalidates news tags and /noticias paths", async () => {
    const response = await POST(
      req(`secret=${TEST_SECRET}&tag=news-feed&path=/noticias/carreira/nova-vaga`),
    );
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json.tag).toBe("news-feed");
    expect(revalidateTag).toHaveBeenCalledWith("news-feed", "default");
    expect(json.path).toBe("/noticias/carreira/nova-vaga");
  });

  it("revalidates /indicadores and /indicadores/[slug] when dados-gold or indicators-feed tags are received", async () => {
    const response = await POST(
      req(`secret=${TEST_SECRET}`, {
        body: JSON.stringify({
          tags: ["dados-gold", "indicators-feed"],
          path: "/indicadores",
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("dados-gold", "default");
    expect(revalidateTag).toHaveBeenCalledWith("indicators-feed", "default");
    expect(revalidatePath).toHaveBeenCalledWith("/indicadores");
    expect(revalidatePath).toHaveBeenCalledWith("/indicadores/[slug]", "page");
  });

  it("revalidates Home, /profissoes, /profissoes/[slug], sitemap and CBO tools on profissoes-data tag", async () => {
    const response = await POST(
      req(`secret=${TEST_SECRET}`, {
        body: JSON.stringify({
          tags: ["profissoes-data"],
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("profissoes-data", "default");
    expect(revalidatePath).toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledWith("/profissoes");
    expect(revalidatePath).toHaveBeenCalledWith("/profissoes/[slug]", "page");
    expect(revalidatePath).toHaveBeenCalledWith("/sitemap-profissoes.xml");
    expect(revalidatePath).toHaveBeenCalledWith("/ferramentas/consulta-cbo");
    expect(revalidatePath).toHaveBeenCalledWith("/ferramentas/comparador-profissoes");
  });

  it("revalidates Home and /podcasts on podcast-feed tag", async () => {
    const response = await POST(
      req(`secret=${TEST_SECRET}`, {
        body: JSON.stringify({
          tags: ["podcast-feed"],
        }),
      }),
    );
    expect(response.status).toBe(200);
    expect(revalidateTag).toHaveBeenCalledWith("podcast-feed", "default");
    expect(revalidatePath).toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledWith("/podcasts");
  });

  it("revalidates Home and /sitemap-blog.xml on /blog/* and purges Cloudflare edge cache when configured", async () => {
    process.env.CLOUDFLARE_ZONE_ID = "zone-123";
    process.env.CLOUDFLARE_CACHE_PURGE_TOKEN = "token-abc";
    const fetchSpy = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response(JSON.stringify({ success: true }), { status: 200 }));

    try {
      const response = await POST(
        req(`secret=${TEST_SECRET}&path=/blog/seguro-desemprego-2027-regras-valores-como-pedir`),
      );
      expect(response.status).toBe(200);
      const json = await response.json();
      expect(revalidatePath).toHaveBeenCalledWith("/");
      expect(revalidatePath).toHaveBeenCalledWith("/sitemap-blog.xml");
      expect(json.edgePurged).toBe(5);
      expect(fetchSpy).toHaveBeenCalledWith(
        "https://api.cloudflare.com/client/v4/zones/zone-123/purge_cache",
        expect.objectContaining({ method: "POST" }),
      );
    } finally {
      fetchSpy.mockRestore();
      delete process.env.CLOUDFLARE_ZONE_ID;
      delete process.env.CLOUDFLARE_CACHE_PURGE_TOKEN;
    }
  });
});