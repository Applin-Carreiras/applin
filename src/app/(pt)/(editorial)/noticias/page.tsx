import type { Metadata } from "next";
import Link from "next/link";
import ArticleCard from "@/components/editorial/ArticleCard";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  BLOG_SITE_URL,
  RSS_FEED_ALTERNATE_TYPES,
  buildIndexableRobots,
  getBlogPostUrl,
} from "@/lib/seo/blog";

export const revalidate = 300;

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
          itemListElement: newsArticles.map((post, index) => ({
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
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <StructuredData data={structuredData} />

      <nav className="mb-6 text-sm font-medium text-zinc-700 dark:text-zinc-300" aria-label="Breadcrumb">
        <Link href="/" className="hover:underline">
          Início
        </Link>
        <span className="mx-2 text-zinc-400" aria-hidden="true">/</span>
        <span aria-current="page" className="font-bold text-zinc-950 dark:text-zinc-50">
          Notícias
        </span>
      </nav>

      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <span className="inline-block text-xs font-bold uppercase tracking-widest text-[#BA2221]">
          Utilidade Prática &amp; Atualidades
        </span>
        <h1 className="mt-2 font-heading text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl">
          Notícias sobre Trabalho, Direitos e Emprego
        </h1>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
          Mudanças reais no salário mínimo, CLT, INSS, seguro-desemprego, PIS/PASEP, MEI e exigências de contratação explicadas de forma direta.
        </p>
      </header>

      {newsArticles.length > 0 ? (
        <section className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" aria-label="Notícias recentes">
          {newsArticles.map((article) => (
            <ArticleCard key={article.slug} article={article} headingLevel="h2" />
          ))}
        </section>
      ) : (
        <section className="mt-10 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-8 text-center">
          <h2 className="font-heading text-2xl font-bold text-zinc-950 dark:text-zinc-50">
            Novas atualizações em preparação
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
            Nossa redação está preparando os próximos boletins práticos sobre regras trabalhistas e benefícios. Enquanto isso, explore nossos guias completos de currículo e ferramentas gratuitas.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/ferramentas"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#0A2540]/90"
            >
              Ver ferramentas gratuitas
            </Link>
            <Link
              href="/#feed-artigos"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-2.5 text-sm font-bold text-zinc-900 dark:text-zinc-100 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
            >
              Explorar guias evergreen
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
