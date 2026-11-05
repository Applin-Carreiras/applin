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

export async function generateStaticParams(): Promise<Array<{ page: string }>> {
  const posts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news"
  );
  const { totalPages } = paginateItems(posts, 1, POSTS_PER_PAGE_RECENTES);

  const params: Array<{ page: string }> = [];
  for (let p = 2; p <= totalPages; p++) {
    params.push({ page: String(p) });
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

  const posts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).filter(
    (p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news"
  );
  const { totalPages } = paginateItems(posts, 1, POSTS_PER_PAGE_RECENTES);

  if (pageNum > totalPages) {
    return {};
  }

  return buildPaginatedMetadata({
    title: "Publicações recentes",
    description:
      "Arquivo cronológico de publicações e artigos do Blog Applin sobre currículo e carreira.",
    canonicalPath: "/blog/recentes",
    page: pageNum,
    totalPages,
  });
}

function parseArticlePublishedDate(article: BlogRegistryPost): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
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
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <nav
          className="mb-8 flex flex-wrap items-center gap-2 text-sm text-zinc-600"
          aria-label="Breadcrumb"
        >
          <Link href="/" className="font-medium hover:text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 rounded-sm">
            Início
          </Link>
          <span aria-hidden="true" className="text-zinc-400">/</span>
          <Link href="/blog" className="font-medium hover:text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 rounded-sm">
            Blog
          </Link>
          <span aria-hidden="true" className="text-zinc-400">/</span>
          <Link href="/blog/recentes" className="font-medium hover:text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 rounded-sm">
            Recentes
          </Link>
          <span aria-hidden="true" className="text-zinc-400">/</span>
          <span aria-current="page" className="font-bold text-zinc-950">
            Página {pageNum}
          </span>
        </nav>

        <header className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">
            Arquivo do Blog
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
            Publicações recentes — Página {pageNum}
          </h1>
          <p className="mt-3 max-w-3xl text-base text-zinc-800 sm:text-lg leading-relaxed">
            Guias práticos, tutoriais e análises de empregabilidade (página{" "}
            {pageNum} de {paginated.totalPages}).
          </p>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-zinc-700">
            Explore os artigos e materiais educativos do Blog Applin com foco em aprovação em sistemas ATS (Applicant Tracking Systems), formatação de currículo profissional, dicas para processos seletivos e transição de carreira no mercado brasileiro.
          </p>
        </header>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.items.map((article) => (
            <ArticleCard key={article.articleId} article={article} headingLevel="h2" />
          ))}
        </div>

        <div className="mt-8">
          <BlogPaginationNav
            currentPage={pageNum}
            totalPages={paginated.totalPages}
            basePath="/blog/recentes"
            ariaLabel="Navegação entre páginas de artigos recentes"
          />
        </div>
      </div>
    </>
  );
}
