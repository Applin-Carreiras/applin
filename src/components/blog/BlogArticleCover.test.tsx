import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogArticleCover from "./BlogArticleCover";

describe("BlogArticleCover (E-E-A-T Media & Credits)", () => {
  it("returns null when coverHorizontal is not provided", () => {
    const html = renderToStaticMarkup(<BlogArticleCover title="Título de Teste" />);
    expect(html).toBe("");
  });

  it("renders figure and figcaption with photographer and provider credits", () => {
    const html = renderToStaticMarkup(
      <BlogArticleCover
        title="Artigo com Foto Real"
        media={{
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
          photographer: "Maria Silva",
          provider: "Pexels",
          sourcePageUrl: "https://www.pexels.com/photo/12345",
        }}
      />
    );

    expect(html).toContain("<figure");
    expect(html).toContain("<figcaption");
    expect(html).toContain("Foto: Maria Silva (Pexels)");
    expect(html).toContain('href="https://www.pexels.com/photo/12345"');
  });

  it("renders default AI illustration note when no photographer or provider is given", () => {
    const html = renderToStaticMarkup(
      <BlogArticleCover
        title="Artigo com Capa IA"
        media={{
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
        }}
      />
    );

    expect(html).toContain("<figure");
    expect(html).toContain("<figcaption");
    expect(html).toContain("Imagem ilustrativa gerada por inteligência artificial");
  });
});
