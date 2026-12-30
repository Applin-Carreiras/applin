import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import BlogBlockRenderer, { extractTrailingCoverCreditNote } from "@/components/blog/BlogBlockRenderer";
import ContextualArticleCallout from "@/components/blog/ContextualArticleCallout";
import { getContextualLinks } from "@/lib/editorial/interlinking";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { getLiveApplinLePodcast } from "@/lib/editorial/applinLePodcasts";
import EditorialInlineActionCard from "@/components/editorial/EditorialInlineActionCard";
import EditorialInlineCallout from "@/components/editorial/EditorialInlineCallout";
import { resolveArticleFunnelKit } from "@/lib/editorial/funnelBanners";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { resolveArticleBySlug, fetchMostReadSlugs, fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { fetchProfissoesManifest } from "@/lib/editorial/profissoes";
import { resolveRelatedProfissaoForPost } from "@/lib/editorial/profissoesMatching";
import ArticleRelatedProfissaoCallout from "@/components/editorial/profissoes/ArticleRelatedProfissaoCallout";
import { fetchApprovedArticleComments } from "@/lib/db/dynamo";
import { isCommentsFeatureEnabled } from "@/lib/features";
import type { BlogLocale, BlogPostSlug } from "@/lib/seo/blog";
import {
  BLOG_SITE_URL,
  buildBlogArticleMetadata,
  buildIndexableRobots,
  getBlogHubPath,
  getBlogOpenGraphLocale,
  getBlogStaticParams,
  getBlogPostUrl,
  RSS_FEED_ALTERNATE_TYPES,
} from "@/lib/seo/blog";

const ogImage = {
  url: `${BLOG_SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "Applin — Blog Editorial de Carreira e Currículo ATS",
};

const hubMetadata = {
  "pt-BR": {
    title: "Blog Applin | Guias de Currículo ATS, IA e Carreira",
    description:
      "Guias práticos sobre currículo ATS, otimização com IA e carreira para candidatos que querem preparar currículos mais claros para vagas reais.",
    h1: "Guias para preparar currículos mais claros para vagas reais.",
    intro:
      "Conteúdos práticos para candidatos entenderem sistemas ATS, estrutura de palavras-chave e uso consciente de IA na adaptação para processos seletivos.",
    notFoundTitle: "Artigo não encontrado | Applin",
  },
} as const satisfies Record<BlogLocale, { title: string; description: string; h1: string; intro: string; notFoundTitle: string }>;

export function getBlogArticleStaticParams(locale: BlogLocale) {
  return getBlogStaticParams(locale, undefined, ["article", "guide"]);
}

export function getNewsArticleStaticParams(locale: BlogLocale) {
  return getBlogStaticParams(locale, undefined, ["news"]);
}
export function buildBlogHubMetadata(locale: BlogLocale): Metadata {
  const content = hubMetadata[locale];
  const path = getBlogHubPath(locale);

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    alternates: {
      canonical: `${BLOG_SITE_URL}${path}`,
      types: RSS_FEED_ALTERNATE_TYPES,
    },
    robots: buildIndexableRobots(true),
    openGraph: {
      title: content.title,
      description: content.description,
      url: `${BLOG_SITE_URL}${path}`,
      type: "website",
      siteName: "Applin",
      locale: getBlogOpenGraphLocale(locale),
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: content.title,
      description: content.description,
      images: [ogImage],
    },
  };
}

export async function buildBlogArticleRouteMetadata(locale: BlogLocale, slug: string): Promise<Metadata> {
  const resolved = await resolveArticleBySlug(locale, slug);

  if (!resolved || resolved.post.status !== "published") {
    return {
      metadataBase: new URL("https://applin.com.br"),
      title: hubMetadata[locale].notFoundTitle,
      robots: { index: false, follow: true },
    };
  }

  return buildBlogArticleMetadata(resolved.post);
}

export async function BlogArticleRoute({
  locale,
  slug,
  expectedType = "blog",
  requestedSection,
}: {
  locale: BlogLocale;
  slug: BlogPostSlug;
  expectedType?: "blog" | "news";
  requestedSection?: string;
}) {
  const commentsPromise = isCommentsFeatureEnabled()
    ? fetchApprovedArticleComments(slug)
    : Promise.resolve(undefined);
  const [
    resolved,
    mostReadSlugs,
    approvedComments,
    livePosts,
    profissoesManifest,
  ] = await Promise.all([
    resolveArticleBySlug(locale, slug),
    fetchMostReadSlugs(),
    commentsPromise,
    fetchLiveEditorialPosts().catch(() => undefined),
    fetchProfissoesManifest().catch(() => null),
  ]);

  if (!resolved || resolved.post.status !== "published") {
    notFound();
  }

  const isNewsPost = resolved.post.type === "news";
  if (expectedType === "news" && !isNewsPost) {
    permanentRedirect(`/blog/${slug}`);
  }
  if (expectedType === "blog" && isNewsPost) {
    permanentRedirect(getBlogPostUrl(resolved.post));
  }
  if (expectedType === "news" && isNewsPost) {
    const canonicalUrl = getBlogPostUrl(resolved.post);
    const expectedPath = requestedSection
      ? `/noticias/${requestedSection}/${slug}`
      : `/noticias/${slug}`;
    if (canonicalUrl !== expectedPath) {
      permanentRedirect(canonicalUrl);
    }
  }

  const applinLePodcast = await getLiveApplinLePodcast(slug);
  const { blocks: renderableBlocks, coverCreditNote } = extractTrailingCoverCreditNote(resolved.blocks);
  const contextualLinks = getContextualLinks(
    resolved.post,
    livePosts && livePosts.length > 0 ? livePosts : blogPostsFromRegistry,
  );
  const relatedProfissao = resolveRelatedProfissaoForPost(
    { slug, title: resolved.post.title, tags: resolved.post.tags },
    profissoesManifest?.ocupacoes_destaque ?? [],
  );
  const funnelKit = resolveArticleFunnelKit({
    slug,
    cluster: resolved.post.cluster,
    type: resolved.post.type,
  });

  const reviewTool = contextualLinks.tool?.slug === "analisador-curriculo" &&
    !JSON.stringify(renderableBlocks).includes("/ferramentas/analisador-curriculo")
    ? contextualLinks.tool
    : null;

  const Content = () => (
    <>
      <BlogBlockRenderer
        blocks={renderableBlocks}
        posts={livePosts}
        article={resolved.post}
        renderAdSlot={(slotIdx) => {
          if (slotIdx === 0 && funnelKit.inlineAction) {
            return (
              <EditorialInlineActionCard
                key="rd-inline-action"
                card={funnelKit.inlineAction}
                articleSlug={slug}
              />
            );
          }
          if (slotIdx === 1) {
            return (
              <EditorialInlineCallout
                key="rd-inline-callout"
                callout={funnelKit.inlineCallout}
                articleSlug={slug}
              />
            );
          }
          return null;
        }}
        contextualProfissaoSlot={
          relatedProfissao ? (
            <ArticleRelatedProfissaoCallout profissao={relatedProfissao} />
          ) : undefined
        }
        contextualArticleSlot={
          contextualLinks.article ? (
            <ContextualArticleCallout variant="article" post={contextualLinks.article} />
          ) : undefined
        }
      />
      {reviewTool && <ContextualArticleCallout variant="tool" tool={reviewTool} cluster={resolved.post.cluster} />}
    </>
  );

  return (
    <>
      <StructuredData
        data={buildBlogPostingStructuredData(
          resolved.post,
          resolved.blocks,
          approvedComments,
          applinLePodcast,
        )}
      />
      <BlogArticleLayout
        post={{ ...resolved.post, slug }}
        Content={Content}
        tocItems={resolved.tocItems}
        mostReadSlugs={mostReadSlugs}
        livePosts={livePosts}
        coverCreditNote={coverCreditNote}
      />
    </>
  );
}
