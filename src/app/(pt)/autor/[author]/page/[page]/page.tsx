import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  BLOG_SITE_URL,
  buildIndexableRobots,
  getBlogAuthorSlug,
  getBlogAuthors,
  getBlogPostsByAuthor,
  getPublishedBlogPosts,
  type BlogPost,
} from "@/lib/seo/blog";
import { resolveAuthorEntity, EDITORIAL_AUTHORS, getAuthorAbsoluteImageUrl } from "@/lib/editorial/authors";
import { paginateItems, POSTS_PER_PAGE_AUTHOR } from "@/lib/editorial/pagination";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<
  Array<{ author: string; page: string }>
> {
  const dynamicAuthors = getBlogAuthors().map((author) =>
    getBlogAuthorSlug(author)
  );
  const registeredAuthors = EDITORIAL_AUTHORS.map((author) => author.slug);
  const uniqueSlugs = [
    ...new Set([...dynamicAuthors, ...registeredAuthors]),
  ].filter((slug) => slug !== "genildo-burgos");

  const params: Array<{ author: string; page: string }> = [];

  for (const authorSlug of uniqueSlugs) {
    const isEditorialTeam = authorSlug === "equipe-editorial-applin" || authorSlug === "applin-editorial";
    const posts = isEditorialTeam
      ? getPublishedBlogPosts("pt-BR")
      : getBlogPostsByAuthor(authorSlug, "pt-BR");

    const totalPages = Math.ceil(posts.length / POSTS_PER_PAGE_AUTHOR);
    for (let p = 2; p <= totalPages; p++) {
      params.push({ author: authorSlug, page: String(p) });
    }
  }

  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ author: string; page: string }>;
}): Promise<Metadata> {
  const { author, page } = await params;
  const pageNum = parseInt(page, 10);
  if (isNaN(pageNum) || pageNum < 1) {
    return {};
  }

  let livePosts: readonly BlogPost[] | undefined;
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogPost[];
  } catch {
    livePosts = undefined;
  }

  const isEditorialTeam = author === "equipe-editorial-applin" || author === "applin-editorial";
  const entity = resolveAuthorEntity(author);
  const posts = isEditorialTeam
    ? getPublishedBlogPosts("pt-BR", livePosts)
    : getBlogPostsByAuthor(author, "pt-BR", livePosts);

  const totalPages = Math.max(1, Math.ceil(posts.length / POSTS_PER_PAGE_AUTHOR));
  if (pageNum > totalPages) {
    return {};
  }

  const baseTitle = isEditorialTeam
    ? "Equipe Editorial Applin | Autoria"
    : `${entity.name} | Autoria | Blog Applin`;

  const title = `${baseTitle} — Página ${pageNum} de ${totalPages}`;
  const canonical = `${BLOG_SITE_URL}/autor/${entity.slug}/page/${pageNum}`;
  const description = `Artigos e guias práticos de ${entity.name} no Blog Applin sobre currículo, ATS e carreira (Pág. ${pageNum} de ${totalPages}).`;
  const canIndex =
    isEditorialTeam || posts.length > 0 || entity.slug === "genildo-burgos";

  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title,
    description,
    alternates: { canonical },
    robots: buildIndexableRobots(canIndex),
    openGraph: {
      title,
      description,
      url: canonical,
      type: entity.type === "Organization" ? "website" : "profile",
      siteName: "Applin",
      locale: "pt_BR",
      images: [
        {
          url: entity.image || `${BLOG_SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [entity.image || `${BLOG_SITE_URL}/opengraph-image`],
    },
  };
}

export default async function BlogAuthorPaginatedPage({
  params,
}: {
  params: Promise<{ author: string; page: string }>;
}) {
  const { author, page } = await params;
  const pageNum = parseInt(page, 10);

  if (isNaN(pageNum) || pageNum < 1) {
    notFound();
  }

  // Página 1 canônica é /autor/[author]
  if (pageNum === 1) {
    redirect(`/autor/${author}`);
  }

  const isEditorialTeam = author === "equipe-editorial-applin" || author === "applin-editorial";
  const entity = resolveAuthorEntity(author);

  let livePosts;
  try {
    livePosts = await fetchLiveEditorialPosts();
  } catch (err) {
    console.warn("[BlogAuthorPaginatedPage] Fallback para posts locais:", err);
    livePosts = undefined;
  }

  const posts = isEditorialTeam
    ? getPublishedBlogPosts("pt-BR", livePosts)
    : getBlogPostsByAuthor(author, "pt-BR", livePosts);

  if (!isEditorialTeam && posts.length === 0 && entity.slug !== "genildo-burgos") {
    notFound();
  }

  const paginated = paginateItems(posts, pageNum, POSTS_PER_PAGE_AUTHOR);

  if (pageNum > paginated.totalPages) {
    notFound();
  }

  const pageName = entity.name;
  const pageUrl = `${BLOG_SITE_URL}/autor/${entity.slug}/page/${pageNum}`;
  const authorId = `${BLOG_SITE_URL}/autor/${entity.slug}#author`;

  const entitySchema = {
    "@type": entity.type,
    "@id": authorId,
    name: entity.name,
    jobTitle: entity.jobTitle,
    url: `${BLOG_SITE_URL}/autor/${entity.slug}`,
    image: getAuthorAbsoluteImageUrl(entity.image),
    sameAs: entity.sameAs,
    knowsAbout: entity.knowsAbout,
  };

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage",
        "@id": `${pageUrl}#profile`,
        url: pageUrl,
        name: `${pageName} — Página ${pageNum} | Blog Applin`,
        mainEntity: entitySchema,
        inLanguage: "pt-BR",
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
            name: pageName,
            item: `${BLOG_SITE_URL}/autor/${entity.slug}`,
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
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16 md:py-20">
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
          <Link
            href={`/autor/${entity.slug}`}
            className="font-medium hover:text-zinc-950 focus:outline-hidden focus:ring-2 focus:ring-emerald-700 rounded-sm"
          >
            {pageName}
          </Link>
          <span aria-hidden="true" className="text-zinc-400">/</span>
          <span aria-current="page" className="font-bold text-zinc-950">
            Página {pageNum}
          </span>
        </nav>

        <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">
          Autoria
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 md:text-5xl">
          {pageName} — Página {pageNum}
        </h1>
        {entity.jobTitle && (
          <h2 className="mt-1 text-lg sm:text-xl font-medium text-zinc-800">
            {entity.jobTitle}
          </h2>
        )}
        <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-800">
          {entity.bio}
        </p>

        {entity.socialLinks && entity.socialLinks.length > 0 && (
          <div className="mt-6 flex flex-wrap gap-3">
            {entity.socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center min-h-[44px] px-4 py-2 text-sm font-semibold border border-zinc-300 bg-white text-zinc-900 hover:bg-zinc-100 hover:border-zinc-400 rounded-lg shadow-2xs transition-colors focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
              >
                {link.label} ↗
              </a>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-zinc-200 pt-8">
          <h3 className="text-2xl font-bold tracking-tight text-zinc-950">
            {isEditorialTeam
              ? "Publicações da equipe editorial"
              : `Artigos de ${pageName}`}
          </h3>
          <p className="mt-2 text-sm font-medium text-zinc-700">
            {posts.length} {posts.length === 1 ? "publicação" : "publicações"}{" "}
            (página {pageNum} de {paginated.totalPages})
          </p>
          <div className="mt-8">
            <BlogArchiveGrid posts={paginated.items} />
          </div>
          <BlogPaginationNav
            currentPage={pageNum}
            totalPages={paginated.totalPages}
            basePath={`/autor/${entity.slug}`}
            ariaLabel="Navegação entre páginas de artigos do autor"
          />
        </div>
      </div>
    </>
  );
}
