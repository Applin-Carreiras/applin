import type { BlogPost } from "@/lib/seo/blog";
import { isCommentsFeatureEnabled } from "@/lib/features";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import type { EditorialTool } from "@/lib/editorial/tools";
import { getToolFaqItems } from "@/components/editorial/tools/ToolFaqAccordion";
import { resolveAuthorEntity } from "@/lib/editorial/authors";
import { getApplinLePodcast, type ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";
import { resolveWikidataEntity } from "@/lib/seo/wikidataTaxonomy";
import { buildArticleCoverImageObject, buildArticleCoverImageObjects, buildArticleImagesField } from "@/lib/editorial/imageBlocks";
import { BLOG_LOCALE_HUB_LABELS, getAbsoluteBlogPostUrl, getBlogArticleOgImageUrl, getBlogAuthorUrl, getBlogBreadcrumb, hasMeaningfulEditorialUpdate } from "@/lib/seo/blog";
import { getPostKicker } from "@/lib/editorial/taxonomy";

const SITE_URL = "https://applin.com.br";
const LOGO_URL = `${SITE_URL}/images/logo-full.png`;

function toAbsoluteUrl(pathOrUrl?: string): string | undefined {
  if (!pathOrUrl) return undefined;
  if (pathOrUrl.startsWith("http://") || pathOrUrl.startsWith("https://")) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

const applinSocialProfiles = [
  "https://www.wikidata.org/wiki/Q142264642",
  "https://www.linkedin.com/company/applin-com-br",
  "https://www.youtube.com/@ApplinCarreiras",
  "https://music.youtube.com/@ApplinCarreiras",
  "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
  "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
  "https://github.com/Applin-Carreiras",
] as const;

const SITE_NAME = "Applin Carreiras";
const SITE_DESCRIPTION = "Conteúdo editorial sobre currículo, carreira, emprego e empregabilidade.";

interface StructuredDataProps {
  data: unknown;
}

/**
 * Fábrica canônica única da entidade Organization.
 * Reutilizada em todas as páginas para que o mesmo `@id` (#organization)
 * descreva sempre a mesma entidade (name, url, logo, sameAs idênticos).
 */
export function buildApplinOrganization() {
  return {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "Applin Carreiras",
    alternateName: ["Applin", "Portal Applin"],
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publishingPrinciples: `${SITE_URL}/politica-editorial`,
    founder: {
      "@type": "Person",
      "@id": `${SITE_URL}/autor/genildo-burgos#person`,
      name: "Genildo Burgos",
      url: `${SITE_URL}/autor/genildo-burgos`,
      jobTitle: "Fundador e Editor",
      sameAs: [
        "https://www.linkedin.com/in/genildo-burgos/",
        "https://github.com/genildoburgos",
        "https://medium.com/@genildob",
        "https://substack.com/@genildoburgos",
        "https://x.com/GenildoBurgos_",
        "https://gnldburgos925952.jusbrasil.com.br/",
      ],
    },
    logo: { "@type": "ImageObject", url: LOGO_URL },
    sameAs: applinSocialProfiles,
  };
}

/**
 * Fábrica canônica única da entidade WebSite.
 * Reutilizada em todas as páginas para que o mesmo `@id` (#website)
 * descreva sempre a mesma entidade (name, description, url, publisher idênticos).
 *
 * NOTA: `potentialAction` (SearchAction) aponta para a rota de busca real e
 * indexável `/busca?q=` (issue #8). Como esta fábrica é compartilhada, a
 * SearchAction é aplicada tanto ao grafo da home quanto ao grafo dos artigos.
 */
export function buildApplinWebSite() {
  return {
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    name: SITE_NAME,
    alternateName: ["Applin", "Portal Applin"],
    url: SITE_URL,
    description: SITE_DESCRIPTION,
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/busca?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

function buildArticleAboutEntities(post: BlogPost): Array<{ "@type": "Thing"; name: string; sameAs?: string }> {
  const seenSameAs = new Set<string>();
  const seenNames = new Set<string>();
  const items: Array<{ "@type": "Thing"; name: string; sameAs?: string }> = [];
  for (const entity of post.wikidata ?? []) {
    if (!entity?.url || seenSameAs.has(entity.url)) continue;
    seenSameAs.add(entity.url);
    const name = entity.label || entity.qid;
    seenNames.add(name.toLowerCase());
    items.push({ "@type": "Thing", name, sameAs: entity.url });
  }
  for (const tag of post.tags) {
    const wikiEntity = resolveWikidataEntity(tag);
    if (wikiEntity && !seenSameAs.has(wikiEntity.url)) {
      seenSameAs.add(wikiEntity.url);
      items.push({ "@type": "Thing", name: tag, sameAs: wikiEntity.url });
    } else if (!wikiEntity && !seenNames.has(tag.toLowerCase())) {
      seenNames.add(tag.toLowerCase());
      items.push({ "@type": "Thing", name: tag });
    }
  }
  return items;
}

function cleanTextForSchema(raw: string): string {
  return raw
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_`#]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function truncateAtWordBoundary(raw: string, maxLength = 70): string {
  const text = raw.trim();
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  return (lastSpace > 20 ? sliced.slice(0, lastSpace) : sliced).trim();
}

export function buildHowToNode(
  post: BlogPost,
  pageUrl: string,
  webPageId: string,
  blocks?: readonly EditorialBlock[]
): Record<string, unknown> | null {
  const isCandidate =
    post.type === "guide" ||
    post.title.toLowerCase().startsWith("como ") ||
    Boolean(post.primaryQuestion?.toLowerCase().startsWith("como "));

  const steps: Array<{
    "@type": "HowToStep";
    position: number;
    name: string;
    text: string;
    url: string;
  }> = [];

  let customHowToName: string | undefined;
  let customHowToDescription: string | undefined;

  // 1. Extração estruturada a partir de blocos AST
  if (blocks && Array.isArray(blocks) && blocks.length > 0) {
    // Prioridade 0: Metodologia proprietária com passos explícitos (ex: Teste do Bloco de Notas)
    const methodologyBox = blocks.find(
      (b): b is Extract<EditorialBlock, { type: "example_box" }> =>
        b.type === "example_box" &&
        Boolean(
          b.title?.toLowerCase().includes("teste do bloco de notas") ||
          b.title?.toLowerCase().includes("bloco de notas")
        ) &&
        Array.isArray(b.paragraphs) &&
        b.paragraphs.length >= 2
    );

    if (methodologyBox) {
      customHowToName = "Como Fazer o Teste do Bloco de Notas para Validar Currículo ATS";
      customHowToDescription =
        "Metodologia proprietária do Applin para simular o parser de sistemas ATS em 3 etapas com Ctrl+A, Ctrl+C e Ctrl+V no Bloco de Notas.";
      methodologyBox.paragraphs.forEach((p: string, idx: number) => {
        const cleaned = cleanTextForSchema(p);
        if (cleaned) {
          const shortName = truncateAtWordBoundary(cleaned.split(/[.:—–-]/)[0], 70);
          steps.push({
            "@type": "HowToStep",
            position: idx + 1,
            name: shortName || `Etapa ${idx + 1}`,
            text: cleaned,
            url: pageUrl,
          });
        }
      });
    }

    // Prioridade A: bloco checklist (apenas instruções acionáveis; ignora checklists de perguntas de conferência)
    if (steps.length === 0) {
      const checklistBlock = blocks.find(
        (b): b is Extract<EditorialBlock, { type: "checklist" }> => {
          if (b.type !== "checklist" || !Array.isArray(b.items) || b.items.length < 2) {
            return false;
          }
          const questionCount = b.items.filter((item: string) => item.trim().endsWith("?")).length;
          return questionCount < Math.ceil(b.items.length / 2);
        }
      );
      if (checklistBlock) {
        checklistBlock.items.forEach((item: string, idx: number) => {
          const cleaned = cleanTextForSchema(item);
          if (cleaned) {
            const shortName = truncateAtWordBoundary(cleaned.split(/[.:-]/)[0], 70);
            steps.push({
              "@type": "HowToStep",
              position: idx + 1,
              name: `Passo ${idx + 1}: ${shortName || `Etapa ${idx + 1}`}`,
              text: cleaned,
              url: pageUrl,
            });
          }
        });
      }
    }

    // Prioridade B: lista numerada/ordenada (ordered list)
    if (steps.length === 0) {
      const orderedList = blocks.find(
        (b): b is Extract<EditorialBlock, { type: "list" }> =>
          b.type === "list" && Boolean(b.ordered) && Array.isArray(b.items) && b.items.length >= 2
      );
      if (orderedList) {
        orderedList.items.forEach((item: string, idx: number) => {
          const cleaned = cleanTextForSchema(item);
          if (cleaned) {
            const shortName = truncateAtWordBoundary(cleaned.split(/[.:-]/)[0], 70);
            steps.push({
              "@type": "HowToStep",
              position: idx + 1,
              name: `Passo ${idx + 1}: ${shortName || `Etapa ${idx + 1}`}`,
              text: cleaned,
              url: pageUrl,
            });
          }
        });
      }
    }

    // Prioridade C: cabeçalhos sequenciais de passos ("Passo 1", "Etapa 1", etc.)
    if (steps.length === 0) {
      for (let i = 0; i < blocks.length; i++) {
        const b = blocks[i];
        if (
          b.type === "heading" &&
          /(?:passo|etapa|fase)\s*\d+|^\d+[\.\)]\s+/i.test(b.text)
        ) {
          const headingText = cleanTextForSchema(b.text);
          let stepText = headingText;
          const nextBlock = blocks[i + 1];
          if (nextBlock && nextBlock.type === "paragraph" && nextBlock.content) {
            stepText = cleanTextForSchema(nextBlock.content);
          }
          steps.push({
            "@type": "HowToStep",
            position: steps.length + 1,
            name: headingText,
            text: stepText,
            url: `${pageUrl}#step-${steps.length + 1}`,
          });
        }
      }
    }
  }

  // 2. Fallback por keyTakeaways para guias práticos
  if (
    steps.length < 2 &&
    isCandidate &&
    post.keyTakeaways &&
    post.keyTakeaways.length >= 2
  ) {
    steps.length = 0;
    post.keyTakeaways.forEach((item, idx) => {
      const cleaned = cleanTextForSchema(item);
      const shortName = cleaned.split(/[.:-]/)[0].trim().slice(0, 70);
      steps.push({
        "@type": "HowToStep",
        position: idx + 1,
        name: `Passo ${idx + 1}: ${shortName || `Diretriz ${idx + 1}`}`,
        text: cleaned,
        url: `${pageUrl}#step-${idx + 1}`,
      });
    });
  }

  if (steps.length < 2) {
    return null;
  }

  const minutes = parseInt(post.readingTime, 10);
  const totalTime = !isNaN(minutes) && minutes > 0 ? `PT${minutes}M` : undefined;

  return {
    "@type": "HowTo",
    "@id": `${pageUrl}#howto`,
    name: customHowToName || post.title,
    description: customHowToDescription || post.description,
    inLanguage: post.locale,
    isPartOf: {
      "@id": webPageId,
    },
    ...(totalTime ? { totalTime } : {}),
    step: steps,
  };
}

export function buildEditorialHomeStructuredData(posts: readonly (Pick<BlogPost, "slug" | "title" | "locale"> & Partial<Pick<BlogPost, "type">>)[] = []) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "CollectionPage",
        "@id": `${SITE_URL}/#collection`,
        url: `${SITE_URL}/`,
        name: SITE_NAME,
        description: SITE_DESCRIPTION,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        hasPart: posts.map((post) => ({
          "@type": "BlogPosting",
          "@id": `${getAbsoluteBlogPostUrl(post)}#article`,
          url: getAbsoluteBlogPostUrl(post),
          name: post.title,
        })),
      },
    ],
  };
}

export function buildInstitutionalHomeStructuredData(
  faqs?: readonly { question: string; answer?: unknown }[],
) {
  const graph: Array<Record<string, unknown>> = [
    buildApplinOrganization(),
    buildApplinWebSite(),
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Applin Carreiras — Guias Práticos de Currículo e Emprego",
      description:
        "Modelos práticos de currículo, mensagens para WhatsApp e orientações para profissionais maduros, autônomos e ofícios essenciais.",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      publisher: { "@id": `${SITE_URL}/#organization` },
    },
  ];

  if (faqs && faqs.length > 0) {
    const validFaqs = faqs.filter(
      (f): f is { question: string; answer: string } => typeof f.answer === "string",
    );
    if (validFaqs.length > 0) {
      graph.push({
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        isPartOf: { "@id": `${SITE_URL}/#webpage` },
        mainEntity: validFaqs.map((faq) => ({
          "@type": "Question",
          name: cleanTextForSchema(faq.question),
          acceptedAnswer: {
            "@type": "Answer",
            text: cleanTextForSchema(faq.answer),
          },
        })),
      });
    }
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

function buildDefaultImageObject(caption: string, url = `${SITE_URL}/opengraph-image`) {
  return {
    "@type": "ImageObject",
    "@id": `${url}#image`,
    url,
    contentUrl: url,
    width: 1200,
    height: 630,
    caption,
    creditText: "Applin Carreiras",
    creator: {
      "@type": "Organization",
      name: "Applin Carreiras",
      url: SITE_URL,
    },
    copyrightHolder: {
      "@id": `${SITE_URL}/#organization`,
    },
    copyrightNotice: "© Applin Carreiras. Todos os direitos reservados.",
    license: `${SITE_URL}/termos`,
    acquireLicensePage: `${SITE_URL}/termos`,
  };
}

function buildArticleImageObject(post: BlogPost): Record<string, unknown> {
  return buildArticleCoverImageObject(
    post,
    buildDefaultImageObject(post.media?.coverAlt || `${post.title} | Blog Applin`, getBlogArticleOgImageUrl(post)),
    SITE_URL,
  );
}

export interface ArticleStructuredComment {
  id: string;
  authorName: string;
  text: string;
  createdAt?: string;
  dateCreated?: string;
  upvoteCount?: number;
  status?: string;
  isEditorial?: boolean;
}

export function buildBlogPostingStructuredData(
  post: BlogPost,
  blocks?: readonly EditorialBlock[],
  comments?: readonly ArticleStructuredComment[],
  livePodcast?: ApplinLePodcastEpisode,
) {
  const pageUrl = getAbsoluteBlogPostUrl(post);
  const breadcrumb = getBlogBreadcrumb(post);
  const breadcrumbCategoryUrl = `${SITE_URL}${breadcrumb.href}`;
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumbId = `${pageUrl}#breadcrumb`;
  const webPageId = `${pageUrl}#webpage`;
  const articleId = `${pageUrl}#article`;
  const isNews = post.type === "news";
  const authorEntity = resolveAuthorEntity(post.authorName);
  const authorUrl = `${SITE_URL}${getBlogAuthorUrl(authorEntity.name)}`;
  const authorId = `${authorUrl}#author`;
  const newsPublishedAt = isNews ? post.publishedAt : undefined;
  const newsHasVisibleEditorialUpdate = isNews
    ? hasMeaningfulEditorialUpdate(post.publishedAt, post.editorialUpdatedAt)
    : false;
  const newsDateModified = isNews
    ? newsHasVisibleEditorialUpdate
      ? post.editorialUpdatedAt
      : newsPublishedAt ?? post.updatedAt
    : undefined;

  const articleNode: Record<string, unknown> = {
    "@type": isNews ? "NewsArticle" : "BlogPosting",
    "@id": articleId,
    headline: post.title,
    description: post.description,
    ...(post.status === "published"
      ? { datePublished: isNews ? post.publishedAt : post.publishedAt ?? post.updatedAt }
      : {}),
    dateModified: isNews ? newsDateModified : post.updatedAt,
    inLanguage: post.locale,
    mainEntityOfPage: {
      "@id": webPageId,
    },
    isAccessibleForFree: true,
    creativeWorkStatus: post.status === "published" ? "Published" : "Draft",
    ...(getPostKicker(post) ? { articleSection: getPostKicker(post) } : {}),
    ...(post.tags && post.tags.length > 0 ? { keywords: post.tags.join(", ") } : {}),
    ...(isNews && post.factDate ? { dateline: `${post.factDate} — Redação Applin Carreiras` } : {}),
    speakable: {
      "@type": "SpeakableSpecification",
      cssSelector: ["h1", ".hero-answer"],
    },
    image: buildArticleImagesField({
      coverImage: buildArticleImageObject(post),
      coverImages: buildArticleCoverImageObjects(post, buildArticleImageObject(post)),
      postTitle: post.title,
      blocks,
      siteUrl: SITE_URL,
    }),
    author: {
      "@type": authorEntity.type || "Organization",
      "@id": authorId,
      name: authorEntity.name,
      url: authorUrl,
      ...(authorEntity.type === "Person" && authorEntity.jobTitle ? { jobTitle: authorEntity.jobTitle } : {}),
      image: toAbsoluteUrl(authorEntity.image),
      sameAs: authorEntity.sameAs,
    },
    ...(post.persona ? {
      audience: {
        "@type": "Audience",
        audienceType: post.persona,
      },
    } : {}),
    publisher: {
      "@id": `${SITE_URL}/#organization`,
    },
    about: buildArticleAboutEntities(post),
  };

  if (post.sources && post.sources.length > 0) {
    articleNode.citation = post.sources.map((source) => ({
      "@type": "CreativeWork",
      name: source.title,
      url: source.url,
      ...(source.publisher ? { publisher: source.publisher } : {}),
    }));
  }

  if (isCommentsFeatureEnabled() && comments && comments.length > 0) {
    const approvedComments = comments.filter((c) => !c.status || c.status === "approved");
    if (approvedComments.length > 0) {
      articleNode.commentCount = approvedComments.length;
      articleNode.interactionStatistic = {
        "@type": "InteractionCounter",
        interactionType: "https://schema.org/CommentAction",
        userInteractionCount: approvedComments.length,
      };
      articleNode.comment = approvedComments.map((comment) => ({
        "@type": "Comment",
        "@id": `${pageUrl}#comment-${comment.id}`,
        text: cleanTextForSchema(comment.text),
        dateCreated: comment.dateCreated || comment.createdAt || post.updatedAt,
        ...(typeof comment.upvoteCount === "number" && comment.upvoteCount > 0
          ? { upvoteCount: comment.upvoteCount }
          : {}),
        author: comment.isEditorial
          ? {
              "@type": "Organization",
              name: "Equipe Editorial Applin Carreiras",
              url: SITE_URL,
            }
          : {
              "@type": "Person",
              name: comment.authorName,
            },
      }));
    }
  }

  const graph: Array<Record<string, unknown>> = [
    buildApplinOrganization(),
    buildApplinWebSite(),
    {
      "@type": "WebPage",
      "@id": webPageId,
      name: post.title,
      url: pageUrl,
      inLanguage: post.locale,
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      breadcrumb: {
        "@id": breadcrumbId,
      },
      mainEntity: {
        "@id": articleId,
      },
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      // Trilha unificada (artigo e notícia): Início → categoria → título.
      // Mesma sequência de labels+links renderizada pelo BlogBreadcrumb visual,
      // garantindo paridade item a item entre JSON-LD e UI.
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: labels.home,
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: breadcrumb.label,
          item: breadcrumbCategoryUrl,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: post.title,
          item: pageUrl,
        },
      ],
    },
    articleNode,
  ];

  if (post.faq && post.faq.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": `${pageUrl}#faq`,
      isPartOf: {
        "@id": webPageId,
      },
      inLanguage: post.locale,
      mainEntity: post.faq.map((item) => ({
        "@type": "Question",
        name: cleanTextForSchema(item.question),
        acceptedAnswer: {
          "@type": "Answer",
          text: cleanTextForSchema(item.answer),
        },
      })),
    });
  }

  const howToNode = buildHowToNode(post, pageUrl, webPageId, blocks);
  if (howToNode) {
    graph.push(howToNode);
  }

  const podcastData = livePodcast ?? getApplinLePodcast(post.slug);
  if (podcastData?.audioUrl) {
    const audioId = `${pageUrl}#audio`;
    articleNode.audio = { "@id": audioId };
    graph.push({
      "@type": "AudioObject",
      "@id": audioId,
      name: podcastData.title,
      description: podcastData.description,
      uploadDate: podcastData.publishedAt,
      duration: podcastData.durationIso,
      contentUrl: podcastData.audioUrl,
      encodingFormat: "audio/mp4",
      inLanguage: post.locale,
      isPartOf: { "@id": webPageId },
      author: {
        "@type": "Person",
        name: podcastData.audioPersona,
      },
      publisher: { "@id": `${SITE_URL}/#organization` },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

/**
 * Constrói o grafo Schema.org canônico para o Hub de Ferramentas Gratuitas (/ferramentas).
 * Declara CollectionPage vinculada à Organização e ao WebSite, com nós ontológicos do Wikidata.
 */
/**
 * Constrói o grafo Schema.org canônico para a Central de Indicadores (/indicadores).
 * Declara CollectionPage + Dataset + BreadcrumbList com fontes oficiais públicas do Brasil.
 */
export function buildIndicatorsHubSchema(indicators: readonly { id: string; label: string; value: string; sourceName: string; sourceUrl: string }[]) {
  const hubUrl = `${SITE_URL}/indicadores`;
  const collectionId = `${hubUrl}#collection`;
  const datasetId = `${hubUrl}#dataset`;
  const breadcrumbId = `${hubUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "CollectionPage",
        "@id": collectionId,
        name: "Indicadores do Trabalho e Economia do Brasil — Applin Carreiras",
        url: hubUrl,
        description:
          "Painel atualizado de indicadores econômicos e trabalhistas do Brasil: taxa de desemprego (PNAD/IBGE), salário mínimo, saldo de vagas CLT (Novo Caged), IPCA e taxa Selic com links para as fontes oficiais.",
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntity: { "@id": datasetId },
        about: [
          { "@type": "Thing", name: "Mercado de trabalho", sameAs: "https://www.wikidata.org/wiki/Q285757" },
          { "@type": "Thing", name: "Salário mínimo", sameAs: "https://www.wikidata.org/wiki/Q186222" },
          { "@type": "Thing", name: "Inflação", sameAs: "https://www.wikidata.org/wiki/Q35865" },
        ],
        breadcrumb: { "@id": breadcrumbId },
      },
      {
        "@type": "Dataset",
        "@id": datasetId,
        name: "Indicadores do Trabalhador e Economia Brasileira (Applin Carreiras)",
        description:
          "Série consolidada com dados públicos do Banco Central do Brasil (SGS), IBGE (PNAD Contínua e IPCA) e Ministério do Trabalho e Emprego (Novo Caged).",
        url: hubUrl,
        inLanguage: "pt-BR",
        license: "https://creativecommons.org/licenses/by/4.0/",
        creator: { "@id": `${SITE_URL}/#organization` },
        isBasedOn: indicators.map((item) => ({
          "@type": "CreativeWork",
          name: item.sourceName,
          url: item.sourceUrl,
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "Indicadores do Trabalho", item: hubUrl },
        ],
      },
    ],
  };
}

export function buildToolsHubSchema() {
  const hubUrl = `${SITE_URL}/ferramentas`;
  const collectionId = `${hubUrl}#collection`;
  const breadcrumbId = `${hubUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "CollectionPage",
        "@id": collectionId,
        name: "Ferramentas Gratuitas de Carreira, Currículo e Direitos Trabalhistas — Applin",
        url: hubUrl,
        description:
          "Suíte de ferramentas gratuitas, sem necessidade de cadastro, para simulação de rescisão CLT, elaboração de currículos e comunicação profissional.",
        inLanguage: "pt-BR",
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        about: [
          {
            "@type": "Thing",
            name: "Currículo",
            sameAs: "https://www.wikidata.org/wiki/Q186649",
          },
          {
            "@type": "Thing",
            name: "Consolidação das Leis do Trabalho",
            sameAs: "https://www.wikidata.org/wiki/Q5163172",
          },
          {
            "@type": "Thing",
            name: "Emprego",
            sameAs: "https://www.wikidata.org/wiki/Q656365",
          },
        ],
        breadcrumb: {
          "@id": breadcrumbId,
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Ferramentas Gratuitas",
            item: hubUrl,
          },
        ],
      },
    ],
  };
}

/**
 * Constrói o grafo Schema.org canônico para o Hub de Podcasts (/podcasts).
 * Declara CollectionPage + PodcastSeries + PodcastEpisode vinculados à Organização e ao WebSite.
 */
export function buildPodcastsHubSchema(
  episodes: readonly ApplinLePodcastEpisode[],
  pageUrl = `${SITE_URL}/podcasts`,
  firstEpisodeNumber = episodes.length,
) {
  const hubUrl = `${SITE_URL}/podcasts`;
  const collectionId = `${pageUrl}#collection`;
  const seriesId = `${hubUrl}#series`;
  const breadcrumbId = `${hubUrl}#breadcrumb`;

  return {
    "@context": "https://schema.org",
    "@graph": [
      buildApplinOrganization(),
      buildApplinWebSite(),
      {
        "@type": "CollectionPage",
        "@id": collectionId,
        name: "Podcast Applin Lê — Guias Narrados de Currículo e Emprego",
        url: pageUrl,
        description:
          "Ouça todos os episódios do podcast Applin Lê narrados por Dora Ramos: orientações práticas de currículo, trabalho autônomo, carreira 45+ e entrevistas.",
        inLanguage: "pt-BR",
        isPartOf: {
          "@id": `${SITE_URL}/#website`,
        },
        mainEntity: {
          "@id": seriesId,
        },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        about: [
          {
            "@type": "Thing",
            name: "Podcast",
            sameAs: "https://www.wikidata.org/wiki/Q24634210",
          },
          {
            "@type": "Thing",
            name: "Currículo",
            sameAs: "https://www.wikidata.org/wiki/Q186649",
          },
          {
            "@type": "Thing",
            name: "Emprego",
            sameAs: "https://www.wikidata.org/wiki/Q656365",
          },
        ],
        breadcrumb: {
          "@id": breadcrumbId,
        },
      },
      {
        "@type": "PodcastSeries",
        "@id": seriesId,
        name: "Applin Lê: Carreiras, Currículo e Emprego",
        description:
          "Ensaios práticos em áudio sobre currículo, triagem automática (ATS), mercado de trabalho e recolocação profissional no Brasil.",
        url: hubUrl,
        webFeed: "https://cdn.applin.com.br/podcast/feed.xml",
        image: "https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png",
        inLanguage: "pt-BR",
        author: {
          "@type": "Person",
          name: "Dora Ramos",
        },
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        sameAs: [
          "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
          "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
          "https://www.youtube.com/@ApplinCarreiras",
        ],
        episode: episodes.map((ep, index) => ({
          "@type": "PodcastEpisode",
          "@id": `${SITE_URL}/blog/${ep.slug}#podcast`,
          episodeNumber: firstEpisodeNumber - index,
          name: ep.title,
          description: ep.description,
          datePublished: ep.publishedAt,
          timeRequired: ep.durationIso,
          url: `${SITE_URL}/blog/${ep.slug}#podcast`,
          associatedMedia: {
            "@type": "MediaObject",
            contentUrl: ep.audioUrl ?? ep.spotifyUrl,
            encodingFormat: "audio/mp4",
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": breadcrumbId,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Podcasts",
            item: hubUrl,
          },
        ],
      },
    ],
  };
}

/**
 * Constrói o grafo Schema.org canônico para a página individual de uma ferramenta (/ferramentas/[slug]).
 * Utiliza WebApplication sem nós de preços comerciais, declarando isAccessibleForFree: true.
 */
const TOOL_WIKIDATA_ABOUT: Record<string, Array<{ "@type": "Thing"; name: string; sameAs: string }>> = {
  "calculadora-rescisao-clt": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Direito do trabalho", sameAs: "https://www.wikidata.org/wiki/Q29485" },
  ],
  "calculadora-salario-liquido-clt": [
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
    { "@type": "Thing", name: "Direito do trabalho", sameAs: "https://www.wikidata.org/wiki/Q29485" },
  ],
  "gerador-mensagem-whatsapp": [
    { "@type": "Thing", name: "WhatsApp", sameAs: "https://www.wikidata.org/wiki/Q28913988" },
    { "@type": "Thing", name: "Emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
  "gerador-objetivo-curriculo": [
    { "@type": "Thing", name: "Curriculum vitae", sameAs: "https://www.wikidata.org/wiki/Q186649" },
    { "@type": "Thing", name: "Applicant Tracking System", sameAs: "https://www.wikidata.org/wiki/Q738983" },
  ],
  "gerador-curriculo-ats": [
    { "@type": "Thing", name: "Curriculum vitae", sameAs: "https://www.wikidata.org/wiki/Q186649" },
    { "@type": "Thing", name: "Applicant Tracking System", sameAs: "https://www.wikidata.org/wiki/Q738983" },
  ],
  "calculadora-seguro-desemprego": [
    { "@type": "Thing", name: "Seguro-desemprego", sameAs: "https://www.wikidata.org/wiki/Q190024" },
    { "@type": "Thing", name: "Consolidação das Leis do Trabalho", sameAs: "https://www.wikidata.org/wiki/Q4886861" },
  ],
  "consulta-cbo": [
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
    { "@type": "Thing", name: "Carreira profissional", sameAs: "https://www.wikidata.org/wiki/Q28640" },
    { "@type": "Thing", name: "Mercado de trabalho e emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
  "comparador-profissoes": [
    { "@type": "Thing", name: "Ministério do Trabalho e Emprego", sameAs: "https://www.wikidata.org/wiki/Q10330366" },
    { "@type": "Thing", name: "Carreira profissional", sameAs: "https://www.wikidata.org/wiki/Q28640" },
    { "@type": "Thing", name: "Mercado de trabalho e emprego", sameAs: "https://www.wikidata.org/wiki/Q650462" },
  ],
};

export function buildToolSchema(tool: EditorialTool) {
  const toolUrl = `${SITE_URL}/ferramentas/${tool.slug}`;
  const webPageId = `${toolUrl}#webpage`;
  const appId = `${toolUrl}#app`;
  const breadcrumbId = `${toolUrl}#breadcrumb`;
  const faqId = `${toolUrl}#faq`;
  const aboutEntities = TOOL_WIKIDATA_ABOUT[tool.slug] ?? [];
  const faqItems = getToolFaqItems(tool.slug);

  const graph: Record<string, unknown>[] = [
    buildApplinOrganization(),
    buildApplinWebSite(),
    {
      "@type": "WebPage",
      "@id": webPageId,
      name: tool.seoTitle,
      url: toolUrl,
      description: tool.shortDescription,
      inLanguage: "pt-BR",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      breadcrumb: {
        "@id": breadcrumbId,
      },
      mainEntity: {
        "@id": appId,
      },
      ...(aboutEntities.length > 0 ? { about: aboutEntities } : {}),
    },
    {
      "@type": "BreadcrumbList",
      "@id": breadcrumbId,
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Início",
          item: SITE_URL,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "Ferramentas Gratuitas",
          item: `${SITE_URL}/ferramentas`,
        },
        {
          "@type": "ListItem",
          position: 3,
          name: tool.name,
          item: toolUrl,
        },
      ],
    },
    {
      "@type": "WebApplication",
      "@id": appId,
      name: tool.name,
      description: tool.fullDescription,
      url: toolUrl,
      applicationCategory: "BusinessApplication",
      operatingSystem: "All",
      browserRequirements: "Requires JavaScript. Requires HTML5.",
      isAccessibleForFree: true,
      publisher: {
        "@id": `${SITE_URL}/#organization`,
      },
      ...(aboutEntities.length > 0 ? { about: aboutEntities } : {}),
    },
  ];

  if (faqItems.length > 0) {
    graph.push({
      "@type": "FAQPage",
      "@id": faqId,
      mainEntity: faqItems.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.answer,
        },
      })),
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export default function StructuredData({ data }: StructuredDataProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
