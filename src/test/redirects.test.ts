import { describe, expect, it } from "vitest";
import nextConfig from "../../next.config";
import {
  buildBlogArticleRouteMetadata,
  BlogArticleRoute,
  getBlogArticleStaticParams,
  getNewsArticleStaticParams,
} from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { buildBlogArticleMetadata } from "@/lib/seo/blog";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { PRUNED_ARTICLE_SLUGS } from "@/proxy";

describe("modelo dual editorial /noticias e /blog sem loops", () => {
  const publishedPosts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (post) => post.status === "published" && post.locale === "pt-BR",
  );
  const newsPosts = publishedPosts.filter((post) => post.type === "news");
  const guideAndArticlePosts = publishedPosts.filter((post) => post.type !== "news");

  it("garante ausência de wildcard /noticias e ausência de loops no next.config.ts", async () => {
    const redirectsFn = nextConfig.redirects;
    expect(redirectsFn).toBeDefined();

    const redirects = await redirectsFn!();
    const noticiasRoot = redirects.find((r) => r.source === "/noticias");
    const noticiasWildcard = redirects.find((r) => r.source === "/noticias/:slug*");

    expect(noticiasRoot).toBeUndefined();
    expect(noticiasWildcard).toBeUndefined();

    // Garante que nenhuma regra redireciona /blog para /noticias (prevenção de loop)
    const reverseRedirect = redirects.find(
      (r) => r.source.startsWith("/blog") && r.destination.startsWith("/noticias"),
    );
    expect(reverseRedirect).toBeUndefined();
  });

  it("garante que artigos do tipo news geram canonical por editoria", async () => {
    if (newsPosts.length > 0) {
      await Promise.all(
        newsPosts.map(async (post) => {
          const metadata = await buildBlogArticleRouteMetadata("pt-BR", post.slug);
          expect(metadata.alternates?.canonical).toBe(`https://applin.com.br${getBlogPostUrl(post)}`);
        }),
      );
    } else {
      const sampleNewsPost = { ...publishedPosts[0], type: "news" as const };
      const meta = buildBlogArticleMetadata(sampleNewsPost);
      expect(meta.alternates?.canonical).toBe(`https://applin.com.br${getBlogPostUrl(sampleNewsPost)}`);
    }
  }, 15000);

  it("redireciona a rota histórica de notícias para a URL canônica por editoria", async () => {
    await Promise.all(
      newsPosts.map((post) =>
        expect(
          BlogArticleRoute({ locale: "pt-BR", slug: post.slug, expectedType: "news" }),
        ).rejects.toMatchObject({ digest: expect.stringContaining(getBlogPostUrl(post)) }),
      ),
    );
  }, 15000);

  it("separa staticParams entre /blog/[slug] e /noticias/[slug]", () => {
    const blogSlugs = new Set(getBlogArticleStaticParams("pt-BR").map((p) => p.slug));
    const newsSlugs = new Set(getNewsArticleStaticParams("pt-BR").map((p) => p.slug));

    for (const post of newsPosts) {
      expect(newsSlugs.has(post.slug)).toBe(true);
      expect(blogSlugs.has(post.slug)).toBe(false);
    }
    for (const post of guideAndArticlePosts) {
      expect(blogSlugs.has(post.slug)).toBe(true);
      expect(newsSlugs.has(post.slug)).toBe(false);
    }
  });

  it("assegura que artigos não-news apontam para /blog e news para a rota por editoria", () => {
    for (const post of publishedPosts) {
      const meta = buildBlogArticleMetadata(post);
      const expectedPath = getBlogPostUrl(post);
      expect(meta.alternates?.canonical).toBe(`https://applin.com.br${expectedPath}`);
    }
  });

  it("consolida redirecionamentos de tópicos sinônimos/duplicados para seus pilares (Issue #93)", async () => {
    const redirectsFn = nextConfig.redirects;
    const redirects = await redirectsFn!();

    const expectedTopicRedirects = [
      { source: "/topico/curriculo-pdf-ats", destination: "/blog/alternativa-ao-canva-para-curriculo-ats" },
      { source: "/topico/ia-curriculo", destination: "/blog/curriculo-com-ia" },
      { source: "/topico/fcs", destination: "/" },
    ];

    for (const expected of expectedTopicRedirects) {
      const match = redirects.find((r) => r.source === expected.source);
      expect(match).toBeDefined();
      expect(match?.destination).toBe(expected.destination);
      expect(match?.statusCode === 301 || match?.permanent === true).toBe(true);
    }
  });

  it("garante que as 28 slugs podadas não sofrem redirect 301, permitindo resposta HTTP 410 Gone (Issue #147)", async () => {
    const redirectsFn = nextConfig.redirects;
    const redirects = await redirectsFn!();

    for (const slug of PRUNED_ARTICLE_SLUGS) {
      const match = redirects.find((r) => r.source === `/blog/${slug}`);
      expect(match, `Slug ${slug} não deve ter redirect 301 para não mascarar HTTP 410`).toBeUndefined();
    }
  });
});
