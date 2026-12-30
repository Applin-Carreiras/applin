import type { Metadata } from "next";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import NoticiasHubClient from "@/components/editorial/NoticiasHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { toEditorialCardDto } from "@/lib/editorial/cardDto";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  BLOG_SITE_URL,
  RSS_FEED_ALTERNATE_TYPES,
  buildIndexableRobots,
  getBlogPostUrl,
} from "@/lib/seo/blog";

export const revalidate = 3600;

const NEWS_HUB_URL = `${BLOG_SITE_URL}/noticias`;

export const metadata: Metadata = {
  title: "Notícias Trabalhistas e Atualidades do Emprego | Applin",
  description:
    "Atualizações práticas sobre salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP, MEI e regras do mercado de trabalho brasileiro.",
  alternates: {
    canonical: NEWS_HUB_URL,
    types: RSS_FEED_ALTERNATE_TYPES,
  },
  robots: buildIndexableRobots(true),
  openGraph: {
    title: "Notícias Trabalhistas e Atualidades do Emprego | Applin",
    description:
      "Atualizações práticas sobre salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP, MEI e regras do mercado de trabalho brasileiro.",
    url: NEWS_HUB_URL,
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
    images: [
      {
        url: `${BLOG_SITE_URL}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: "Applin — Notícias Trabalhistas e Atualidades do Emprego",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Notícias Trabalhistas e Atualidades do Emprego | Applin",
    description:
      "Atualizações práticas sobre salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP, MEI e regras do mercado de trabalho brasileiro.",
    images: [`${BLOG_SITE_URL}/opengraph-image`],
  },
};

function parseNewsTimestamp(article: BlogRegistryPost): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
}

export default async function NoticiasHubPage() {
  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[NoticiasHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const newsArticles = livePosts
    .filter(
      (article) =>
        article.status === "published" &&
        article.locale === "pt-BR" &&
        article.type === "news",
    )
    .toSorted((a, b) => parseNewsTimestamp(b) - parseNewsTimestamp(a));

  const guideArticles = livePosts.filter(
    (article) =>
      article.status === "published" &&
      article.locale === "pt-BR" &&
      article.type !== "news",
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${NEWS_HUB_URL}#collection`,
        url: NEWS_HUB_URL,
        name: "Notícias Trabalhistas e Atualidades do Emprego | Applin",
        description:
          "Atualizações práticas sobre legislação trabalhista, benefícios, salário mínimo, INSS e oportunidades no mercado de trabalho brasileiro.",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: newsArticles.length,
          itemListElement: newsArticles.slice(0, 20).map((post, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${BLOG_SITE_URL}${getBlogPostUrl(post)}`,
            name: post.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${NEWS_HUB_URL}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: `${BLOG_SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Notícias",
            item: NEWS_HUB_URL,
          },
        ],
      },
    ],
  };

  return (
    <div>
      {/* ─── Cabeçalho Editorial (Padrão /ferramentas e /podcasts) ─── */}
      <StickySectionHero title="Notícias">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Notícias
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Atualizações práticas sobre salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP, MEI e regras do mercado de trabalho brasileiro explicadas de forma direta pelo <strong>Applin Carreiras</strong>.
          </p>
        </div>
      </StickySectionHero>

      {/* ─── Corpo: Busca + Grade 4 Colunas + Feed de Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <NoticiasHubClient articles={newsArticles.slice(0, 48).map(toEditorialCardDto)} />

        <ToolsGuidesFeed articles={guideArticles.slice(0, 12).map(toEditorialCardDto)} />
      </div>

      <StructuredData data={structuredData} />
    </div>
  );
}
