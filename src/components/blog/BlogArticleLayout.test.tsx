import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogArticleLayout from "./BlogArticleLayout";
import type { BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

const registryPost = (blogPostsFromRegistry as readonly BlogPost[]).find(
  (p) => p.slug === "curriculo-com-ia"
)!;

const basePost: BlogPost & { slug: BlogPostSlug } = {
  ...registryPost,
  slug: registryPost.slug as BlogPostSlug,
};

const DummyContent = () => <p>Conteúdo do artigo de teste.</p>;

describe("BlogArticleLayout (E-E-A-T & Contextual CTA)", () => {
  it("displays reviewer name visibly when reviewerName is present", () => {
    const postWithReviewer = {
      ...basePost,
      reviewerName: "Genildo Burgos",
      reviewedAt: "2026-09-22T14:00:00Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={postWithReviewer} Content={DummyContent} />
    );

    expect(html).toContain("Revisado por");
    expect(html).toContain("Genildo Burgos");
    expect(html).toContain("22 de setembro de 2026");
  });

  it("displays the sober and prominent human technical review seal with reviewer, specialty and date", () => {
    const postWithReviewer = {
      ...basePost,
      reviewerName: "Genildo Burgos",
      reviewedAt: "2026-09-22T14:00:00Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={postWithReviewer} Content={DummyContent} />
    );

    expect(html).toContain("✓");
    expect(html).toContain("Revisado por");
    expect(html).toContain("Genildo Burgos");
    expect(html).toContain("Especialista em Sistemas ATS e Recrutamento Corporativo");
    expect(html).toContain("22 de setembro de 2026");
  });

  it("renders transparency note with links to editorial, corrections and contact pages", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).toContain('href="/politica-editorial"');
    expect(html).toContain('href="/politica-de-correcoes"');
    expect(html).toContain('href="/contato-redacao"');
    expect(html).toContain("Nota de transparência editorial");
  });

  it("renders editorial hub recommendation CTA for normal career and resume articles", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).toContain('id="blog-article-cta-title"');
    expect(html).toContain('href="/blog/curriculo"');
  });

  it("renders contextual support card instead of commercial CTA for sensitive mental health or harassment articles", () => {
    const sensitivePost = {
      ...basePost,
      title: "Como Lidar com Burnout e Saúde Mental no Trabalho",
      slug: "burnout-saude-mental-trabalho" as BlogPostSlug,
      tags: ["saúde mental", "burnout", "ambiente de trabalho"],
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={sensitivePost} Content={DummyContent} />
    );

    expect(html).toContain('id="blog-article-support-title"');
    expect(html).toContain("Cuidado e bem-estar no ambiente de trabalho");
    expect(html).toContain("CVV pelo telefone 188");
    expect(html).toContain('href="/blog/carreira"');
    expect(html).not.toContain('id="blog-article-cta-title"');
  });

  it("renders LeadCaptureCard before the editorial transparency note", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).toContain("Receba o Modelo de Currículo Profissional Padrão Harvard");
    expect(html.indexOf("Receba o Modelo de Currículo Profissional Padrão Harvard")).toBeLessThan(
      html.indexOf("Nota de transparência editorial")
    );
  });

  it("prioritizes HeroAnswer and KeyTakeaways above cover on mobile with order classes (Issue #99)", () => {
    const postWithTakeaways: BlogPost & { slug: BlogPostSlug } = {
      ...basePost,
      heroAnswer: "Resposta rápida utilitária no topo.",
      keyTakeaways: [
        "Ponto 1: Formato ATS limpo",
        "Ponto 2: Dados quantitativos",
      ],
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={postWithTakeaways} Content={DummyContent} />
    );

    // HeroAnswer visível no topo
    expect(html).toContain("Resposta rápida utilitária no topo.");

    // KeyTakeaways configurado com prioridade mobile (order-1 sm:order-2)
    expect(html).toContain("order-1 sm:order-2");
    expect(html).toContain("Ponto 1: Formato ATS limpo");
    expect(html).toContain("Ponto 2: Dados quantitativos");

    // Imagem de capa posicionada em order-2 no mobile (order-2 sm:order-1)
    expect(html).toContain("order-2 sm:order-1");

    // TOC mobile discreto posicionado em order-3
    expect(html).toContain("order-3 block lg:hidden");

    // Grid desktop preservando TOC lateral
    expect(html).toContain("hidden lg:block");
  });
});
