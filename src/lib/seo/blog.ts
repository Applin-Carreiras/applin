import type { Metadata } from "next";
import { BLOG_ARTICLES, blogPostsFromRegistry } from "@/lib/editorial/registry";
import {
  BLOG_LOCALE_CONFIG,
  type BlogArticleStatus,
  type BlogCluster,
  type BlogCommercialTarget,
  type BlogContentType,
  type BlogLocale,
  type BlogSearchIntent,
} from "@/lib/editorial/config";
import type { BlogArticleMedia } from "@/lib/editorial/types";
import { getBlogHubForCluster } from "@/lib/editorial/hubs";
import { normalizeAuthorSlug } from "@/lib/editorial/authors";
import { isNoindexSlug } from "@/lib/seo/noindex";

export type { BlogCommercialTarget, BlogContentType, BlogLocale };
export interface BlogSource {
  title: string;
  name?: string;
  publisher?: string;
  url: string;
  accessedAt?: string;
  isPrimary?: boolean;
}
interface BlogFaqItem {
  question: string;
  answer: string;
}
export interface BlogPost {
  articleId: (typeof BLOG_ARTICLES)[number]["articleId"];
  slug: string;
  primaryTopicId: string;
  status: BlogArticleStatus;
  title: string;
  seoTitle?: string;
  type?: BlogContentType;
  description: string;
  excerpt: string;
  category: string;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  locale: BlogLocale;
  commercialTarget: BlogCommercialTarget;
  recommendedOn: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly string[];
  publishedAt?: string;
  updatedAt: string;
  reviewedAt?: string;
  factDate?: string;
  reviewerName?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogSource[];
  faq?: readonly BlogFaqItem[];
  media?: BlogArticleMedia;
  persona?: string;
}

const SITE_URL = "https://applin.com.br";
export const BLOG_SITE_URL = SITE_URL;

export function buildIndexableRobots(index = true): NonNullable<Metadata["robots"]> {
  return {
    index,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
    googleBot: {
      index,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  };
}

const blogPosts = blogPostsFromRegistry as readonly BlogPost[];
export type BlogPostSlug = (typeof blogPosts)[number]["slug"];
export type BlogStaticParam = { slug: string };

export const BLOG_LOCALE_HUB_LABELS = {
  "pt-BR": {
    blogName: "Blog Applin",
    home: "Início",
    allGuides: "Todos os guias",
    searchPlaceholder: "Buscar guias por tema...",
    noResults: "Nenhum guia encontrado para os filtros selecionados.",
    clearFilters: "Limpar busca e filtros",
    featured: "Destaque Editorial",
    readFull: "Ler guia completo",
    read: "Ler guia",
    related: "Leituras relacionadas",
    quickAnswer: "Resposta rápida",
    keyTakeaways: "Principais conclusões",
    sources: "Fontes",
    faq: "Perguntas frequentes",
    publishedAt: "Publicado em",
    updatedAt: "Atualizado em",
    reviewedAt: "Revisado em",
    by: "Por",
    ctaTitle: "Quer testar seu currículo contra uma vaga real?",
    ctaDescription:
      "Escolha o serviço da Applin mais adequado para preparar seu currículo.",
    ctaLabel: "Conhecer os serviços",
    hubToolEyebrow: "Ferramenta gratuita de análise",
    hubToolTitle:
      "Quer testar a compatibilidade do seu currículo contra uma vaga real?",
    hubToolDescription:
      "Conheça os serviços da Applin para organizar seu currículo e preparar sua candidatura.",
    hubToolLabel: "Conhecer os serviços",
    clearSearchAria: "Limpar busca",
    share: "Compartilhar",
    shareText: "Confira este artigo",
    copyLink: "Copiar link",
    copied: "Link copiado",
    authorAbout: "Sobre o autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Criador do Applin",
    authorBio:
      "Criou o Applin para automatizar a otimização de currículos e ajudar candidatos a estruturarem experiências reais com clareza, relevância e compatibilidade com sistemas ATS.",
    authorLinkedinAria: "LinkedIn de",
    factChecked: "Conteúdo revisado",
    factualReview: "Revisado e atualizado",
  },
} as const;

export function getBlogHubPath(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].hubPath;
}
export function getBlogOpenGraphLocale(locale: BlogLocale): string {
  return BLOG_LOCALE_CONFIG[locale].openGraphLocale;
}
export function getPublishedBlogPosts(
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return [...posts]
    .filter((post) => post.locale === locale && post.status === "published")
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""));
}
export function getPublishedNewsPosts(
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return getPublishedBlogPosts(locale, posts).filter(
    (post) => post.type === "news",
  );
}
export function getBlogPostBySlug(
  locale: BlogLocale,
  slug: string,
  posts: readonly BlogPost[] = blogPosts,
) {
  return posts.find((post) => post.locale === locale && post.slug === slug);
}
export function getBlogPostByArticleId(
  articleId: string,
  locale: BlogLocale,
  posts: readonly BlogPost[] = blogPosts,
) {
  return posts.find(
    (post) => post.articleId === articleId && post.locale === locale,
  );
}
export function getBlogPostUrlByArticleId(
  articleId: string,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
) {
  const post = getBlogPostByArticleId(articleId, locale, posts);
  return post ? getBlogPostUrl(post) : undefined;
}
export function getBlogPostUrl(
  post: Pick<BlogPost, "locale" | "slug"> & Partial<Pick<BlogPost, "type">>,
): string {
  return post.type === "news"
    ? `/noticias/${post.slug}`
    : `${getBlogHubPath(post.locale)}/${post.slug}`;
}
export function getAbsoluteBlogPostUrl(
  post: Pick<BlogPost, "locale" | "slug"> & Partial<Pick<BlogPost, "type">>,
): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
}
export function normalizeInternalContentLink(
  href: string,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): string {
  if (!href || typeof href !== "string") return href;
  if (href.startsWith("/blog/")) {
    const slug = href.replace(/^\/blog\//, "").split(/[?#]/)[0];
    const post = getBlogPostBySlug(locale, slug, posts);
    if (post && post.type === "news") {
      const rest = href.slice(`/blog/${slug}`.length);
      return `/noticias/${slug}${rest}`;
    }
  } else if (href.startsWith("/noticias/")) {
    const slug = href.replace(/^\/noticias\//, "").split(/[?#]/)[0];
    const post = getBlogPostBySlug(locale, slug, posts);
    if (post && post.type !== "news") {
      const rest = href.slice(`/noticias/${slug}`.length);
      return `${getBlogHubPath(locale)}/${slug}${rest}`;
    }
  }
  return href;
}
export { normalizeAuthorSlug };
export function getBlogAuthorSlug(authorName: string): string {
  return normalizeAuthorSlug(authorName);
}
export function getBlogAuthorUrl(authorName: string): string {
  return `/autor/${getBlogAuthorSlug(authorName)}`;
}
export function getBlogBreadcrumbHref(cluster: BlogCluster): string {
  return getBlogHubForCluster(cluster).path;
}
export function getBlogBreadcrumb(post: Pick<BlogPost, "cluster" | "type">) {
  if (post.type === "news") return { label: "Notícias", href: "/noticias" };
  const hub = getBlogHubForCluster(post.cluster);
  return { label: hub.label, href: hub.path };
}
export function getBlogAuthors(
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): string[] {
  return [
    ...new Set(
      getPublishedBlogPosts(locale, posts).map((post) => post.authorName),
    ),
  ].sort();
}
export function getBlogPostsByAuthor(
  authorSlug: string,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return getPublishedBlogPosts(locale, posts).filter(
    (post) => getBlogAuthorSlug(post.authorName) === authorSlug,
  );
}
export function getRelatedBlogPosts(
  post: BlogPost,
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  if (post.status !== "published") return [];
  return post.relatedArticleIds
    .filter((id, i, ids) => id !== post.articleId && ids.indexOf(id) === i)
    .map((id) => getBlogPostByArticleId(id, post.locale, posts))
    .filter((p): p is BlogPost => p?.status === "published")
    .slice(0, 3);
}
export function getRecommendedBlogPosts(
  target: BlogCommercialTarget,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  return getPublishedBlogPosts(locale, posts)
    .filter((post) => post.recommendedOn.includes(target))
    .slice(0, 3);
}
export function getBlogArticleOgImageUrl(
  post: Pick<BlogPost, "locale" | "slug" | "media"> &
    Partial<Pick<BlogPost, "type">>,
): string {
  const cover = post.media?.coverHorizontal;
  if (cover?.startsWith("http")) return cover;
  return `${SITE_URL}${cover ?? `${getBlogPostUrl(post)}/opengraph-image`}`;
}
export function getBlogStaticParams(
  locale: BlogLocale,
  posts: readonly BlogPost[] = blogPosts,
  types?: readonly BlogContentType[],
): BlogStaticParam[] {
  return getPublishedBlogPosts(locale, posts)
    .filter((post) => !types || types.includes(post.type ?? "article"))
    .map((post) => ({ slug: post.slug }));
}
export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isNoindex = isNoindexSlug(post.slug);
  const published = post.status === "published";
  const canIndex = published && !isNoindex;
  const image = {
    url: published
      ? getBlogArticleOgImageUrl(post)
      : `${SITE_URL}/opengraph-image`,
    width: 1200,
    height: 630,
    alt: post.media?.coverAlt || `${post.title} | Blog Applin`,
  };
  return {
    metadataBase: new URL(SITE_URL),
    title: post.seoTitle || post.title,
    description: post.description,
    alternates: { canonical: getAbsoluteBlogPostUrl(post) },
    robots: buildIndexableRobots(canIndex),
    openGraph: {
      title: post.title,
      description: post.description,
      url: getAbsoluteBlogPostUrl(post),
      type: "article",
      siteName: "Applin",
      locale: getBlogOpenGraphLocale(post.locale),
      ...(published && post.publishedAt
        ? { publishedTime: post.publishedAt }
        : {}),
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      section: post.category,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.description,
      images: [image],
      creator: "Applin",
      site: "Applin",
    },
    creator: "Applin",
    publisher: "Applin",
  };
}
