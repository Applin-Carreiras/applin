import fs from "node:fs";
import path from "node:path";
import { getSeoRedirects } from "@/lib/seo/redirects";

const read = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");

describe("editorial route integrity", () => {
  it("uses the shared commercial chrome in pt root layout", () => {
    const layout = read("(pt)/layout.tsx");
    expect(layout).toContain('import Footer from "@/components/layout/Footer"');
    expect(layout).toContain('import RootHeader from "@/components/layout/RootHeader"');
    expect(layout).toMatch(/<RootHeader(\s|\/>)/);
    expect(layout).toContain("<Footer />");
    expect(layout).not.toContain("EditorialHeader");
    expect(layout).not.toContain("EditorialFooter");
  });

  it("does not duplicate global chrome in child route layouts", () => {
    const blogLayout = read("(pt)/(editorial)/blog/layout.tsx");
    expect(blogLayout).not.toMatch(/BlogHeader|components\/layout\/(RootHeader|Footer)/);
    expect(blogLayout).not.toMatch(/<main[\s>]/);
    expect(blogLayout).not.toMatch(/<header[\s>]|<footer[\s>]/);
    expect(blogLayout).toContain('<div className="blog-layout">');

    const editorialLayout = read("(pt)/(editorial)/layout.tsx");
    expect(editorialLayout).not.toMatch(/BlogHeader|components\/layout\/(RootHeader|Footer)/);
    expect(editorialLayout).not.toMatch(/<main[\s>]/);
    expect(editorialLayout).not.toMatch(/<header[\s>]|<footer[\s>]/);
  });

  it("preserves legacy commercial routes through redirects", () => {
    const redirectSources = new Set(getSeoRedirects().map((redirect) => redirect.source));
    expect([...redirectSources]).toEqual(
      expect.arrayContaining(["/precos", "/modelos", "/curriculo-com-ia", "/servicos/retorno"]),
    );
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(institutional)/page.tsx"))).toBe(true);
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/blog/page.tsx"))).toBe(true);
  });

  it("ensures dual editorial routes (/noticias and /blog) stay independent of commercial analysis", () => {
    const nextConfigContent = fs.readFileSync(path.resolve(__dirname, "../../next.config.ts"), "utf8");
    expect(nextConfigContent).not.toContain('{ source: "/noticias", destination: "/", permanent: true }');
    expect(nextConfigContent).not.toContain('{ source: "/noticias/:slug*", destination: "/blog/:slug*", permanent: true }');
    expect(nextConfigContent).toContain('{ source: "/sitemap-news.xml", destination: "/news-sitemap.xml", permanent: true }');
    expect(nextConfigContent).toContain("...getSeoRedirects()");
    expect(nextConfigContent).not.toContain("/servicos/analisar-curriculo");
    expect(read("(pt)/layout.tsx")).not.toContain("FunnelFloatingWidget");
    expect(read("(pt)/(editorial)/ferramentas/page.tsx")).not.toMatch(/Raio-X|analisar-curriculo/);
    expect(read("../lib/seo/sitemaps.ts")).not.toContain("/servicos/analisar-curriculo");
    expect(read("../lib/seo/redirects.ts")).not.toContain("/servicos/analisar-curriculo");
    expect(fs.existsSync(path.resolve(__dirname, "(funnel)/servicos/analisar-curriculo/page.tsx"))).toBe(false);
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/noticias/page.tsx"))).toBe(true);
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/noticias/[...slug]/page.tsx"))).toBe(true);
    const noticiasPage = read("(pt)/(editorial)/noticias/[...slug]/page.tsx");
    expect(noticiasPage).toContain("export function generateStaticParams");
    expect(noticiasPage).toContain("export const revalidate");
  });

  it("defines canonical and openGraph for /contato-redacao", () => {
    const contatoPage = read("(pt)/(institutional)/contato-redacao/page.tsx");
    expect(contatoPage).toContain("canonical: 'https://applin.com.br/contato-redacao'");
    expect(contatoPage).toContain("url: 'https://applin.com.br/contato-redacao'");
  });
});
