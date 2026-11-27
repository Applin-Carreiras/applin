import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import RelatedBlogPosts from "./RelatedBlogPosts";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

const registryPost = (blogPostsFromRegistry as readonly BlogPost[]).find(
  (p) => p.slug === "curriculo-com-ia"
)!;

const basePost: BlogPost & { slug: BlogPostSlug } = {
  ...registryPost,
  slug: registryPost.slug as BlogPostSlug,
};

describe("RelatedBlogPosts (Benchmark G1 Horizontal Compact)", () => {
  it("renders compact horizontal list of related articles without squished vertical columns", () => {
    const html = renderToStaticMarkup(<RelatedBlogPosts currentPost={basePost} />);

    expect(html).toContain('id="related-blog-posts-title"');
    expect(html).toContain("Leituras relacionadas");
    expect(html).toContain("Recomendações editoriais selecionadas");
    expect(html).toContain("aspect-[16/10]");
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain("lg:grid-cols-3");
    expect(html).not.toContain("Ler artigo completo");
  });

  it("supports custom heading", () => {
    const html = renderToStaticMarkup(
      <RelatedBlogPosts currentPost={basePost} heading="Veja Também" />
    );

    expect(html).toContain("Veja Também");
  });

  it("renders Carregar mais button when more than initialVisible related articles exist", () => {
    const html = renderToStaticMarkup(
      <RelatedBlogPosts currentPost={basePost} initialVisible={5} pageSize={5} />
    );

    expect(html).toContain("Carregar mais");
    const articleMatches = html.match(/<article\b/g);
    expect(articleMatches?.length).toBe(5);
  });
});
