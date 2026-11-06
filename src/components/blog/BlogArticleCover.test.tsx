import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogArticleCover from "./BlogArticleCover";

describe("BlogArticleCover (E-E-A-T Media & Credits)", () => {
  it("returns null when coverHorizontal is not provided", () => {
    const html = renderToStaticMarkup(<BlogArticleCover title="Título de Teste" />);
    expect(html).toBe("");
  });

  it("renders figure and figcaption with contextual description and photo credits (Benchmark G1)", () => {
    const html = renderToStaticMarkup(
      <BlogArticleCover
        title="Artigo com Foto Real"
        media={{
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
          coverAlt: "Profissional em entrevista presencial",
          photographer: "Maria Silva",
          provider: "Pexels",
          sourcePageUrl: "https://www.pexels.com/photo/12345",
        }}
      />
    );

    expect(html).toContain("<figure");
    expect(html).toContain("<figcaption");
    expect(html).toContain("Profissional em entrevista presencial — ");
    expect(html).toContain("Foto: Maria Silva (Pexels)");
    expect(html).toContain('href="https://www.pexels.com/photo/12345"');
  });

  it("renders contextual description with Arte: Applin Editorial when no external provider is given", () => {
    const html = renderToStaticMarkup(
      <BlogArticleCover
        title="Artigo com Capa IA"
        media={{
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
          coverAlt: "Ilustração conceitual de inteligência artificial",
          provider: "antigravity",
        }}
      />
    );

    expect(html).toContain("<figure");
    expect(html).toContain("<figcaption");
    expect(html).toContain("Ilustração conceitual de inteligência artificial — ");
    expect(html).toContain("Arte: Applin Editorial");
  });
});
