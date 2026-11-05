import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { BLOG_SITE_URL, buildIndexableRobots, getBlogAuthorSlug, getBlogAuthors, getBlogPostsByAuthor, getPublishedBlogPosts } from "@/lib/seo/blog";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import { paginateItems, POSTS_PER_PAGE_AUTHOR } from "@/lib/editorial/pagination";
import { resolveAuthorEntity, EDITORIAL_AUTHORS, getAuthorAbsoluteImageUrl } from "@/lib/editorial/authors";

export const dynamicParams = false;

export function generateStaticParams() {
  const dynamicAuthors = getBlogAuthors().map((author) => ({ author: getBlogAuthorSlug(author) }));
  const registeredAuthors = EDITORIAL_AUTHORS.map((author) => ({ author: author.slug }));
  const uniqueSlugs = [...new Set([...dynamicAuthors, ...registeredAuthors].map((item) => item.author))]
    .filter((slug) => slug !== "genildo-burgos");
  return uniqueSlugs.map((author) => ({ author }));
}

export async function generateMetadata({ params }: { params: Promise<{ author: string }> }): Promise<Metadata> {
  const { author } = await params;
  const isEditorialTeam = author === "equipe-editorial-applin" || author === "applin-editorial";
  const entity = resolveAuthorEntity(author);
  const posts = isEditorialTeam ? getPublishedBlogPosts("pt-BR") : getBlogPostsByAuthor(author);
  const canonical = `${BLOG_SITE_URL}/autor/${entity.slug}`;
  const title = isEditorialTeam
    ? "Applin Editorial | Autoria | Blog Applin"
    : `${entity.name} | Autoria | Blog Applin`;
  const description =
    entity.metaDescription ||
    `Confira todos os artigos e guias práticos publicados por ${entity.name} no Blog Applin sobre currículo, carreira e empregabilidade.`;
  const isRegisteredAuthor = EDITORIAL_AUTHORS.some((a) => a.slug === entity.slug);
  const canIndex = isEditorialTeam || posts.length > 0 || isRegisteredAuthor;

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
      images: [{ url: entity.image || `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: "summary_large_image", title, description, images: [entity.image || `${BLOG_SITE_URL}/opengraph-image`] },
  };
}

export default async function BlogAuthorPage({ params }: { params: Promise<{ author: string }> }) {
  const { author } = await params;
  const isEditorialTeam = author === "equipe-editorial-applin" || author === "applin-editorial";
  const entity = resolveAuthorEntity(author);
  const livePosts = await fetchLiveEditorialPosts();
  const posts = isEditorialTeam
    ? getPublishedBlogPosts("pt-BR", livePosts)
    : getBlogPostsByAuthor(author, "pt-BR", livePosts);

  const isRegisteredAuthor = EDITORIAL_AUTHORS.some((a) => a.slug === entity.slug);
  if (!isEditorialTeam && posts.length === 0 && !isRegisteredAuthor) {
    notFound();
  }

  const paginated = paginateItems(posts, 1, POSTS_PER_PAGE_AUTHOR);

  const pageName = entity.name;
  const pageUrl = `${BLOG_SITE_URL}/autor/${entity.slug}`;
  const authorId = `${pageUrl}#author`;

  const entitySchema = {
    "@type": entity.type,
    "@id": authorId,
    name: entity.name,
    jobTitle: entity.jobTitle,
    url: pageUrl,
    image: getAuthorAbsoluteImageUrl(entity.image),
    sameAs: entity.sameAs,
    knowsAbout: entity.knowsAbout,
  };

  return (
    <>
      <StructuredData data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: pageUrl, mainEntity: entitySchema, inLanguage: "pt-BR" }} />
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
          <span aria-current="page" className="font-bold text-zinc-950">
            {pageName}
          </span>
        </nav>

        <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
          {entity.image && (
            <Image
              src={entity.image}
              alt={entity.name}
              width={112}
              height={112}
              className="size-24 sm:size-28 rounded-full object-cover border-2 border-emerald-600/30 shadow-sm shrink-0"
            />
          )}
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">Autoria & Curadoria</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 md:text-5xl">{pageName}</h1>
            {entity.jobTitle && (
              <h2 className="mt-1 text-lg sm:text-xl font-medium text-zinc-800">{entity.jobTitle}</h2>
            )}
          </div>
        </div>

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
            {isEditorialTeam ? "Publicações da equipe editorial" : `Artigos de ${pageName}`}
          </h3>
          <p className="mt-2 text-sm font-medium text-zinc-700">
            {posts.length} {posts.length === 1 ? "publicação" : "publicações"}
            {paginated.totalPages > 1 ? ` (página 1 de ${paginated.totalPages})` : ""}
          </p>

          {posts.length > 0 ? (
            <>
              <div className="mt-8"><BlogArchiveGrid posts={paginated.items} /></div>
              <BlogPaginationNav
                currentPage={1}
                totalPages={paginated.totalPages}
                basePath={`/autor/${entity.slug}`}
                ariaLabel="Navegação entre páginas de artigos do autor"
              />
            </>
          ) : (
            <p className="mt-6 text-base text-zinc-700">
              {entity.name} atua na curadoria especializada, checagem factual e revisão técnica humana de conteúdos e guias do Applin.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
