import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import MinimalistArticleCarousel, { type CarouselArticle } from "./MinimalistArticleCarousel";

const mockArticles: CarouselArticle[] = [
  {
    slug: "curriculo-ats-o-que-e",
    title: "Currículo ATS: o que é e como preparar o seu",
    description: "Descubra como os robôs de recrutamento fazem a triagem automática.",
    excerpt: "Descubra como os robôs de recrutamento fazem a triagem automática.",
    category: "Currículo ATS",
    publishedAt: "2026-10-15T12:00:00.000Z",
    updatedAt: "2026-10-20T12:00:00.000Z",
    readingTime: "7 min",
    authorName: "Genildo Burgos",
    media: {
      coverHorizontal: "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-horizontal.webp",
      coverSquare: "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-square.webp",
      coverAlt: "Capa do guia de currículo ATS",
    },
  },
  {
    slug: "como-passar-na-gupy-dicas-curriculo",
    title: "Como passar na Gupy: dicas práticas para o currículo",
    description: "Técnicas de preenchimento para passar na triagem da Gupy.",
    excerpt: "Técnicas de preenchimento para passar na triagem da Gupy.",
    category: "Gupy & Plataformas",
    publishedAt: "2026-10-16T12:00:00.000Z",
    updatedAt: "2026-10-21T12:00:00.000Z",
    readingTime: "8 min",
    authorName: "Equipe Editorial",
    media: {
      coverHorizontal: "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-horizontal.webp",
      coverSquare: "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-square.webp",
      coverAlt: "Capa do guia sobre a Gupy",
    },
  },
];

describe("MinimalistArticleCarousel", () => {
  it("renders null when articles list is empty", () => {
    const html = renderToStaticMarkup(<MinimalistArticleCarousel articles={[]} />);
    expect(html).toBe("");
  });

  it("renders article cards with mandatory covers, category badges and links", () => {
    const html = renderToStaticMarkup(
      <MinimalistArticleCarousel
        articles={mockArticles}
        title="Trilhas em Destaque"
        badge="Fundamentos"
        headingLevel="h2"
      />
    );

    expect(html).toContain("Trilhas em Destaque");
    expect(html).toContain("Fundamentos");
    expect(html).toContain("Currículo ATS: o que é e como preparar o seu");
    expect(html).toContain("Como passar na Gupy: dicas práticas para o currículo");
    expect(html).toContain("/blog/curriculo-ats-o-que-e");
    expect(html).toContain("/blog/como-passar-na-gupy-dicas-curriculo");
    // Verify cover image presence
    expect(html).toContain("cover-horizontal.webp");
    expect(html).toContain("Capa do guia de currículo ATS");
    expect(html).toContain("7 min");
    expect(html).toContain("Genildo Burgos");
  });

  it("renders navigation controls with accessible labels", () => {
    const html = renderToStaticMarkup(
      <MinimalistArticleCarousel
        articles={mockArticles}
        title="Artigos"
      />
    );

    expect(html).toContain('aria-label="Ver artigos anteriores"');
    expect(html).toContain('aria-label="Ver próximos artigos"');
  });

  it("renders fallback cover block when coverHorizontal is not present", () => {
    const withoutCover: CarouselArticle[] = [
      {
        ...mockArticles[0],
        slug: "artigo-sem-capa",
        media: undefined,
      },
    ];

    const html = renderToStaticMarkup(
      <MinimalistArticleCarousel
        articles={withoutCover}
        title="Fallback Test"
      />
    );

    expect(html).toContain("Currículo ATS");
    expect(html).toContain("artigo-sem-capa");
  });
});
