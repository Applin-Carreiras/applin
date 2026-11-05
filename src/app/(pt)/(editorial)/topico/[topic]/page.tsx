import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import BlogArchiveGrid from "@/components/blog/BlogArchiveGrid";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  BLOG_SITE_URL,
  buildIndexableRobots,
  getBlogPostUrl,
  type BlogPost,
} from "@/lib/seo/blog";
import {
  getPublishedTopics,
  getBlogPostsByTopic,
  resolveTopicDisplayName,
} from "@/lib/editorial/topics";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<
  Array<{ topic: string }>
> {
  const topics = getPublishedTopics("pt-BR");
  return topics.map((t) => ({ topic: t.slug }));
}

function buildTopicSeoTitle(topicName: string): string {
  const fullTitle = `${topicName} | Tópicos | Blog Applin`;
  if (fullTitle.length <= 60) {
    return fullTitle;
  }
  const compactTitle = `${topicName} | Blog Applin`;
  if (compactTitle.length <= 60) {
    return compactTitle;
  }
  const applinSuffix = " | Applin";
  const maxNameLength = 60 - applinSuffix.length;
  const truncated = topicName.slice(0, maxNameLength - 3).trim();
  const lastSpace = truncated.lastIndexOf(" ");
  const cleanName = lastSpace > 25 ? truncated.slice(0, lastSpace) : truncated;
  return `${cleanName}...${applinSuffix}`;
}

function buildTopicSeoDescription(topicName: string): string {
  const fullDesc = `Confira artigos práticos, tutoriais e análises sobre ${topicName.toLowerCase()} publicados pelos especialistas do Blog Applin.`;
  if (fullDesc.length >= 110 && fullDesc.length <= 155) {
    return fullDesc;
  }
  if (fullDesc.length > 155) {
    const compactDesc = `Guias práticos, tutoriais e análises sobre ${topicName.toLowerCase()} publicados no Blog Applin.`;
    if (compactDesc.length <= 155) {
      return compactDesc;
    }
    const truncated = compactDesc.slice(0, 152).trim();
    const lastSpace = truncated.lastIndexOf(" ");
    return `${lastSpace > 100 ? truncated.slice(0, lastSpace) : truncated}...`;
  }
  return `Confira todos os artigos, tutoriais práticos e análises aprofundadas sobre ${topicName.toLowerCase()} publicados pelos especialistas do Blog Applin.`;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ topic: string }>;
}): Promise<Metadata> {
  const { topic } = await params;
  let livePosts: readonly BlogPost[] | undefined;
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogPost[];
  } catch {
    livePosts = undefined;
  }
  const posts = getBlogPostsByTopic(topic, "pt-BR", livePosts);
  if (posts.length === 0) {
    return {};
  }

  const topicName = resolveTopicDisplayName(topic, livePosts);
  const title = buildTopicSeoTitle(topicName);
  const description = buildTopicSeoDescription(topicName);
  const canonical = `${BLOG_SITE_URL}/topico/${topic}`;
  const isIndexable = posts.length >= 3;

  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title,
    description,
    alternates: { canonical },
    robots: buildIndexableRobots(isIndexable),
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      siteName: "Applin",
      locale: "pt_BR",
      images: [
        {
          url: `${BLOG_SITE_URL}/opengraph-image`,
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
      images: [`${BLOG_SITE_URL}/opengraph-image`],
    },
  };
}

export default async function TopicPage({
  params,
}: {
  params: Promise<{ topic: string }>;
}) {
  const { topic } = await params;

  let livePosts: readonly BlogPost[] | undefined;
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogPost[];
  } catch (err) {
    console.warn("[TopicPage] Fallback para posts locais:", err);
    livePosts = undefined;
  }

  const posts = getBlogPostsByTopic(topic, "pt-BR", livePosts);

  if (posts.length === 0) {
    redirect("/blog");
  }

  const topicName = resolveTopicDisplayName(topic, livePosts);
  const pageUrl = `${BLOG_SITE_URL}/topico/${topic}`;

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${pageUrl}#collection`,
        url: pageUrl,
        name: `${topicName} — Artigos e guias | Blog Applin`,
        description: `Publicações e materiais sobre ${topicName.toLowerCase()} no Blog Applin.`,
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        mainEntity: {
          "@type": "ItemList",
          numberOfItems: posts.length,
          itemListElement: posts.map((post, index) => ({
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
            name: `#${topicName}`,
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
          <span aria-current="page" className="font-bold text-zinc-950">
            #{topicName}
          </span>
        </nav>

        <header className="mb-10">
          <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-800">
            Tópico Editorial
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-zinc-950 md:text-5xl">
            #{topicName}
          </h1>
          <p className="mt-4 max-w-2xl text-lg text-zinc-800">
            Guias práticos, tutoriais e análises sobre {topicName.toLowerCase()} ({posts.length} {posts.length === 1 ? "publicação" : "publicações"}).
          </p>
          <div className="mt-6 max-w-3xl rounded-xl border-2 border-zinc-200 bg-zinc-50/70 p-6 sm:p-7 text-base leading-relaxed text-zinc-800 shadow-2xs">
            <h2 className="text-lg font-bold text-zinc-950 mb-2">
              Sobre este tópico de carreira
            </h2>
            <p>
              Nesta seção você encontra conteúdos preparados por especialistas em recrutamento, tecnologia ATS e desenvolvimento de carreira. Nosso objetivo é fornecer direcionamentos claros, modelos aplicáveis e estratégias validadas sobre <strong className="font-semibold text-zinc-950">{topicName.toLowerCase()}</strong> para que sua candidatura se destaque nas triagens automatizadas e avance para as entrevistas com os gestores da vaga.
            </p>
            <p className="mt-3 text-sm text-zinc-600">
              Explore as publicações abaixo para aprofundar seu conhecimento e otimizar sua trajetória profissional.
            </p>
          </div>
        </header>

        <div className="mt-8">
          <BlogArchiveGrid posts={posts} />
        </div>

        <div className="mt-16 border-t border-zinc-200 pt-8 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <Link
            href="/blog"
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg border border-zinc-300 bg-white text-sm font-semibold text-zinc-900 hover:bg-zinc-100 transition-colors shadow-2xs focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
          >
            ← Voltar para o Blog
          </Link>
          <Link
            href="/blog/recentes"
            className="inline-flex items-center justify-center min-h-[44px] px-4 py-2.5 rounded-lg border border-transparent bg-zinc-100 text-sm font-semibold text-zinc-800 hover:bg-zinc-200 hover:text-zinc-950 transition-colors focus:outline-hidden focus:ring-2 focus:ring-emerald-700"
          >
            Ver publicações recentes →
          </Link>
        </div>
      </div>
    </>
  );
}
