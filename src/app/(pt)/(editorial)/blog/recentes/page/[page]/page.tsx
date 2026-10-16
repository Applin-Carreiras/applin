import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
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

function parseArticlePublishedDate(article: BlogRegistryPost): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
}

function getSortedPublishedArticles(
  articles: readonly BlogRegistryPost[]
): BlogRegistryPost[] {
  return articles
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
}

export async function generateStaticParams(): Promise<Array<{ page: string }>> {
  const posts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  const sorted = getSortedPublishedArticles(posts);
  const { totalPages } = paginateItems(sorted, 1, POSTS_PER_PAGE_RECENTES);

  const params: Array<{ page: string }> = [];
  for (let i = 2; i <= totalPages; i++) {
    params.push({ page: String(i) });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = parseInt(page, 10);
  if (isNaN(pageNum) || pageNum < 1) {
    return {};
  }

  let posts: readonly BlogRegistryPost[];
  try {
    posts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch {
    posts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const sorted = getSortedPublishedArticles(posts);
  const { totalPages } = paginateItems(sorted, 1, POSTS_PER_PAGE_RECENTES);

  if (pageNum > totalPages) {
    return {
      robots: { index: false, follow: true },
    };
  }

  return buildPaginatedMetadata({
    title: "Publicações recentes",
    description: `Confira a página ${pageNum} de ${totalPages} do arquivo completo de artigos, tutoriais de currículo ATS e carreira do Blog Applin.`,
    canonicalPath: `/blog/recentes/page/${pageNum}`,
    page: pageNum,
    totalPages,
  });
}

export default async function RecentesPaginatedPage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  const pageNum = parseInt(page, 10);

  if (isNaN(pageNum) || pageNum < 1) {
    notFound();
  }

  // Página 1 canônica é /blog/recentes
  if (pageNum === 1) {
    redirect("/blog/recentes");
  }

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[RecentesPaginatedPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const sortedArticles = getSortedPublishedArticles(livePosts);
  const paginated = paginateItems(
    sortedArticles,
    pageNum,
    POSTS_PER_PAGE_RECENTES
  );

  if (pageNum > paginated.totalPages) {
    notFound();
  }

  const pageUrl = `${BLOG_SITE_URL}/blog/recentes/page/${pageNum}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: `Publicações recentes — Página ${pageNum} | Blog Applin`,
        description: `Página ${pageNum} do arquivo de publicações e artigos do Blog Applin.`,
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
            item: `${BLOG_SITE_URL}/blog/recentes`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: `Página ${pageNum}`,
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
          <Link href="/blog/recentes" className="hover:text-foreground">
            Recentes
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-foreground">
            Página {pageNum}
          </span>
        </nav>

        <header className="mb-10">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Arquivo do Blog
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            Publicações recentes — Página {pageNum}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground sm:text-lg">
            Guias práticos, tutoriais e análises de empregabilidade (página{" "}
            {pageNum} de {paginated.totalPages}).
          </p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Explore os artigos e materiais educativos do Blog Applin com foco em aprovação em sistemas ATS (Applicant Tracking Systems), formatação de currículo profissional, dicas para processos seletivos e transição de carreira no mercado brasileiro.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.items.map((article) => (
            <ArticleCard key={article.articleId} article={article} headingLevel="h2" />
          ))}
        </div>

        <BlogPaginationNav
          currentPage={pageNum}
          totalPages={paginated.totalPages}
          basePath="/blog/recentes"
        />
      </main>
    </>
  );
}
