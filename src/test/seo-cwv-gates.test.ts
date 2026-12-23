import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { ADSENSE_IDLE_FALLBACK_MS } from "@/components/blog/AdSenseUnit";

const ROOT = process.cwd();
const readRel = (relPath: string) => readFileSync(path.join(ROOT, relPath), "utf8");

describe("SEO, CWV, A11y & Cloudflare Quality Gates (anti-regressão)", () => {
  it("garante que AdSenseUnit não carrega scripts externos de anúncio", () => {
    const adsenseSrc = readRel("src/components/blog/AdSenseUnit.tsx");
    expect(adsenseSrc).not.toContain("googlesyndication.com");
    expect(adsenseSrc).not.toContain("adsbygoogle");
    expect(ADSENSE_IDLE_FALLBACK_MS).toBeGreaterThanOrEqual(8000);
  });

  it("mantém fetchPriority='high' nas capas principais (Home e artigos)", () => {
    const articleCover = readRel("src/components/blog/BlogArticleCover.tsx");
    const homeHero = readRel("src/components/editorial/HomeEditorialHero.tsx");
    expect(articleCover).toContain('fetchPriority="high"');
    expect(homeHero).toContain('fetchPriority="high"');
  });

  it("mantém Home com max-image-preview:large, toEditorialCardDto(includeBlur: false) e sem HomeVideosSection", () => {
    const homePage = readRel("src/app/(pt)/(institutional)/page.tsx");
    const homeClient = readRel("src/app/(pt)/(institutional)/InstitutionalLandingClient.tsx");

    expect(homePage).toContain('"max-image-preview": "large"');
    expect(homePage).toContain("toEditorialCardDto");
    expect(homePage).toContain("includeBlur: false");

    expect(homeClient).not.toContain("HomeVideosSection");
    expect(homeClient).toContain("limit={4}");
    expect(homeClient).toContain('allHref="/blog/recentes"');
  });

  it("mantém toEditorialCardDto aplicado nos hubs /noticias e /[section]", () => {
    const noticiasPage = readRel("src/app/(pt)/(editorial)/noticias/page.tsx");
    const sectionPage = readRel("src/app/(pt)/(editorial)/[section]/page.tsx");
    expect(noticiasPage).toContain("toEditorialCardDto");
    expect(sectionPage).toContain("toEditorialCardDto");
  });

  it("mantém /robots.txt estático em public/ com _headers e remove src/app/robots.ts", () => {
    expect(existsSync(path.join(ROOT, "public/robots.txt"))).toBe(true);
    expect(existsSync(path.join(ROOT, "src/app/robots.ts"))).toBe(false);

    const headers = readRel("public/_headers");
    expect(headers).toContain("/favicon.ico");
    expect(headers).toContain("X-Robots-Tag: noindex");
    expect(headers).toContain("/robots.txt");
    expect(headers).toContain("Cache-Control:");
  });

  it("mantém observability.enabled e enableCacheInterception ativos na config Cloudflare", () => {
    const wrangler = JSON.parse(readRel("wrangler.jsonc"));
    expect(wrangler.observability?.enabled).toBe(true);
    expect(wrangler.observability?.logs?.enabled).toBe(true);

    const openNext = readRel("open-next.config.ts");
    expect(openNext).toContain("enableCacheInterception: true");
  });

  it("mantém travas de A11y no IndicatorsTickerBar e RootHeader", () => {
    const ticker = readRel("src/components/layout/IndicatorsTickerBar.tsx");
    expect(ticker).toContain("tabIndex={isHiddenClone ? -1 : undefined}");

    const header = readRel("src/components/layout/RootHeader.tsx");
    expect(header).toContain('aria-label="Buscar notícias, guias e temas"');
  });
});
