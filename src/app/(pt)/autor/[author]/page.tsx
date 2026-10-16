import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { BLOG_SITE_URL, buildIndexableRobots, getBlogAuthorSlug, getBlogAuthors, getBlogPostsByAuthor, getPublishedBlogPosts } from "@/lib/seo/blog";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import { paginateItems, POSTS_PER_PAGE_AUTHOR } from "@/lib/editorial/pagination";

import { resolveAuthorEntity, EDITORIAL_AUTHORS } from "@/lib/editorial/authors";

export const dynamicParams = false;

export function generateStaticParams() {
  const dynamicAuthors = getBlogAuthors().map((author) => ({ author: getBlogAuthorSlug(author) }));
  const registeredAuthors = EDITORIAL_AUTHORS.map((author) => ({ author: author.slug }));
  const uniqueSlugs = [...new Set([...dynamicAuthors, ...registeredAuthors].map((item) => item.author))];
  return uniqueSlugs.map((author) => ({ author }));
}

export async function generateMetadata({ params }: { params: Promise<{ author: string }> }): Promise<Metadata> {
  const { author } = await params;
  const isEditorialTeam = author === "equipe-editorial-applin";
  const entity = resolveAuthorEntity(author);
  const posts = getBlogPostsByAuthor(author);
  const canonical = `${BLOG_SITE_URL}/autor/${entity.slug}`;
  const title = isEditorialTeam
    ? "Equipe Editorial Applin | Autoria"
    : `${entity.name} | Autoria | Blog Applin`;
  const description =
    entity.metaDescription ||
    `Confira todos os artigos e guias práticos publicados por ${entity.name} no Blog Applin sobre currículo, carreira e empregabilidade.`;
  const canIndex = isEditorialTeam || posts.length > 0 || entity.slug === "genildo-burgos";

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
  const isEditorialTeam = author === "equipe-editorial-applin";
  const entity = resolveAuthorEntity(author);
  const livePosts = await fetchLiveEditorialPosts();
  const posts = isEditorialTeam
    ? getPublishedBlogPosts("pt-BR", livePosts)
    : getBlogPostsByAuthor(author, "pt-BR", livePosts);

  if (!isEditorialTeam && posts.length === 0 && entity.slug !== "genildo-burgos") {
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
    image: entity.image,
    sameAs: entity.sameAs,
    knowsAbout: entity.knowsAbout,
  };

  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData data={{ "@context": "https://schema.org", "@type": "ProfilePage", url: pageUrl, mainEntity: entitySchema, inLanguage: "pt-BR" }} />
      <main id="main-content" className="flex-1 mx-auto w-full max-w-6xl px-6 py-16 md:py-24">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Autoria</p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[var(--editorial-body-text)] md:text-5xl">{pageName}</h1>
        {entity.jobTitle && (
          <h2 className="mt-2 text-xl text-muted-foreground">{entity.jobTitle}</h2>
        )}
        <p className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">
          {entity.bio}
        </p>
        
        {entity.socialLinks && entity.socialLinks.length > 0 && (
          <div className="mt-6 flex gap-4 text-sm font-semibold">
            {entity.socialLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        <div className="mt-12 border-t border-[var(--editorial-border)] pt-8">
          <h3 className="text-2xl font-bold tracking-tight text-[var(--editorial-body-text)]">
            {isEditorialTeam ? "Publicações da equipe editorial" : `Artigos de ${pageName}`}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            {posts.length} {posts.length === 1 ? "publicação" : "publicações"}
            {paginated.totalPages > 1 ? ` (página 1 de ${paginated.totalPages})` : ""}
          </p>
          <div className="mt-8"><BlogArchiveGrid posts={paginated.items} /></div>
          <BlogPaginationNav
            currentPage={1}
            totalPages={paginated.totalPages}
            basePath={`/autor/${entity.slug}`}
            ariaLabel="Navegação entre páginas de artigos do autor"
          />
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
