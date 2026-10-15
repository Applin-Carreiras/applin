import type { Metadata } from "next";
import Link from "next/link";
import ArticleCard from "@/components/editorial/ArticleCard";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { BLOG_SITE_URL, getBlogPostUrl, type BlogPost } from "@/lib/seo/blog";
import {
  paginateItems,
  POSTS_PER_PAGE_RECENTES,
  buildPaginatedMetadata,
} from "@/lib/editorial/pagination";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const posts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news"
  );
  const { totalPages } = paginateItems(posts, 1, POSTS_PER_PAGE_RECENTES);

  return buildPaginatedMetadata({
    title: "Publicações recentes",
    description:
      "Arquivo completo e cronológico de publicações, tutoriais de currículo ATS e análises do Blog Applin.",
    canonicalPath: "/blog/recentes",
    page: 1,
    totalPages,
  });
}

function parseArticlePublishedDate(article: BlogRegistryPost): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
}

export default async function RecentesPage() {
  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[RecentesPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const sortedArticles = livePosts
    .filter(
      (article) =>
        article.status === "published" &&
        article.locale === "pt-BR" &&
        article.type !== "news"
    )
    .toSorted(
      (first, second) =>
        parseArticlePublishedDate(second) - parseArticlePublishedDate(first)
    );

  const paginated = paginateItems(
    sortedArticles,
    1,
    POSTS_PER_PAGE_RECENTES
  );

  const pageUrl = `${BLOG_SITE_URL}/blog/recentes`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: "Publicações recentes | Blog Applin",
        description:
          "Arquivo cronológico de publicações e artigos do Blog Applin.",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: paginated.items.length,
          itemListElement: paginated.items.map((post, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${BLOG_SITE_URL}${getBlogPostUrl(post as unknown as BlogPost)}`,
            name: post.title,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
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
            name: "Blog",
            item: `${BLOG_SITE_URL}/blog`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: "Recentes",
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <nav
          className="mb-6 text-sm text-muted-foreground"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="hover:text-foreground">
            Início
          </Link>
          <span className="mx-2">/</span>
          <Link href="/blog" className="hover:text-foreground">
            Blog
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-foreground">
            Recentes
          </span>
        </nav>

        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Arquivo do Blog
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Publicações recentes
          </h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground sm:text-lg">
            Acompanhe em ordem cronológica todos os guias práticos, análises de
            mercado e tutorias de empregabilidade produzidos pelo Applin.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.items.map((article) => (
            <ArticleCard key={article.articleId} article={article} headingLevel="h2" />
          ))}
        </div>

        <BlogPaginationNav
          currentPage={1}
          totalPages={paginated.totalPages}
          basePath="/blog/recentes"
        />
      </main>
    </>
  );
}
