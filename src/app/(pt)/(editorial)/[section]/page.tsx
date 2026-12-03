import type { Metadata } from "next";
import { notFound } from "next/navigation";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ClusterHubClient from "@/components/editorial/ClusterHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import WebStoriesStripSection from "@/components/editorial/WebStoriesStripSection";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  fetchPublishedWebStories,
  filterWebStoriesForSection,
} from "@/lib/editorial/webStoriesService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  EDITORIAL_SECTIONS,
  EDITORIAL_SECTION_BY_SLUG,
  getEditorialSectionForPost,
  type EditorialSection,
} from "@/lib/editorial/taxonomy";
import {
  BLOG_SITE_URL,
  RSS_FEED_ALTERNATE_TYPES,
  buildIndexableRobots,
  getBlogPostUrl,
} from "@/lib/seo/blog";

export const revalidate = 3600;

interface EditorialSectionPageProps {
  params: Promise<{ section: string }>;
}

export function generateStaticParams() {
  return EDITORIAL_SECTIONS.map(({ slug }) => ({ section: slug }));
}

function getSection(slug: string) {
  return EDITORIAL_SECTION_BY_SLUG[slug as EditorialSection];
}

export async function generateMetadata({ params }: EditorialSectionPageProps): Promise<Metadata> {
  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) return {};

  const canonicalUrl = `${BLOG_SITE_URL}/${section.slug}`;
  const title = `${section.label} | Applin Carreiras`;
  return {
    title,
    description: section.description,
    alternates: { canonical: canonicalUrl, types: RSS_FEED_ALTERNATE_TYPES },
    robots: buildIndexableRobots(true),
    openGraph: {
      title,
      description: section.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin Carreiras",
      locale: "pt_BR",
      images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
  };
}

function parseTimestamp(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

export default async function EditorialSectionPage({ params }: EditorialSectionPageProps) {
  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) notFound();

  let livePosts: readonly BlogRegistryPost[];
  const [postsResult, allStories] = await Promise.all([
    fetchLiveEditorialPosts().catch((err) => {
      console.warn(`[EditorialSectionPage:${slug}] Fallback para registro local:`, err);
      return blogPostsFromRegistry as readonly BlogRegistryPost[];
    }),
    fetchPublishedWebStories(48),
  ]);
  livePosts = postsResult as readonly BlogRegistryPost[];

  const publishedAll = livePosts
    .filter((article) => article.status === "published" && article.locale === "pt-BR")
    .toSorted((a, b) => parseTimestamp(b) - parseTimestamp(a));
  const sectionArticles = publishedAll.filter(
    (article) => getEditorialSectionForPost(article) === section.slug,
  );
  const sectionStories = filterWebStoriesForSection(allStories, sectionArticles, section.slug, 4);
  const guideArticles = publishedAll.filter((article) => article.type !== "news");
  const canonicalUrl = `${BLOG_SITE_URL}/${section.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: `${section.label} | Applin Carreiras`,
        description: section.description,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${BLOG_SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: section.label, item: canonicalUrl },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${canonicalUrl}#itemlist`,
        numberOfItems: sectionArticles.length,
        itemListElement: sectionArticles.slice(0, 20).map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${BLOG_SITE_URL}${getBlogPostUrl(article)}`,
          name: article.title,
        })),
      },
    ],
  };

  return (
    <main className="min-h-screen bg-slate-50/50 pb-16 md:pb-24">
      <StickySectionHero title={section.label}>
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 h-80 w-80 rounded-full bg-blue-500/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            {section.label}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {section.description}
          </p>
        </div>
      </StickySectionHero>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8">
        <ClusterHubClient
          articles={sectionArticles}
          searchPlaceholder={`Buscar em ${section.label.toLowerCase()}...`}
          clusterLabel={section.label}
        />
        <WebStoriesStripSection
          stories={sectionStories}
          heading={`Web Stories em ${section.label}`}
          description={`Resumos visuais rápidos sobre ${section.label.toLowerCase()} para ler no celular.`}
          maxItems={4}
        />
        <AdSenseDisplay className="!my-6" />
        <ToolsGuidesFeed articles={guideArticles} />
      </div>
      <StructuredData data={structuredData} />
    </main>
  );
}
