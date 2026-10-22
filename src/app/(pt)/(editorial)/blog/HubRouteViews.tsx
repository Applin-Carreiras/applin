import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import BlogHubClusterSection from "@/components/blog/BlogHubClusterSection";
import BlogHubFaq from "@/components/blog/BlogHubFaq";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import StructuredData from "@/components/seo/StructuredData";
import { BLOG_HUB_BY_ID, CLUSTER_TO_HUB, resolveArticleCluster, type BlogHubId } from "@/lib/editorial/hubs";
import { BLOG_HUB_FAQ } from "@/lib/editorial/hubFaq";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { BLOG_SITE_URL, buildIndexableRobots, getBlogPostUrl, getPublishedBlogPosts, type BlogPost } from "@/lib/seo/blog";
import { paginateItems, POSTS_PER_PAGE_HUB } from "@/lib/editorial/pagination";

const posts = blogPostsFromRegistry as readonly BlogPost[];

export function buildBlogEditorialHubMetadata(id: BlogHubId): Metadata {
  const hub = BLOG_HUB_BY_ID[id];
  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title: hub.title,
    description: hub.description,
    alternates: { canonical: `${BLOG_SITE_URL}${hub.path}` },
    robots: buildIndexableRobots(true),
    openGraph: {
      title: hub.title,
      description: hub.description,
      url: `${BLOG_SITE_URL}${hub.path}`,
      type: "website",
      siteName: "Applin",
      locale: "pt_BR",
      images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: hub.title }],
    },
  };
}

export function buildBlogEditorialHubPaginatedMetadata(id: BlogHubId, page: number): Metadata {
  const hub = BLOG_HUB_BY_ID[id];
  const pageTitle = `${hub.label} — Página ${page} | Blog Applin`;
  const canonicalUrl = `${BLOG_SITE_URL}${hub.path}/page/${page}`;
  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title: pageTitle,
    description: `Confira todos os artigos, guias práticos e análises sobre ${hub.label} publicados no Blog Applin (Página ${page}).`,
    alternates: { canonical: canonicalUrl },
    robots: buildIndexableRobots(true),
    openGraph: {
      title: pageTitle,
      description: hub.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin",
      locale: "pt_BR",
      images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: pageTitle }],
    },
  };
}

export function getBlogHubPosts(id: BlogHubId, sourcePosts: readonly BlogPost[] = posts): BlogPost[] {
  return getPublishedBlogPosts("pt-BR", sourcePosts).filter((post) => getHubIdForPost(post) === id && post.type !== "news");
}

function getHubIdForPost(post: BlogPost): BlogHubId {
  const effectiveCluster = resolveArticleCluster(post.articleId || post.slug, post.cluster);
  return CLUSTER_TO_HUB[effectiveCluster] ?? CLUSTER_TO_HUB[post.cluster];
}

export function buildBlogHubStructuredData(id: BlogHubId, hubPosts: readonly BlogPost[]) {
  const hub = BLOG_HUB_BY_ID[id];
  const pageUrl = `${BLOG_SITE_URL}${hub.path}`;
  const questions = [...hub.clusters.flatMap((cluster) => cluster.questions), ...BLOG_HUB_FAQ[id]];
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: hub.title,
        description: hub.description,
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: hubPosts.length,
          itemListElement: hubPosts.map((post, index) => ({ "@type": "ListItem", position: index + 1, url: `${BLOG_SITE_URL}${getBlogPostUrl(post)}`, name: post.title })),
        },
      },
      ...(questions.length > 0 ? [{
        "@type": "FAQPage",
        "@id": `${pageUrl}#faq`,
        mainEntity: questions.map((item) => ({ "@type": "Question", name: item.question, acceptedAnswer: { "@type": "Answer", text: item.answer } })),
      }] : []),
    ],
  };
}

export async function BlogEditorialHubPage({ id }: { id: BlogHubId }) {
  const hub = BLOG_HUB_BY_ID[id];
  let livePosts: readonly BlogPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogPost[];
  } catch (err) {
    console.warn("[BlogEditorialHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogPost[];
  }
  const hubPosts = getBlogHubPosts(id, livePosts);
  const featured = hubPosts.filter((post) => hub.shortcutArticleIds.includes(post.articleId)).slice(0, 3);
  const featuredIds = new Set(featured.map((post) => post.articleId));
  const clusterPosts = new Map(
    hub.clusters.map((cluster) => [
      cluster.id,
      hubPosts.filter(
        (post) =>
          resolveArticleCluster(post.articleId || post.slug, post.cluster) === cluster.id &&
          !featuredIds.has(post.articleId)
      ),
    ])
  );
  const faqItems = [...hub.clusters.flatMap((cluster) => cluster.questions), ...BLOG_HUB_FAQ[id]];
  const totalPages = Math.max(1, Math.ceil(hubPosts.length / POSTS_PER_PAGE_HUB));

  return <>
    <StructuredData data={buildBlogHubStructuredData(id, hubPosts)} />
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:px-6 md:py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Hub editorial</p>
      <div>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-foreground md:text-5xl">{hub.title}</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted-foreground">{hub.intro}</p>
      </div>
      {featured.length > 0 && <section aria-labelledby={`${id}-featured`}><h2 id={`${id}-featured`} className="mb-5 text-2xl font-bold">Artigos em destaque</h2><BlogArchiveGrid posts={featured} /></section>}
      <section aria-labelledby={`${id}-all`}><h2 id={`${id}-all`} className="mb-5 text-2xl font-bold">Todos os artigos por tema</h2></section>
      <div className="space-y-12">
        {hub.clusters.map((cluster) => (
          <BlogHubClusterSection
            key={cluster.id}
            id={`${id}-${cluster.id}`}
            title={cluster.title}
            description={cluster.description}
            posts={(clusterPosts.get(cluster.id) ?? []).slice(0, 6)}
          />
        ))}
      </div>
      {totalPages > 1 && (
        <BlogPaginationNav
          currentPage={1}
          totalPages={totalPages}
          basePath={hub.path}
        />
      )}
      <div className="my-8">
        <LeadCaptureCard
          variant="resume_kit"
          sourcePageType="blog_hub"
          sourceCategory={hub.title}
          sourceSlug={`hub-${id}`}
        />
      </div>
      <BlogHubFaq items={faqItems} />
    </div>
  </>;
}

export async function BlogHubPaginatedPage({
  id,
  page,
}: {
  id: BlogHubId;
  page: number;
}) {
  const hub = BLOG_HUB_BY_ID[id];

  if (page === 1) {
    redirect(hub.path);
  }

  let livePosts: readonly BlogPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogPost[];
  } catch (err) {
    console.warn("[BlogHubPaginatedPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogPost[];
  }
  const hubPosts = getBlogHubPosts(id, livePosts);
  const paginated = paginateItems(hubPosts, page, POSTS_PER_PAGE_HUB);

  if (page > paginated.totalPages || page < 1) {
    notFound();
  }

  const faqItems = [...hub.clusters.flatMap((cluster) => cluster.questions), ...BLOG_HUB_FAQ[id]];
  const pageUrl = `${BLOG_SITE_URL}${hub.path}/page/${page}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: `${hub.title} — Página ${page} | Blog Applin`,
        description: `Página ${page} do arquivo temático de ${hub.label} no Blog Applin.`,
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: paginated.items.length,
          itemListElement: paginated.items.map((post, index) => ({
            "@type": "ListItem",
            position: index + 1,
            url: `${BLOG_SITE_URL}${getBlogPostUrl(post)}`,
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
            name: hub.label,
            item: `${BLOG_SITE_URL}${hub.path}`,
          },
          {
            "@type": "ListItem",
            position: 4,
            name: `Página ${page}`,
            item: pageUrl,
          },
        ],
      },
      ...(faqItems.length > 0
        ? [
            {
              "@type": "FAQPage",
              "@id": `${pageUrl}#faq`,
              mainEntity: faqItems.map((item) => ({
                "@type": "Question",
                name: item.question,
                acceptedAnswer: { "@type": "Answer", text: item.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <StructuredData data={structuredData} />
      <div className="mx-auto max-w-7xl space-y-12 px-4 py-10 sm:px-6 md:py-16">
        <nav
          className="text-sm text-muted-foreground"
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
          <Link href={hub.path} className="hover:text-foreground">
            {hub.label}
          </Link>
          <span className="mx-2">/</span>
          <span aria-current="page" className="text-foreground">
            Página {page}
          </span>
        </nav>

        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">
            Arquivo do Hub
          </p>
          <h1 className="mt-4 text-3xl font-bold tracking-tight text-foreground md:text-4xl">
            {hub.title} — Página {page}
          </h1>
          <p className="mt-4 max-w-3xl text-base leading-7 text-muted-foreground sm:text-lg">
            Guias práticos e artigos sobre {hub.label} (página {page} de{" "}
            {paginated.totalPages}).
          </p>
        </div>

        <section aria-label={`Artigos de ${hub.label}`}>
          <BlogArchiveGrid posts={paginated.items} />
        </section>

        <BlogPaginationNav
          currentPage={page}
          totalPages={paginated.totalPages}
          basePath={hub.path}
        />

        <BlogHubFaq items={faqItems} />
      </div>
    </>
  );
}
