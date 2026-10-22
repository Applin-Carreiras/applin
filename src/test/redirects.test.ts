import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import {
  buildBlogArticleRouteMetadata,
  BlogArticleRoute,
  getBlogArticleStaticParams,
} from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { buildBlogArticleMetadata } from "@/lib/seo/blog";

describe("eliminação do loop de redirecionamento /noticias e /blog (Issue #94)", () => {
  const publishedPosts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (post) => post.status === "published" && post.locale === "pt-BR",
  );
  const newsPosts = publishedPosts.filter((post) => post.type === "news");

  it("garante redirects 301 permanentes de /noticias para /blog no next.config.ts sem loops", async () => {
    const redirectsFn = nextConfig.redirects;
    expect(redirectsFn).toBeDefined();

    const redirects = await redirectsFn!();
    const noticiasRoot = redirects.find((r) => r.source === "/noticias");
    const noticiasWildcard = redirects.find((r) => r.source === "/noticias/:slug*");

    expect(noticiasRoot).toBeDefined();
    expect(noticiasRoot?.destination).toBe("/blog");
    expect(noticiasRoot?.permanent).toBe(true);

    expect(noticiasWildcard).toBeDefined();
    expect(noticiasWildcard?.destination).toBe("/blog/:slug*");
    expect(noticiasWildcard?.permanent).toBe(true);

    // Garante que nenhuma regra redireciona /blog para /noticias (prevenção de loop)
    const reverseRedirect = redirects.find(
      (r) => r.source.startsWith("/blog") && r.destination.startsWith("/noticias"),
    );
    expect(reverseRedirect).toBeUndefined();
  });

  it("garante que artigos do tipo news geram canonical diretamente para /blog/${slug}", async () => {
    expect(newsPosts.length).toBeGreaterThan(0);

    for (const post of newsPosts) {
      const metadata = await buildBlogArticleRouteMetadata("pt-BR", post.slug);
      expect(metadata.alternates?.canonical).toBe(`https://applin.com.br/blog/${post.slug}`);
      expect(metadata.alternates?.canonical).not.toContain("/noticias/");
    }
  });

  it("garante que BlogArticleRoute renderiza artigos do tipo news sem invocar redirect", async () => {
    for (const post of newsPosts) {
      // Se houvesse chamada a permanentRedirect, BlogArticleRoute lançaria uma exceção NEXT_REDIRECT
      const element = await BlogArticleRoute({ locale: "pt-BR", slug: post.slug });
      expect(element).toBeDefined();
    }
  });

  it("inclui artigos de notícia em getBlogArticleStaticParams", () => {
    const staticParams = getBlogArticleStaticParams("pt-BR");
    const slugs = new Set(staticParams.map((p) => p.slug));

    for (const post of newsPosts) {
      expect(slugs.has(post.slug)).toBe(true);
    }
  });

  it("assegura que 100% dos artigos publicados apontam canonical para /blog/${slug}", () => {
    for (const post of publishedPosts) {
      const meta = buildBlogArticleMetadata(post);
      expect(meta.alternates?.canonical).toBe(`https://applin.com.br/blog/${post.slug}`);
      expect(meta.alternates?.canonical).not.toContain("/noticias/");
    }
  });

  it("consolida redirecionamentos de tópicos sinônimos/duplicados para seus pilares (Issue #93)", async () => {
    const redirectsFn = nextConfig.redirects;
    const redirects = await redirectsFn!();

    const expectedTopicRedirects = [
      { source: "/topico/curriculo-pdf-ats", destination: "/blog/curriculo-pdf-ou-word" },
      { source: "/topico/ia-curriculo", destination: "/blog/curriculo-com-ia" },
      { source: "/topico/fcs", destination: "/blog/fatores-criticos-de-sucesso-fcs-o-que-sao-e-como-definir" },
    ];

    for (const expected of expectedTopicRedirects) {
      const match = redirects.find((r) => r.source === expected.source);
      expect(match).toBeDefined();
      expect(match?.destination).toBe(expected.destination);
      expect(match?.statusCode === 301 || match?.permanent === true).toBe(true);
    }
  });
});
