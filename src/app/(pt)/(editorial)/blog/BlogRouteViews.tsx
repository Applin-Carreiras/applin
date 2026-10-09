import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import BlogArticleLayout from "@/components/blog/BlogArticleLayout";
import BlogBlockRenderer from "@/components/blog/BlogBlockRenderer";
import StructuredData, { buildBlogPostingStructuredData } from "@/components/seo/StructuredData";
import { resolveArticleBySlug } from "@/lib/editorial/articleService";
import type { BlogLocale, BlogPostSlug } from "@/lib/seo/blog";
import {
  BLOG_SITE_URL,
  buildBlogArticleMetadata,
  buildIndexableRobots,
  getBlogHubPath,
  getBlogOpenGraphLocale,
  getBlogStaticParams,
} from "@/lib/seo/blog";

const ogImage = {
  url: `${BLOG_SITE_URL}/opengraph-image`,
  width: 1200,
  height: 630,
  alt: "Applin - Currículo com IA e Score ATS",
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
export function buildBlogHubMetadata(locale: BlogLocale): Metadata {
  const content = hubMetadata[locale];
  const path = getBlogHubPath(locale);

  return {
    metadataBase: new URL("https://applin.com.br"),
    title: content.title,
    description: content.description,
    alternates: {
      canonical: `${BLOG_SITE_URL}${path}`,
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

  if (resolved && resolved.post.status === "published" && resolved.post.type === "news") {
    return {
      metadataBase: new URL("https://applin.com.br"),
      title: resolved.post.title,
      alternates: {
        canonical: `https://applin.com.br/noticias/${slug}`,
      },
    };
  }

  if (!resolved || resolved.post.status !== "published") {
    return {
      metadataBase: new URL("https://applin.com.br"),
      title: hubMetadata[locale].notFoundTitle,
      robots: { index: false, follow: true },
    };
  }

  return buildBlogArticleMetadata(resolved.post);
}

export async function BlogArticleRoute({ locale, slug }: { locale: BlogLocale; slug: BlogPostSlug }) {
  const resolved = await resolveArticleBySlug(locale, slug);

  if (resolved && resolved.post.status === "published" && resolved.post.type === "news") {
    permanentRedirect(`/noticias/${slug}`);
  }

  if (!resolved || resolved.post.status !== "published") {
    notFound();
  }

  const Content = () => <BlogBlockRenderer blocks={resolved.blocks} />;

  return (
    <>
      <StructuredData data={buildBlogPostingStructuredData(resolved.post, resolved.blocks)} />
      <BlogArticleLayout
        post={{ ...resolved.post, slug }}
        Content={Content}
        tocItems={resolved.tocItems}
      />
    </>
  );
}
