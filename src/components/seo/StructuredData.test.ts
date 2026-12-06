import { describe, it, expect, afterEach } from "vitest";
import {
  buildBlogPostingStructuredData,
  buildHowToNode,
  buildInstitutionalHomeStructuredData,
} from "./StructuredData";
import type { BlogPost } from "@/lib/seo/blog";
import { getApplinLePodcast, type ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

afterEach(() => {
  delete process.env.APPLIN_COMMENTS_ENABLED;
});

interface HowToStep {
  "@type": string;
  position: number;
  name?: string;
  text?: string;
  url?: string;
}

interface BlogPostingNode {
  "@type": string;
  isAccessibleForFree?: boolean;
  creativeWorkStatus?: string;
  lastReviewed?: string;
  author?: {
    "@type": string;
    name: string;
    jobTitle?: string;
    url?: string;
    sameAs?: readonly string[];
  };
  reviewedBy?: {
    "@type": string;
    name: string;
    jobTitle?: string;
  };
  speakable?: {
    "@type": string;
    cssSelector: string[];
  };
  audience?: {
    "@type": string;
    audienceType: string;
  };
}

interface NewsArticleNode {
  "@type": string;
  headline?: string;
  datePublished?: string;
  dateModified?: string;
  isAccessibleForFree?: boolean;
  dateline?: string;
  citation?: Array<{
    name: string;
    url: string;
    publisher?: string;
  }>;
}

interface BreadcrumbListNode {
  "@type": string;
  itemListElement: Array<{
    "@type": string;
    position: number;
    name: string;
    item: string;
  }>;
}

interface FaqPageNode {
  "@type": string;
  inLanguage?: string;
  mainEntity?: Array<{
    "@type": string;
    name: string;
    acceptedAnswer?: {
      "@type": string;
      text: string;
    };
  }>;
}

interface HowToNode {
  "@type": string;
  name?: string;
  step?: HowToStep[];
}

describe("StructuredData - Schema.org JSON-LD Semantic Enrichment", () => {
  const basePost: BlogPost = {
    articleId: "administrative-assistant-resume" as BlogPost["articleId"],
    slug: "como-fazer-curriculo-perfeito" as BlogPost["slug"],
    primaryTopicId: "como-fazer-curriculo-perfeito",
    status: "published",
    title: "Como Fazer um Currículo Perfeito em 2026",
    seoTitle: "Como Fazer Currículo Perfeito: Guia Completo Passo a Passo",
    type: "guide",
    description: "Aprenda o passo a passo completo para montar um currículo campeão e passar na triagem da Gupy.",
    excerpt: "Guia prático definitivo com passos sequenciais e exemplos reais.",
    category: "Carreira & Nichos",
    section: "carreira",
    cluster: "carreira",
    searchIntent: "informational",
    primaryQuestion: "Como fazer um currículo do zero?",
    locale: "pt-BR",
    commercialTarget: null,
    recommendedOn: [],
    relatedArticleIds: ["curriculo-programador"],
    publishedAt: "2026-09-28T09:00:00Z",
    updatedAt: "2026-09-28T10:00:00Z",
    reviewedAt: "2026-09-28T10:30:00Z",
    reviewerName: "Genildo Burgos (Editor-Chefe)",
    readingTime: "7 min",
    authorName: "Redação Applin",
    heroAnswer: "Para criar um currículo de alto impacto, estruture seus dados com métricas e palavras-chave da vaga.",
    tags: ["currículo", "carreira", "gupy", "recolocação"],
    keyTakeaways: [
      "Defina seu objetivo profissional de forma sucinta",
      "Destaque resultados quantitativos nas experiências anteriores",
      "Insira palavras-chave técnicas alinhadas à vaga desejada",
    ],
    faq: [
      {
        question: "Quantas páginas deve ter o currículo?",
        answer: "O ideal para profissionais em início ou meio de carreira é ter entre 1 e 2 páginas.",
      },
    ],
    persona: "Profissionais em busca de recolocação ou primeiro emprego",
  };

  describe("buildHowToNode", () => {
    it("extracts HowToSteps from checklist blocks in AST", () => {
      const blocks: EditorialBlock[] = [
        {
          type: "heading",
          level: 2,
          text: "Passo a passo para formatar o currículo",
        },
        {
          type: "checklist",
          items: [
            "Defina seus dados de contato e LinkedIn atualizado",
            "Estruture o resumo profissional com palavras-chave",
            "Liste experiências em ordem cronológica inversa com métricas",
          ],
        },
      ];

      const result = buildHowToNode(basePost, "https://applin.com.br/blog/como-fazer-curriculo-perfeito", "https://applin.com.br/blog/como-fazer-curriculo-perfeito#webpage", blocks);
      expect(result).not.toBeNull();
      expect(result?.["@type"]).toBe("HowTo");
      expect(result?.name).toBe(basePost.title);

      const steps = result?.step as HowToStep[];
      expect(steps).toHaveLength(3);
      expect(steps[0].position).toBe(1);
      expect(steps[0].name).toContain("Passo 1");
      expect(steps[0].text).toBe("Defina seus dados de contato e LinkedIn atualizado");
      expect(steps[0].url).toBe("https://applin.com.br/blog/como-fazer-curriculo-perfeito");
    });

    it("extracts HowToSteps from ordered list blocks in AST", () => {
      const blocks: EditorialBlock[] = [
        {
          type: "heading",
          level: 2,
          text: "Etapas para cadastro na Gupy",
        },
        {
          type: "list",
          ordered: true,
          items: [
            "Preencha o perfil completo sem deixar campos vazios",
            "Faça upload do currículo em formato DOCX ou PDF limpo",
          ],
        },
      ];

      const result = buildHowToNode(basePost, "https://applin.com.br/blog/como-fazer-curriculo-perfeito", "https://applin.com.br/blog/como-fazer-curriculo-perfeito#webpage", blocks);
      expect(result).not.toBeNull();
      const steps = result?.step as HowToStep[];
      expect(steps).toHaveLength(2);
      expect(steps[1].position).toBe(2);
      expect(steps[1].name).toContain("Passo 2");
    });

    it("extracts HowToSteps from sequential headings (Passo 1, Passo 2)", () => {
      const blocks: EditorialBlock[] = [
        {
          type: "heading",
          level: 2,
          text: "Passo 1: Escolha o modelo certo de currículo",
        },
        {
          type: "paragraph",
          content: "Utilize um layout em coluna única compatível com sistemas ATS.",
        },
        {
          type: "heading",
          level: 2,
          text: "Passo 2: Revise ortografia e concordância",
        },
        {
          type: "paragraph",
          content: "Erros gramaticais eliminam candidatos na primeira triagem.",
        },
      ];

      const result = buildHowToNode(basePost, "https://applin.com.br/blog/como-fazer-curriculo-perfeito", "https://applin.com.br/blog/como-fazer-curriculo-perfeito#webpage", blocks);
      expect(result).not.toBeNull();
      const steps = result?.step as HowToStep[];
      expect(steps).toHaveLength(2);
      expect(steps[0].name).toBe("Passo 1: Escolha o modelo certo de currículo");
      expect(steps[0].text).toBe("Utilize um layout em coluna única compatível com sistemas ATS.");
    });

    it("falls back to keyTakeaways when no structured steps exist in AST for guide posts", () => {
      const blocks: EditorialBlock[] = [
        {
          type: "paragraph",
          content: "Texto descritivo geral sem checklist ou listas ordenadas.",
        },
      ];

      const result = buildHowToNode(basePost, "https://applin.com.br/blog/como-fazer-curriculo-perfeito", "https://applin.com.br/blog/como-fazer-curriculo-perfeito#webpage", blocks);
      expect(result).not.toBeNull();
      const steps = result?.step as HowToStep[];
      expect(steps).toHaveLength(3);
      expect(steps[0].text).toBe("Defina seu objetivo profissional de forma sucinta");
    });

    it("prioritizes proprietary methodology (Teste do Bloco de Notas) example_box into HowTo steps", () => {
      const blocks: EditorialBlock[] = [
        {
          type: "checklist",
          items: [
            "Cabeçalho com dados de contato",
            "Resumo profissional objetivo",
          ],
        },
        {
          type: "example_box",
          title: "Passo a Passo: Como Executar o Teste do Bloco de Notas",
          paragraphs: [
            "**Etapa 1 — Selecionar Tudo (Ctrl+A):** Abra o arquivo e pressione Ctrl+A.",
            "**Etapa 2 — Copiar para a Memória (Ctrl+C):** Pressione Ctrl+C para copiar.",
            "**Etapa 3 — Colar no Bloco de Notas (Ctrl+V):** Abra o Bloco de Notas e cole.",
          ],
        },
      ];

      const result = buildHowToNode(basePost, "https://applin.com.br/blog/curriculo-ats-o-que-e", "https://applin.com.br/blog/curriculo-ats-o-que-e#webpage", blocks);
      expect(result).not.toBeNull();
      expect(result?.name).toBe("Como Fazer o Teste do Bloco de Notas para Validar Currículo ATS");
      expect(result?.description).toContain("Metodologia proprietária do Applin");
      const steps = result?.step as HowToStep[];
      expect(steps).toHaveLength(3);
      expect(steps[0].name).toContain("Etapa 1");
      expect(steps[0].text).toContain("Ctrl+A");
      expect(steps[1].name).toContain("Etapa 2");
      expect(steps[1].text).toContain("Ctrl+C");
      expect(steps[2].name).toContain("Etapa 3");
      expect(steps[2].text).toContain("Ctrl+V");
    });

    it("returns null when post is not a guide and has fewer than 2 steps", () => {
      const nonGuidePost: BlogPost = {
        ...basePost,
        type: "news",
        title: "Mercado de Trabalho Registra Alta em Vagas de TI",
        primaryQuestion: "O que dizem os dados do Caged?",
        keyTakeaways: ["Apenas um ponto"],
      };

      const result = buildHowToNode(nonGuidePost, "https://applin.com.br/blog/vagas-ti", "https://applin.com.br/blog/vagas-ti#webpage", []);
      expect(result).toBeNull();
    });
  });

  describe("buildBlogPostingStructuredData", () => {
    it("generates rich BlogPosting with E-E-A-T reviewer, audience, speakable and HowTo", () => {
      const result = buildBlogPostingStructuredData(basePost);
      expect(result["@context"]).toBe("https://schema.org");

      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const blogPosting = graph.find((n) => n["@type"] === "BlogPosting") as BlogPostingNode | undefined;
      expect(blogPosting).toBeDefined();

      // Check E-E-A-T enhancements
      expect(blogPosting!.isAccessibleForFree).toBe(true);
      expect(blogPosting!.creativeWorkStatus).toBe("Published");

      // Check Author Organization
      expect(blogPosting!.author).toBeDefined();
      expect(blogPosting!.author?.["@type"]).toBe("Organization");
      expect(blogPosting!.author?.name).toBe("Applin Editorial");
      expect(blogPosting!.author?.url).toContain("/autor/applin-editorial");
      expect(blogPosting!.author?.sameAs).toBeDefined();

      // Check Reviewer is removed (Issue #136)
      expect(blogPosting!.reviewedBy).toBeUndefined();
      expect(blogPosting!.lastReviewed).toBeUndefined();

      // Check Speakable for Voice Search & AI Overviews
      expect(blogPosting!.speakable).toBeDefined();
      expect(blogPosting!.speakable?.["@type"]).toBe("SpeakableSpecification");
      expect(blogPosting!.speakable?.cssSelector).toContain("h1");

      // Check Audience Persona
      expect(blogPosting!.audience).toBeDefined();
      expect(blogPosting!.audience?.audienceType).toBe(basePost.persona);

      // Check FAQPage linkage
      const faq = graph.find((n) => n["@type"] === "FAQPage") as FaqPageNode | undefined;
      expect(faq).toBeDefined();
      expect(faq!.inLanguage).toBe("pt-BR");
      expect(faq!.mainEntity).toHaveLength(1);

      // Check HowTo inclusion
      const howTo = graph.find((n) => n["@type"] === "HowTo") as HowToNode | undefined;
      expect(howTo).toBeDefined();
      expect(howTo!.name).toBe(basePost.title);
    });

    it("generates NewsArticle with dateline and sources citation for news posts", () => {
      const newsPost: BlogPost = {
        ...basePost,
        articleId: "mte-novas-regras-fgts-2026" as BlogPost["articleId"],
        slug: "mte-novas-regras-fgts-2026" as BlogPost["slug"],
        type: "news",
        title: "MTE Anuncia Novas Regras para Saque do FGTS em 2026",
        factDate: "2026-09-28",
        sources: [
          {
            title: "Ministério do Trabalho e Emprego",
            url: "https://www.gov.br/trabalho-e-emprego/noticias/fgts-2026",
            publisher: "Governo Federal",
            isPrimary: true,
          },
        ],
        media: {
          coverHorizontal: "/images/news/mte-horizontal.webp",
          coverLandscape43: "/images/news/mte-landscape-43.webp",
          coverSquare: "/images/news/mte-square.webp",
        },
        editorialUpdatedAt: "2026-09-29T09:00:00Z",
      };

      const result = buildBlogPostingStructuredData(newsPost);
      const graph = result["@graph"] as Array<Record<string, unknown>>;

      const newsArticle = graph.find((n) => n["@type"] === "NewsArticle") as NewsArticleNode | undefined;
      expect(newsArticle).toBeDefined();
      expect(newsArticle!.headline).toBe(newsPost.title);
      expect(newsArticle!.datePublished).toBe(newsPost.publishedAt);
      expect(newsArticle!.dateModified).toBe(newsPost.editorialUpdatedAt);
      expect(newsArticle!.isAccessibleForFree).toBe(true);
      expect(newsArticle!.dateline).toBe("2026-09-28 — Redação Applin Carreiras");
      expect(newsArticle!.citation).toBeDefined();
      expect(newsArticle!.citation?.[0].name).toBe("Ministério do Trabalho e Emprego");
      expect(newsArticle!.citation?.[0].publisher).toBe("Governo Federal");

      // Verify breadcrumb points to cluster hub
      const breadcrumb = graph.find((n) => n["@type"] === "BreadcrumbList") as BreadcrumbListNode | undefined;
      expect(breadcrumb!.itemListElement[1].name).toBe("Carreira");
      expect(breadcrumb!.itemListElement[1].item).toBe("https://applin.com.br/carreira");
    });

    it("generates rich FAQPage structured data for curriculo-com-ia answering high-intent queries", () => {
      const post = (blogPostsFromRegistry as readonly BlogPost[]).find((p) => p.slug === "curriculo-com-ia");
      expect(post).toBeDefined();

      const result = buildBlogPostingStructuredData(post!);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const faq = graph.find((n) => n["@type"] === "FAQPage") as FaqPageNode | undefined;

      expect(faq).toBeDefined();
      expect(faq!.inLanguage).toBe("pt-BR");
      expect(faq!.mainEntity).toBeDefined();
      expect(faq!.mainEntity!.length).toBeGreaterThanOrEqual(3);

      const questions = faq!.mainEntity!.map((q) => q.name);
      expect(questions).toContain("Como criar currículo com IA sem inventar dados?");
      expect(questions).toContain("Qual a melhor IA para fazer currículo e passar na triagem ATS?");
    });

    it("generates rich ImageObject with licensable metadata, dimensions and descriptive caption", () => {
      const result = buildBlogPostingStructuredData(basePost);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const blogPosting = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      expect(blogPosting).toBeDefined();

      const image = blogPosting!.image as Record<string, unknown>;
      expect(image).toBeDefined();
      expect(image["@type"]).toBe("ImageObject");
      expect(image.width).toBe(1200);
      expect(image.height).toBe(630);
      expect(image.creditText).toBe("Applin Carreiras");
      expect(image.copyrightNotice).toBe("© Applin Carreiras. Todos os direitos reservados.");
      expect(image.creator).toEqual({
        "@type": "Organization",
        name: "Applin Carreiras",
        url: "https://applin.com.br",
      });
      expect(image.license).toBe("https://applin.com.br/termos");
      expect(image.acquireLicensePage).toBe("https://applin.com.br/termos");
      expect(image.caption).toBeDefined();
    });

    it("generates enriched licensable ImageObject when post has photojournalism media metadata", () => {
      const postWithMedia: BlogPost = {
        ...basePost,
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverHorizontal.webp",
          coverLandscape43: "https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverLandscape43.webp",
          coverSquare: "https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverSquare.webp",
          coverAlt: "Profissional de serviços gerais limpando piso corporativo",
          photographer: "Peter van der Sluijs",
          provider: "Wikimedia Commons",
          sourcePageUrl: "https://commons.wikimedia.org/wiki/File:Cleaning_of_a_floor_in_company_Vietnam.jpg",
        },
      };

      const result = buildBlogPostingStructuredData(postWithMedia);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const blogPosting = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      expect(blogPosting).toBeDefined();

      const images = blogPosting!.image as Array<Record<string, unknown>>;
      expect(Array.isArray(images)).toBe(true);
      expect(images).toHaveLength(3);
      const image = images[0];
      expect(image["@type"]).toBe("ImageObject");
      expect(image.url).toBe("https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverHorizontal.webp");
      expect(image.contentUrl).toBe("https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverHorizontal.webp");
      expect(image.width).toBe(1200);
      expect(image.height).toBe(675);
      expect(images[1].url).toBe("https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverLandscape43.webp");
      expect(images[1].width).toBe(1200);
      expect(images[1].height).toBe(900);
      expect(images[2].url).toBe("https://cdn.applin.com.br/blog/articles/curriculo-para-servicos-gerais/coverSquare.webp");
      expect(images[2].width).toBe(800);
      expect(images[2].height).toBe(800);
      expect(image.creditText).toBe("Peter van der Sluijs / Wikimedia Commons");
      expect(image.copyrightNotice).toBe("© Peter van der Sluijs / Wikimedia Commons. Uso editorial no Applin Carreiras.");
      expect(image.creator).toEqual({
        "@type": "Person",
        name: "Peter van der Sluijs",
      });
      expect(image.license).toBe("https://commons.wikimedia.org/wiki/File:Cleaning_of_a_floor_in_company_Vietnam.jpg");
      expect(image.acquireLicensePage).toBe("https://commons.wikimedia.org/wiki/File:Cleaning_of_a_floor_in_company_Vietnam.jpg");
      expect(image.caption).toBe("Profissional de serviços gerais limpando piso corporativo");
    });

    it("emits image as ImageObject[] including inline chart blocks when blocks contain type=image", () => {
      const postWithMedia: BlogPost = {
        ...basePost,
        media: {
          coverHorizontal: "https://cdn.applin.com.br/blog/articles/teste/cover-horizontal.webp",
          coverAlt: "Capa editorial do artigo",
        },
      };
      const blocks = [
        {
          type: "image" as const,
          src: "https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png",
          alt: "Gráfico dos 10 estados com maior interesse em vaga de emprego (2026-11)",
          caption: "Fonte: Google Trends (referência 2026-11), cruzado com códigos IBGE.",
          width: 1200,
          height: 675,
        },
      ];

      const result = buildBlogPostingStructuredData(postWithMedia, blocks);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const blogPosting = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown>;
      expect(Array.isArray(blogPosting.image)).toBe(true);

      const images = blogPosting.image as Array<Record<string, unknown>>;
      expect(images).toHaveLength(2);
      expect(images[0].url).toBe("https://cdn.applin.com.br/blog/articles/teste/cover-horizontal.webp");
      expect(images[1]["@type"]).toBe("ImageObject");
      expect(images[1].contentUrl).toBe("https://cdn.applin.com.br/dados/charts/trends_vaga_emprego_ranking_uf.png");
      expect(images[1].caption).toBe("Fonte: Google Trends (referência 2026-11), cruzado com códigos IBGE.");
    });

    it("generates institutional home structured data with WebPage, WebSite, and Organization", () => {
      const result = buildInstitutionalHomeStructuredData();
      const graph = result["@graph"] as Array<Record<string, unknown>>;

      const org = graph.find((n) => n["@type"] === "Organization");
      expect(org).toBeDefined();
      expect(org?.name).toBe("Applin Carreiras");
      expect(org?.alternateName).toEqual(["Applin", "Portal Applin"]);
      expect(org?.url).toBe("https://applin.com.br");

      const website = graph.find((n) => n["@type"] === "WebSite");
      expect(website).toBeDefined();
      expect(website?.name).toBe("Applin Carreiras");
      expect(website?.alternateName).toEqual(["Applin", "Portal Applin"]);

      const app = graph.find((n) => n["@type"] === "SoftwareApplication");
      expect(app).toBeUndefined();

      const webpage = graph.find((n) => n["@type"] === "WebPage");
      expect(webpage).toBeDefined();
      expect(webpage?.url).toBe("https://applin.com.br/");
      expect(webpage?.name).toBe("Applin Carreiras — Guias Práticos de Currículo e Emprego");
    });

    it("generates institutional home structured data with FAQPage when FAQs are provided", () => {
      const mockFaqs = [
        {
          question: "Como colocar trabalho autônomo no currículo?",
          answer: "Descreva como Autônomo com as principais atividades e conquistas.",
        },
      ];
      const result = buildInstitutionalHomeStructuredData(mockFaqs);
      const graph = result["@graph"] as Array<Record<string, unknown>>;

      const faqNode = graph.find((n) => n["@type"] === "FAQPage") as FaqPageNode | undefined;
      expect(faqNode).toBeDefined();
      expect(faqNode?.mainEntity).toHaveLength(1);
      expect(faqNode?.mainEntity?.[0].name).toBe("Como colocar trabalho autônomo no currículo?");
      expect(faqNode?.mainEntity?.[0].acceptedAnswer?.text).toContain("Descreva como Autônomo");
    });

    it("adiciona nós de schema Comment, commentCount e interactionStatistic no BlogPosting quando há comentários aprovados", () => {
      process.env.APPLIN_COMMENTS_ENABLED = "true";
      const mockComments = [
        {
          id: "c-101",
          authorName: "Mariana Silva",
          text: "Ótimo guia! O [modelo cronológico](https://applin.com.br) me ajudou muito.",
          dateCreated: "2026-11-12T18:00:00.000Z",
          upvoteCount: 3,
          status: "approved",
        },
        {
          id: "c-102",
          authorName: "Equipe Editorial Applin",
          text: "Qual a melhor dica para quem busca primeiro emprego aos 18 anos?",
          dateCreated: "2026-11-12T19:30:00.000Z",
          status: "approved",
          isEditorial: true,
        },
        {
          id: "c-103",
          authorName: "Spammer",
          text: "Comentário que ainda está pendente de moderação",
          status: "pending",
        },
      ];

      const result = buildBlogPostingStructuredData(basePost, undefined, mockComments);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;

      expect(articleNode).toBeDefined();
      expect(articleNode?.commentCount).toBe(2); // apenas os aprovados
      expect(articleNode?.interactionStatistic).toEqual({
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/CommentAction",
        userInteractionCount: 2,
      });

      const comments = articleNode?.comment as Array<Record<string, unknown>> | undefined;
      expect(comments).toBeDefined();
      expect(comments).toHaveLength(2);

      // Comentário 1 (Leitor)
      expect(comments?.[0]["@type"]).toBe("Comment");
      expect(comments?.[0]["@id"]).toContain("#comment-c-101");
      expect(comments?.[0].text).toBe("Ótimo guia! O modelo cronológico me ajudou muito."); // sem link markdown
      expect(comments?.[0].dateCreated).toBe("2026-11-12T18:00:00.000Z");
      expect(comments?.[0].upvoteCount).toBe(3);
      expect(comments?.[0].author).toEqual({
        "@type": "Person",
        name: "Mariana Silva",
      });

      // Comentário 2 (Editorial / E-E-A-T)
      expect(comments?.[1]["@type"]).toBe("Comment");
      expect(comments?.[1]["@id"]).toContain("#comment-c-102");
      expect(comments?.[1].upvoteCount).toBeUndefined();
      expect(comments?.[1].author).toEqual({
        "@type": "Organization",
        name: "Equipe Editorial Applin Carreiras",
        url: "https://applin.com.br",
      });
    });

    it("omite dados estruturados UGC enquanto a participação está suspensa", () => {
      const result = buildBlogPostingStructuredData(basePost, undefined, [
        {
          id: "c-disabled",
          authorName: "Leitor",
          text: "Comentário preservado, mas temporariamente fora do schema.",
          status: "approved",
        },
      ]);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown>;

      expect(articleNode.commentCount).toBeUndefined();
      expect(articleNode.comment).toBeUndefined();
      expect(articleNode.interactionStatistic).toBeUndefined();
    });

    it("omite commentCount, comment e interactionStatistic quando não há comentários aprovados", () => {
      const result = buildBlogPostingStructuredData(basePost, undefined, []);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;

      expect(articleNode).toBeDefined();
      expect(articleNode?.commentCount).toBeUndefined();
      expect(articleNode?.comment).toBeUndefined();
      expect(articleNode?.interactionStatistic).toBeUndefined();
    });

    it("enriches about nodes with Wikidata sameAs ontology links for recognized tags", () => {
      const result = buildBlogPostingStructuredData(basePost);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const blogPosting = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;

      expect(blogPosting).toBeDefined();
      const aboutList = blogPosting?.about as Array<{ "@type": string; name: string; sameAs?: string }> | undefined;
      expect(aboutList).toBeDefined();
      expect(aboutList?.length).toBe(basePost.tags.length);

      const cvItem = aboutList?.find((item) => item.name === "currículo");
      expect(cvItem).toBeDefined();
      expect(cvItem?.sameAs).toBe("https://www.wikidata.org/wiki/Q186649");

      const careerItem = aboutList?.find((item) => item.name === "carreira");
      expect(careerItem).toBeDefined();
      expect(careerItem?.sameAs).toBe("https://www.wikidata.org/wiki/Q28640");
    });
  });

  describe("VideoObject (Applin Lê - Audiovisual Flywheel)", () => {
    it("injeta VideoObject no @graph e vincula ao articleNode quando o artigo possui vídeo", () => {
      const postWithVideo: BlogPost = {
        ...basePost,
        slug: "como-enviar-curriculo-pelo-whatsapp" as BlogPost["slug"],
        title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
      };

      const result = buildBlogPostingStructuredData(postWithVideo);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      const videoNode = graph.find((n) => n["@type"] === "VideoObject") as Record<string, unknown> | undefined;

      expect(articleNode).toBeDefined();
      expect(articleNode?.video).toEqual({
        "@id": "https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp#video",
      });

      expect(videoNode).toBeDefined();
      expect(videoNode?.name).toBe("Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido");
      expect(videoNode?.embedUrl).toBe("https://www.youtube-nocookie.com/embed/DI9iDaInz-w");
      expect(videoNode?.contentUrl).toBe("https://www.youtube.com/watch?v=DI9iDaInz-w");
      expect(videoNode?.thumbnailUrl).toBe("https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg");
      expect(videoNode?.duration).toBe("PT9M9S");
      expect(videoNode?.uploadDate).toBe("2026-11-13T03:01:50Z");
      expect(videoNode?.inLanguage).toBe("pt-BR");
      expect(videoNode?.publisher).toEqual({
        "@id": "https://applin.com.br/#organization",
      });
      expect(videoNode?.isPartOf).toEqual({
        "@id": "https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp#webpage",
      });
    });

    it("não injeta VideoObject quando o artigo não possui vídeo cadastrado", () => {
      const postWithoutVideo: BlogPost = {
        ...basePost,
        slug: "curriculo-jovem-aprendiz" as BlogPost["slug"],
      };

      const result = buildBlogPostingStructuredData(postWithoutVideo);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      const videoNode = graph.find((n) => n["@type"] === "VideoObject");

      expect(articleNode).toBeDefined();
      expect(articleNode?.video).toBeUndefined();
      expect(videoNode).toBeUndefined();
    });
  });

  describe("AudioObject (Applin Lê - Audio Podcast Flywheel)", () => {
    it("injeta AudioObject no @graph e vincula ao articleNode quando o artigo possui podcast", () => {
      const postWithAudio: BlogPost = {
        ...basePost,
        slug: "como-enviar-curriculo-pelo-whatsapp" as BlogPost["slug"],
        publishedAt: "2026-11-13T03:01:50Z",
      };

      const result = buildBlogPostingStructuredData(postWithAudio);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      const audioNode = graph.find((n) => n["@type"] === "AudioObject") as Record<string, unknown> | undefined;

      expect(articleNode).toBeDefined();
      expect(articleNode?.audio).toEqual({
        "@id": "https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp#audio",
      });

      expect(audioNode).toBeDefined();
      expect(audioNode?.name).toBe("Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido");
      expect(audioNode?.contentUrl).toBe(getApplinLePodcast(postWithAudio.slug)?.audioUrl);
      expect(audioNode?.encodingFormat).toBe("audio/mp4");
      expect(audioNode?.duration).toBe("PT9M9S");
      expect(audioNode?.uploadDate).toBe("2026-11-13T03:01:50Z");
      expect(audioNode?.inLanguage).toBe("pt-BR");
      expect(audioNode?.author).toEqual({
        "@type": "Person",
        name: "Dora Ramos",
      });
      expect(audioNode?.publisher).toEqual({
        "@id": "https://applin.com.br/#organization",
      });
      expect(audioNode?.isPartOf).toEqual({
        "@id": "https://applin.com.br/blog/como-enviar-curriculo-pelo-whatsapp#webpage",
      });
    });

    it("injeta AudioObject para um episódio disponível apenas no catálogo da CDN", () => {
      const post = { ...basePost, slug: "curriculo-para-auxiliar-de-limpeza" };
      const podcast: ApplinLePodcastEpisode = {
        slug: post.slug,
        title: "Currículo para auxiliar de limpeza",
        description: "Versão narrada do guia de currículo para auxiliar de limpeza.",
        spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
        amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990",
        rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
        audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-auxiliar-de-limpeza.m4a",
        durationLabel: "6 min",
        durationIso: "PT6M37S",
        publishedAt: "2026-12-04T16:01:37Z",
        audioPersona: "Dora Ramos",
      };

      expect(getApplinLePodcast(post.slug)).toBeUndefined();

      const graph = buildBlogPostingStructuredData(post, undefined, undefined, podcast)["@graph"];
      const articleNode = graph.find((node) => node["@type"] === "BlogPosting");
      const audioNode = graph.find((node) => node["@type"] === "AudioObject");

      expect(audioNode).toMatchObject({
        contentUrl: podcast.audioUrl,
        encodingFormat: "audio/mp4",
        uploadDate: podcast.publishedAt,
        duration: podcast.durationIso,
      });
      expect(articleNode?.audio).toEqual({ "@id": audioNode?.["@id"] });
    });

    it("não injeta AudioObject quando o artigo não possui podcast cadastrado", () => {
      const postWithoutAudio: BlogPost = {
        ...basePost,
        slug: "curriculo-jovem-aprendiz" as BlogPost["slug"],
      };

      const result = buildBlogPostingStructuredData(postWithoutAudio);
      const graph = result["@graph"] as Array<Record<string, unknown>>;
      const articleNode = graph.find((n) => n["@type"] === "BlogPosting") as Record<string, unknown> | undefined;
      const audioNode = graph.find((n) => n["@type"] === "AudioObject");

      expect(articleNode).toBeDefined();
      expect(articleNode?.audio).toBeUndefined();
      expect(audioNode).toBeUndefined();
    });
  });
});
