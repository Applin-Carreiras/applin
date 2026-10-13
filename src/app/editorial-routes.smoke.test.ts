import fs from "node:fs";
import path from "node:path";
import { getSeoRedirects } from "@/lib/seo/redirects";

const read = (relativePath: string) => fs.readFileSync(path.resolve(__dirname, relativePath), "utf8");

describe("editorial route integrity", () => {
  it("uses the shared commercial chrome", () => {
    const layout = read("(pt)/(editorial)/layout.tsx");
    expect(layout).toContain('import Footer from "@/components/layout/Footer"');
    expect(layout).toContain('import RootHeader from "@/components/layout/RootHeader"');
    expect(layout).toContain('<RootHeader variant="blog" />');
    expect(layout).toContain("<Footer />");
    expect(layout).not.toContain("EditorialHeader");
    expect(layout).not.toContain("EditorialFooter");
  });

  it("does not duplicate global chrome in the blog layout", () => {
    const blogLayout = read("(pt)/(editorial)/blog/layout.tsx");
    expect(blogLayout).not.toMatch(/BlogHeader|components\/layout\/(RootHeader|Footer)/);
    expect(blogLayout).not.toMatch(/<main[\s>]/);
    expect(blogLayout).not.toMatch(/<header[\s>]|<footer[\s>]/);
    expect(blogLayout).toContain('<div className="blog-layout">');
  });

  it("preserves legacy commercial routes through redirects", () => {
    const redirectSources = new Set(getSeoRedirects().map((redirect) => redirect.source));
    expect([...redirectSources]).toEqual(
      expect.arrayContaining(["/precos", "/modelos", "/curriculo-com-ia"]),
    );
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/page.tsx"))).toBe(true);
    expect(fs.existsSync(path.resolve(__dirname, "(pt)/(editorial)/blog/page.tsx"))).toBe(true);
  });

  it("uses ISR revalidation on the news hub page", () => {
    const newsPage = read("(pt)/(editorial)/noticias/page.tsx");
    expect(newsPage).toContain("export const revalidate = 300");
    expect(newsPage).not.toContain("force-dynamic");
  });

  it("exports generateMetadata and generateStaticParams from news article page", () => {
    const articlePage = read("(pt)/(editorial)/noticias/[slug]/page.tsx");
    expect(articlePage).toContain("export async function generateMetadata");
    expect(articlePage).toContain("export async function generateStaticParams");
  });

  it("defines canonical and openGraph for /contato-redacao", () => {
    const contatoPage = read("(pt)/(institutional)/contato-redacao/page.tsx");
    expect(contatoPage).toContain("canonical: 'https://applin.com.br/contato-redacao'");
    expect(contatoPage).toContain("url: 'https://applin.com.br/contato-redacao'");
  });

  it("defines canonical and openGraph for /noticias", () => {
    const noticiasPage = read("(pt)/(editorial)/noticias/page.tsx");
    expect(noticiasPage).toContain("canonical: 'https://applin.com.br/noticias'");
    expect(noticiasPage).toContain("url: 'https://applin.com.br/noticias'");
  });
});
