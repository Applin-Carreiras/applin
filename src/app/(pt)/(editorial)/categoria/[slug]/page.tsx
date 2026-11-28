import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ClusterHubClient from "@/components/editorial/ClusterHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  getAllEditorialClusterSlugs,
  getEditorialClusterBySlug,
} from "@/lib/editorial/editorialClusters";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  BLOG_SITE_URL,
  RSS_FEED_ALTERNATE_TYPES,
  buildIndexableRobots,
  getBlogPostUrl,
} from "@/lib/seo/blog";

export const revalidate = 3600;

interface ClusterPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllEditorialClusterSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: ClusterPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cluster = getEditorialClusterBySlug(slug);
  if (!cluster) {
    return {};
  }

  const canonicalUrl = `${BLOG_SITE_URL}/categoria/${cluster.slug}`;
  const pageTitle = `${cluster.title} | Applin Carreiras`;

  return {
    title: pageTitle,
    description: cluster.description,
    alternates: {
      canonical: canonicalUrl,
      types: RSS_FEED_ALTERNATE_TYPES,
    },
    robots: buildIndexableRobots(true),
    openGraph: {
      title: pageTitle,
      description: cluster.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin Carreiras",
      locale: "pt_BR",
      images: [
        {
          url: `${BLOG_SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: pageTitle,
      description: cluster.description,
      images: [`${BLOG_SITE_URL}/opengraph-image`],
    },
  };
}

function parseTimestamp(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

export default async function EditorialClusterPage({ params }: ClusterPageProps) {
  const { slug } = await params;
  const cluster = getEditorialClusterBySlug(slug);
  if (!cluster) {
    notFound();
  }

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn(`[EditorialClusterPage:${slug}] Fallback para registro local:`, err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const publishedAll = livePosts
    .filter((article) => article.status === "published" && article.locale === "pt-BR")
    .toSorted((a, b) => parseTimestamp(b) - parseTimestamp(a));

  const clusterArticles = publishedAll.filter((article) => cluster.match(article));
  const guideArticles = publishedAll.filter((article) => article.type !== "news");

  const canonicalUrl = `${BLOG_SITE_URL}/categoria/${cluster.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: `${cluster.title} | Applin Carreiras`,
        description: cluster.description,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: BLOG_SITE_URL,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: cluster.label,
            item: canonicalUrl,
          },
        ],
      },
      ...(clusterArticles.length > 0
        ? [
            {
              "@type": "ItemList",
              "@id": `${canonicalUrl}#itemlist`,
              numberOfItems: clusterArticles.length,
              itemListElement: clusterArticles.slice(0, 20).map((article, index) => ({
                "@type": "ListItem",
                position: index + 1,
                url: `${BLOG_SITE_URL}${getBlogPostUrl(article)}`,
                name: article.title,
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      <StickySectionHero title={cluster.title}>
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            {cluster.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {cluster.description}
          </p>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <ClusterHubClient
          articles={clusterArticles}
          searchPlaceholder={cluster.searchPlaceholder}
          clusterLabel={cluster.label}
        />

        <AdSenseDisplay className="!my-6" />

        <ToolsGuidesFeed articles={guideArticles} />
      </div>

      <StructuredData data={structuredData} />
    </main>
  );
}
