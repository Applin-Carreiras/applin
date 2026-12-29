import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BlogArticleLayout from "./BlogArticleLayout";
import { BlogComparisonTable } from "./BlogContentBlocks";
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
  it.each(["guide", "news"] as const)("renders compact top header with accessible share bar (44px), without web story banner, with cover (210px) and toc for %s", (type) => {
    const post = {
      ...basePost,
      type,
      keyTakeaways: ["Ponto prático"],
      media: { coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp", coverAlt: "Foto da matéria" },
    };
    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(<BlogArticleLayout
      post={post}
      Content={DummyContent}
      webStory={{ slug: "guia-visual" }}
      tocItems={[{ id: "secao-1", text: "Primeira seção", level: 2 }]}
    />);

    const article = page.querySelector(".blog-layout")!;
    const header = article.querySelector("header")!;
    const share = header.querySelector('[aria-label="Opções de compartilhamento do artigo"]')!;
    const webStory = header.querySelector('a[href="/web-stories/guia-visual"]');
    const cover = article.querySelector('img[alt="Foto da matéria"]')!;
    const toc = article.querySelector('[aria-label="Sumário lateral do artigo"]');
    const mobileTocTrigger = article.querySelector('button[aria-label="Abrir índice do artigo"]');
    const intro = article.querySelector(".prose p")!;

    expect(header.querySelector(".hero-answer")?.textContent).toBe(post.heroAnswer);
    expect(share.innerHTML).toContain("min-h-[44px]");
    expect(share.innerHTML).not.toContain("min-h-[36px]");
    expect(webStory).toBeNull();
    expect(cover.getAttribute("loading")).toBe("eager");
    expect(cover.className).toContain("max-h-[210px]");
    expect(Boolean(toc)).toBe(type === "guide");
    expect(Boolean(mobileTocTrigger)).toBe(type === "guide");
    expect(cover.compareDocumentPosition(intro) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    if (toc) {
      expect(cover.compareDocumentPosition(toc) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    }
  });
  it("renders the publication date and time, without a redundant update date", () => {
    const post = {
      ...basePost,
      publishedAt: "2026-11-30T00:02:41.000Z",
      updatedAt: "2026-11-30T00:02:41.000Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={post} Content={DummyContent} />,
    );

    expect(html).toContain("Publicado em <time dateTime=\"2026-11-30T00:02:41.000Z\">29 de novembro de 2026 às 21:02");
    expect(html).not.toContain("Atualizado em");
  });

  it("renders a separate update date only after a meaningful update", () => {
    const post = {
      ...basePost,
      publishedAt: "2026-11-29T00:02:41.000Z",
      updatedAt: "2026-11-30T00:02:41.000Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={post} Content={DummyContent} />,
    );

    expect(html).toContain("Publicado em <time dateTime=\"2026-11-29T00:02:41.000Z\">28 de novembro de 2026 às 21:02");
    expect(html).toContain("Atualizado em <time dateTime=\"2026-11-30T00:02:41.000Z\">29 de novembro de 2026 às 21:02");
  });

  it("hides update date when difference from publication is under 1 hour, uses larger mobile H1, compact breadcrumb and coverCreditNote", () => {
    const post = {
      ...basePost,
      publishedAt: "2026-12-08T15:31:00.000Z",
      updatedAt: "2026-12-08T15:32:00.000Z",
      media: {
        coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
        coverAlt: "Profissional aplicando vacina",
      },
    };

    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(
      <BlogArticleLayout
        post={post}
        Content={DummyContent}
        coverCreditNote="Foto de capa de Petra Mafalda, via [Wikimedia Commons](https://commons.wikimedia.org/), sob licença [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/deed.pt)."
      />,
    );

    const nav = page.querySelector('nav[aria-label="Breadcrumb"]')!;
    const h1 = page.querySelector("h1")!;
    const figcaption = page.querySelector("figcaption")!;

    expect(page.innerHTML).not.toContain("Atualizado em");
    expect(h1.className).toContain("text-[28px]");
    expect(nav.textContent).not.toContain(post.title);
    expect(figcaption.textContent).toContain("Petra Mafalda");
    expect(figcaption.querySelector('a[href="https://creativecommons.org/licenses/by/2.0/deed.pt"]')).not.toBeNull();
  });

  it("resolves livePosts inside RelatedBlogPosts for newly published slugs absent from static registry", () => {
    const newLiveGuide: BlogPost = {
      ...basePost,
      articleId: "live-uuid-enfermagem-2027" as BlogPost["articleId"],
      slug: "curriculo-tecnico-de-enfermagem-live-test" as BlogPostSlug,
      title: "Currículo Técnico de Enfermagem Live Test",
      status: "published",
    };
    const postWithLiveRelated = {
      ...basePost,
      relatedArticleIds: ["live-uuid-enfermagem-2027"],
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout
        post={postWithLiveRelated}
        Content={DummyContent}
        livePosts={[postWithLiveRelated, newLiveGuide]}
      />,
    );

    expect(html).toContain("/blog/curriculo-tecnico-de-enfermagem-live-test");
    expect(html).toContain("Currículo Técnico de Enfermagem Live Test");
  });

  it("uses editorialUpdatedAt for news and ignores technical updatedAt changes", () => {
    const post = {
      ...basePost,
      type: "news" as const,
      publishedAt: "2026-11-29T00:02:41.000Z",
      updatedAt: "2026-11-30T00:02:41.000Z",
      editorialUpdatedAt: "2026-11-29T00:02:41.000Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={post} Content={DummyContent} />,
    );

    expect(html).toContain('data-news-publication-date="true"');
    expect(html).not.toContain("Atualizado em");
  });

  it("renders clean minimalist byline with Applin Editorial without reviewer citation (Issue #136)", () => {
    const postWithReviewer = {
      ...basePost,
      authorName: "Applin Editorial",
      reviewerName: "Genildo Burgos",
      reviewedAt: "2026-09-22T14:00:00Z",
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={postWithReviewer} Content={DummyContent} />
    );

    expect(html).toContain("Applin Editorial");
    expect(html).toContain("/autor/applin-editorial");
    expect(html).not.toContain("Revisado por");
    expect(html).not.toContain("Paula Andreza");
  });

  it("does not render personal photo or corporate job title in article header", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );
    const headerHtml = html.slice(html.indexOf("<header"), html.indexOf("</header>"));

    expect(headerHtml).not.toContain("Genildo-Burgos-Analista-De-Automacao.png");
    expect(headerHtml).not.toContain("Pesquisador de Ergonomia Digital");
  });

  it("renders byline and author card for author Genildo Burgos", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).toContain("Genildo Burgos");
    expect(html).toContain("/autor/genildo-burgos");
    expect(html).toContain("Genildo-Burgos-Analista-De-Automacao.png");
    expect(html).toContain("Pesquisador de Ergonomia Digital");
  });

  it("omits redundant footer-duplicated boxes (EditorialCorrectionNotice & Nota de transparência) in streamlined article footer", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).not.toContain("Compromisso com a exatidão dos dados");
    expect(html).not.toContain("Nota de transparência editorial");
    expect(html).not.toContain("Quer aprofundar seus conhecimentos em");
    // Mantém RelatedBlogPosts único nos guias
    expect(html).not.toContain('id="most-read-heading"');
  });

  it("omits redundant hub recommendation CTA on normal career and resume articles", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).not.toContain('id="blog-article-cta-title"');
    expect(html).not.toContain('id="blog-article-support-title"');
    expect(html).toContain('id="bottom-share-heading"');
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
    expect(html).toContain('href="/?categoria=maturidade-45"');
    expect(html).not.toContain('id="blog-article-cta-title"');
  });

  it("renders Content in the reading body before Últimas notícias on news posts", () => {
    const newsPost = {
      ...basePost,
      type: "news" as const,
      slug: "noticia-mercado-trabalho-2026" as BlogPostSlug,
    };
    const NewsContent = () => (
      <div>
        <p>Introdução do artigo</p>
        <p>Detalhes da notícia</p>
      </div>
    );
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={NewsContent} />
    );

    expect(html).toContain("Detalhes da notícia");
    expect(html.indexOf("Detalhes da notícia")).toBeLessThan(
      html.indexOf('id="most-recent-heading"')
    );
    expect(html).toContain("Últimas notícias");
    expect(html).not.toContain("Nota de transparência editorial");
  });

  it("renders LeadCaptureCard in the desktop article sidebar with quick_alert on news", () => {
    const guideHtml = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(guideHtml).toContain('type="email"');
    expect(guideHtml).toContain("Seu melhor e-mail*");
    expect(guideHtml).toContain("Modelo de Currículo Grátis");

    const newsPost = {
      ...basePost,
      type: "news" as const,
      slug: "lei-idade-maxima-policias-bombeiros-militares" as BlogPostSlug,
      title: "Lei fixa idade máxima para entrar nas polícias e bombeiros",
    };
    const newsHtml = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={DummyContent} />
    );
    expect(newsHtml).toContain("Alertas e Guias no E-mail");
    expect(newsHtml).toContain("Explorar ferramentas grátis");
    expect(newsHtml).not.toContain("Modelo de Currículo Grátis");
  });

  it("renders a single compact final CTA to Gerador de Currículo Grátis before RelatedBlogPosts", () => {
    const html = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(html).toContain('aria-label="Gerador de Currículo Grátis"');
    expect(html).toContain('href="/ferramentas/gerador-curriculo-ats"');
    expect(html).toContain("Criar currículo grátis");
  });

  it("does not render external career/course recommendations block at the end of guides or news", () => {
    const guideHtml = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );
    expect(guideHtml).not.toContain('data-testid="career-recommendations-card"');

    const newsPost = {
      ...basePost,
      type: "news" as const,
      title: "Caged aponta recorde de contratações no primeiro trimestre",
      slug: "recorde-contratacoes-primeiro-trimestre" as BlogPostSlug,
    };
    const newsHtml = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={DummyContent} />
    );
    expect(newsHtml).not.toContain('data-testid="career-recommendations-card"');
  });

  it("renders Últimas notícias ranking with /noticias link on news posts", () => {
    const newsPost = {
      ...basePost,
      type: "news" as const,
      title: "Caged aponta recorde de contratações no primeiro trimestre",
      slug: "recorde-contratacoes-primeiro-trimestre" as BlogPostSlug,
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={DummyContent} />
    );

    expect(html).toContain('id="most-recent-heading"');
    expect(html).toContain("Últimas notícias");
    expect(html).toContain('href="/noticias"');
    expect(html).toContain("Ver todas as notícias");
    expect(html).toContain("01");
  });

  it("renders Últimas notícias on news posts while avoiding MostReadArticlesSection duplication", () => {
    const newsPost = {
      ...basePost,
      type: "news" as const,
      title: "Caged aponta recorde de contratações no primeiro trimestre",
      slug: "recorde-contratacoes-primeiro-trimestre" as BlogPostSlug,
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={DummyContent} />
    );

    expect(html).toContain('id="most-recent-heading"');
    expect(html).toContain("Últimas notícias");
    expect(html).not.toContain('id="most-read-heading"');
  });

  it("renders 2-column desktop layout with right sidebar (LeadCaptureCard + H2 TOC), without Ver resumo accordion, and mobile footer TOC trigger", () => {
    const postWithTakeaways: BlogPost & { slug: BlogPostSlug } = {
      ...basePost,
      heroAnswer: "Resposta rápida utilitária no topo.",
      keyTakeaways: [
        "Ponto 1: Formato ATS limpo",
        "Ponto 2: Dados quantitativos",
      ],
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout
        post={postWithTakeaways}
        Content={DummyContent}
        tocItems={[{ id: "secao-1", text: "Introdução ao Modelo", level: 2 }]}
      />
    );

    // HeroAnswer visível no topo com measure confortável
    expect(html).toContain("Resposta rápida utilitária no topo.");
    expect(html).toContain("max-w-3xl");
    expect(html).toContain("max-w-none");

    // Acordeão "Ver resumo" removido visualmente (dados preservados no objeto post)
    expect(html).not.toContain("Ver resumo");
    expect(postWithTakeaways.keyTakeaways).toHaveLength(2);

    // Layout 2 colunas no desktop (768px + sidebar direita 300-320px sticky com Índice + LeadCaptureCard)
    const asideMatch = html.match(/<aside[^>]*aria-label="Recursos e sumário do artigo"[\s\S]*?<\/aside>/)?.[0] ?? "";
    expect(asideMatch).toContain("sticky top-24");
    expect(asideMatch).toContain('aria-label="Sumário lateral do artigo"');
    expect(asideMatch).toContain("Modelo de Currículo Grátis");
    expect(html).toContain('aria-label="Recursos e sumário do artigo"');
    expect(html).toContain('aria-label="Sumário lateral do artigo"');
    expect(html).toContain('aria-label="Sumário do artigo"');
    expect(html).toContain("lg:grid-cols-[minmax(0,768px)_300px]");
    expect(html).toContain("xl:grid-cols-[minmax(0,768px)_320px]");
    expect(html).toContain('aria-label="Abrir índice do artigo"');
    expect(html).not.toContain("overflow-y-auto overscroll-contain");
    expect(html.indexOf('aria-label="Sumário lateral do artigo"')).toBeGreaterThan(
      html.indexOf("</header>")
    );
    expect(html.indexOf('aria-label="Sumário lateral do artigo"')).toBeLessThan(
      html.indexOf("Modelo de Currículo Grátis")
    );
  });

  it("renders BlogArticleSources open by default with >=14px list typography and non-button topic tags", () => {
    const postWithSourcesAndTags: BlogPost & { slug: BlogPostSlug } = {
      ...basePost,
      sources: [
        {
          title: "Lei Federal nº 14.751/2023",
          publisher: "Planalto",
          url: "https://www.planalto.gov.br/",
        },
      ],
      tags: ["carreira", "concurso-publico"],
    };

    const html = renderToStaticMarkup(
      <BlogArticleLayout post={postWithSourcesAndTags} Content={DummyContent} />
    );

    const sourcesStart = html.indexOf('aria-labelledby="blog-sources-title"');
    const sourcesSection = html.slice(sourcesStart, html.indexOf("</section>", sourcesStart));
    expect(sourcesSection).not.toContain("<details");
    expect(sourcesSection).toContain("text-sm sm:text-base");
    expect(sourcesSection).toContain("Lei Federal nº 14.751/2023");

    const topicsStart = html.indexOf('aria-labelledby="blog-topics-title"');
    const topicsSection = html.slice(topicsStart, html.indexOf("</section>", topicsStart));
    expect(topicsSection).not.toContain("shadow-2xs");
    expect(topicsSection).not.toContain("rounded-lg");
    expect(topicsSection).toContain("#carreira");
  });

  it("renders both top and bottom share bars with contextual titles for guides and news", () => {
    // 1. Artigo de guia de carreira padrão
    const guideHtml = renderToStaticMarkup(
      <BlogArticleLayout post={basePost} Content={DummyContent} />
    );

    expect(guideHtml).toContain('id="bottom-share-heading"');
    expect(guideHtml).toContain("Achou este guia útil? Compartilhe com quem está buscando emprego");
    // Verifica que existem 2 grupos de compartilhamento (topo e fechamento)
    const shareGroupMatches = guideHtml.match(/role="group"[^>]*aria-label="Opções de compartilhamento do artigo"/g);
    expect(shareGroupMatches?.length).toBe(2);

    // 2. Artigo do tipo news
    const newsPost = {
      ...basePost,
      type: "news" as const,
      title: "Caged aponta recorde de contratações no primeiro trimestre",
      slug: "recorde-contratacoes-primeiro-trimestre" as BlogPostSlug,
    };

    const newsHtml = renderToStaticMarkup(
      <BlogArticleLayout post={newsPost} Content={DummyContent} />
    );

    expect(newsHtml).toContain("Achou esta notícia útil? Compartilhe com sua rede");
  });

  describe("Applin Lê Player Placement (In-Article reading flow)", () => {
    it("does not render ApplinLePlayer in the top stack before TOC, leaving reading flow clear", () => {
      const whatsappPost: BlogPost & { slug: BlogPostSlug } = {
        ...basePost,
        slug: "como-enviar-curriculo-pelo-whatsapp" as BlogPostSlug,
        title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
      };

      const html = renderToStaticMarkup(
        <BlogArticleLayout post={whatsappPost} Content={DummyContent} />
      );

      // O topo do layout NÃO empilha o player antes do TOC
      const beforeContent = html.slice(0, html.indexOf("Conteúdo do artigo de teste."));
      expect(beforeContent).not.toContain("Applin Lê · Ensaio Narrado com Dora Ramos");
    });

    it("renders ApplinLePlayer cleanly when rendered inside Content in the reading body", () => {
      const ContentWithPlayer = () => (
        <div>
          <h2>Resposta direta: como fazer</h2>
          <p>Texto da resposta rápida.</p>
          <div id="applin-le-player-slot">Applin Lê Player no Miolo</div>
          <h2>Segunda Seção</h2>
        </div>
      );

      const html = renderToStaticMarkup(
        <BlogArticleLayout post={basePost} Content={ContentWithPlayer} />
      );

      expect(html).toContain("Applin Lê Player no Miolo");
      expect(html.indexOf("Resposta direta")).toBeLessThan(
        html.indexOf("Applin Lê Player no Miolo")
      );
      expect(html.indexOf("Applin Lê Player no Miolo")).toBeLessThan(
        html.indexOf("Segunda Seção")
      );
    });

    it("renders EditorialPostOpeningBanner and zero AdSense units", () => {
      const html = renderToStaticMarkup(
        <BlogArticleLayout post={basePost} Content={DummyContent} />
      );

      expect(html).toContain("banner-curriculo-desktop.webp");
      expect(html).not.toContain("Publicidade Lateral");
      expect(html).not.toContain("data-ad-slot=");
      expect(html).not.toContain("adsbygoogle");
    });
  });

  describe("FAQ Accordion & Heading Hierarchy (Clarity Dead Clicks & OpenSEO)", () => {
    it("renders FAQ items with only the first item open by default and subtle sans-serif headings", () => {
      const postWithFaq: BlogPost & { slug: BlogPostSlug } = {
        ...basePost,
        heroAnswer:
          "Destaque a **CNV ativa** e confira [nosso guia](/blog/curriculo-simples).",
        keyTakeaways: [
          "Destaque a **CNV ativa** e confira [nosso guia](/blog/curriculo-simples).",
        ],
        faq: [
          {
            question: "Como adaptar o currículo para sistemas ATS?",
            answer: "O mais recomendado é **não colocar foto** e conferir [nosso guia](/blog/curriculo-simples).",
          },
          {
            question: "Precisa enviar currículo em PDF?",
            answer: "Sim, prefira PDF com texto selecionável.",
          },
        ],
      };

      const html = renderToStaticMarkup(
        <BlogArticleLayout post={postWithFaq} Content={DummyContent} />
      );

      expect(html).toContain("<strong");
      expect(html).toContain("CNV ativa");
      expect(html).not.toContain("**CNV ativa**");

      const faqStart = html.indexOf('aria-labelledby="blog-faq-title"');
      const faqSection = html.slice(faqStart, html.indexOf("</section>", faqStart));
      const detailsMatches = faqSection.match(/<details[^>]*>/g) ?? [];
      expect(detailsMatches).toHaveLength(2);
      expect(detailsMatches[0]).toMatch(/\sopen(?:\s|>|=)/);
      expect(detailsMatches[1]).not.toMatch(/\sopen(?:\s|>|=)/);
      expect(faqSection).toContain("<summary");
      expect(faqSection).toContain("font-sans");
      expect(faqSection).toContain("font-medium");
      expect(faqSection).toContain("Como adaptar o currículo para sistemas ATS?</h3>");
      expect(faqSection).toContain("não colocar foto");
      expect(faqSection).not.toContain("**não colocar foto**");
      expect(faqSection).toContain('href="/blog/curriculo-simples"');
    });

    it("maintains valid heading hierarchy without H2 -> H4 skips when BlogComparisonTable is rendered", () => {
      const ContentWithComparison = () => (
        <div>
          <h2>Comparativo de Formatos</h2>
          <BlogComparisonTable
            rows={[
              {
                label: "Estrutura de Seções",
                recommended: "Coluna única com títulos claros",
                avoid: "Tabelas complexas e caixas de texto",
              },
            ]}
          />
        </div>
      );

      const html = renderToStaticMarkup(
        <BlogArticleLayout post={basePost} Content={ContentWithComparison} />
      );

      expect(html).toContain('<h2 id="bottom-share-heading"');

      const headingLevels = Array.from(html.matchAll(/<h([1-6])\b/g)).map((m) => Number(m[1]));
      expect(headingLevels[0]).toBe(1);

      for (let i = 1; i < headingLevels.length; i++) {
        expect(headingLevels[i] - headingLevels[i - 1]).toBeLessThanOrEqual(1);
      }
    });

    it.each(["guide", "news"] as const)(
      "renders left-aligned hero band aligned with the 2-column body zone and sidebar for %s",
      (type) => {
        const post = {
          ...basePost,
          type,
          media: {
            coverHorizontal: "https://cdn.applin.com.br/blog/articles/test/cover-horizontal.webp",
            coverAlt: "Capa do artigo",
          },
        };

        const page = document.createElement("div");
        page.innerHTML = renderToStaticMarkup(
          <BlogArticleLayout
            post={post}
            Content={DummyContent}
            tocItems={[{ id: "secao-1", text: "Primeira seção", level: 2 }]}
          />,
        );

        const hero = page.querySelector('[data-article-hero="true"]')!;
        const bodyZone = page.querySelector('[data-article-body-zone="true"]')!;
        const adSidebar = bodyZone.querySelector('[aria-label="Publicidade Lateral"]')!;
        const cover = hero.querySelector('img[alt="Capa do artigo"]')!;
        const prose = bodyZone.querySelector(".prose")!;

        expect(hero).not.toBeNull();
        expect(hero.className).toContain("lg:grid-cols-[minmax(0,768px)_300px]");
        expect(hero.className).toContain("xl:grid-cols-[minmax(0,768px)_320px]");
        expect(hero.innerHTML).toContain("lg:col-start-1");
        expect(bodyZone.className).toContain("lg:grid-cols-[minmax(0,768px)_300px]");
        expect(bodyZone.className).toContain("xl:grid-cols-[minmax(0,768px)_320px]");
        expect(bodyZone.className).not.toContain("items-start");
        expect(prose.className).not.toContain("prose-h2:border-t");
        expect(cover.className).toContain("max-h-[210px]");
        expect(cover.className).toContain("sm:max-h-[280px]");
        expect(cover.className).toContain("lg:max-h-[290px]");
        expect(page.innerHTML).not.toContain("z-[60] h-[2px]");
        expect(hero.querySelector("h1")?.textContent).toBe(post.title);
        expect(hero.querySelector('[aria-label="Publicidade Lateral"]')).toBeNull();
        expect(adSidebar).toBeNull();
        expect(bodyZone.innerHTML).toContain("banner-curriculo-desktop.webp");
        expect(hero.compareDocumentPosition(bodyZone) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      },
    );
  });
});
