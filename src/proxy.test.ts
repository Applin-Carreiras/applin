import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { proxy, PRUNED_ARTICLE_SLUGS } from "./proxy";

describe("Edge Proxy - HTTP 410 Gone Pruning (Next.js 16)", () => {
  it("contém os 28 artigos da lista de poda mais aliases legados", () => {
    expect(PRUNED_ARTICLE_SLUGS.size).toBeGreaterThanOrEqual(28);
  });

  it("retorna estritamente HTTP 410 Gone para todas as 28 slugs em /blog/<slug>", () => {
    for (const slug of PRUNED_ARTICLE_SLUGS) {
      const req = new NextRequest(`https://applin.com.br/blog/${slug}`);
      const res = proxy(req);
      expect(res.status, `Falha em /blog/${slug}`).toBe(410);
      expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
      expect(res.headers.get("content-type")).toContain("text/html");
    }
  });

  it("retorna HTTP 410 Gone para rotas residuais /en/* e /es/*", () => {
    const residualPaths = [
      "/en",
      "/en/",
      "/en/blog",
      "/en/blog/non-existing-article",
      "/es",
      "/es/",
      "/es/blog",
      "/es/guias/algo-desconhecido",
    ];

    for (const path of residualPaths) {
      const req = new NextRequest(`https://applin.com.br${path}`);
      const res = proxy(req);
      expect(res.status, `Falha em ${path}`).toBe(410);
      expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
  });

  it("permite acesso normal (status 200 / next) para artigos ativos e rotas do portal", () => {
    const validPaths = [
      "/",
      "/blog",
      "/blog/curriculo-ats-o-que-e",
      "/blog/como-enviar-curriculo-pelo-whatsapp",
      "/blog/como-passar-na-gupy-dicas-curriculo",
      "/blog/curriculo-para-profissionais-acima-de-50-anos",
      "/politica-editorial",
      "/quem-somos",
    ];

    for (const path of validPaths) {
      const req = new NextRequest(`https://applin.com.br${path}`);
      const res = proxy(req);
      // NextResponse.next() tem status 200 e header x-middleware-next
      expect(res.status).toBe(200);
      expect(res.headers.get("x-middleware-next")).toBe("1");
    }
  });

  it("retorna HTTP 410 Gone para slugs podadas no padrão /noticias/<editoria>/<slug>", () => {
    const firstPruned = Array.from(PRUNED_ARTICLE_SLUGS)[0];
    const req = new NextRequest(`https://applin.com.br/noticias/carreira/${firstPruned}`);
    const res = proxy(req);
    expect(res.status).toBe(410);
  });

  it("retorna HTTP 410 Gone para tópicos aposentados (/topico/*) e notícias podadas do lote GSC", () => {
    const retiredPaths = [
      "/topico/qualquer-topico-legado",
      "/noticias/ia-fim-do-ingles-barreira-mercado-global",
      "/noticias/ghost-jobs-fake-applicants-hiring-trust-gap",
    ];
    for (const path of retiredPaths) {
      const req = new NextRequest(`https://applin.com.br${path}`);
      const res = proxy(req);
      expect(res.status, `Falha em ${path}`).toBe(410);
      expect(res.headers.get("x-robots-tag")).toBe("noindex, nofollow");
    }
  });

  it("aplica X-Robots-Tag: noindex, nofollow em hosts não-produtivos sem afetar produção", () => {
    const devReq = new NextRequest("https://dev.applin.com.br/?categoria=maturidade-45");
    const devRes = proxy(devReq);
    expect(devRes.status).toBe(200);
    expect(devRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");

    const previewReq = new NextRequest("https://applin-preview.workers.dev/blog");
    const previewRes = proxy(previewReq);
    expect(previewRes.headers.get("x-robots-tag")).toBe("noindex, nofollow");

    const prodReq = new NextRequest("https://applin.com.br/?categoria=maturidade-45");
    const prodRes = proxy(prodReq);
    expect(prodRes.status).toBe(200);
    expect(prodRes.headers.get("x-robots-tag")).toBeNull();
  });
});
