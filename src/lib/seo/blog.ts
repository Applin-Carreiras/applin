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
import { normalizeAuthorSlug } from "@/lib/editorial/authors";
import { isNoindexSlug } from "@/lib/seo/noindex";
import {
  EDITORIAL_SECTION_BY_SLUG,
  getEditorialSectionBySlug,
  getEditorialSectionPath,
  getPostKicker,
  resolvePostSections,
  type EditorialSection,
} from "@/lib/editorial/taxonomy";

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
  section?: EditorialSection;
  publishedSection?: EditorialSection;
  cluster: BlogCluster;
  searchIntent: BlogSearchIntent;
  primaryQuestion: string;
  locale: BlogLocale;
  commercialTarget?: BlogCommercialTarget | null;
  recommendedOn?: readonly BlogCommercialTarget[];
  relatedArticleIds: readonly string[];
  publishedAt?: string;
  updatedAt: string;
  editorialUpdatedAt?: string;
  reviewedAt?: string;
  lastReviewedAt?: string;
  factDate?: string;
  reviewerName?: string;
  readingTime: string;
  authorName: string;
  heroAnswer: string;
  tags: readonly string[];
  wikidata?: readonly { qid: string; label?: string; url: string }[];
  keyTakeaways?: readonly string[];
  sources?: readonly BlogSource[];
  faq?: readonly BlogFaqItem[];
  media?: BlogArticleMedia;
  persona?: string;
}

const SITE_URL = "https://applin.com.br";
export const BLOG_SITE_URL = SITE_URL;
export const RSS_FEED_URL = `${SITE_URL}/feed.xml`;
export const RSS_FEED_ALTERNATE_TYPES = {
  "application/rss+xml": RSS_FEED_URL,
} as const;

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
      "Acesse nossos guias práticos e modelos gratuitos para preparar sua candidatura com clareza e autoridade.",
    ctaLabel: "Explorar guias e modelos",
    hubToolEyebrow: "Ferramenta gratuita de análise",
    hubToolTitle:
      "Quer testar a compatibilidade do seu currículo contra uma vaga real?",
    hubToolDescription:
      "Consulte nossos checklists práticos e tutoriais passo a passo para formatar seu documento.",
    hubToolLabel: "Ver checklists gratuitos",
    clearSearchAria: "Limpar busca",
    share: "Compartilhar",
    shareText: "Confira este artigo",
    copyLink: "Copiar link",
    copied: "Link copiado",
    authorAbout: "Sobre o autor",
    authorPhotoAlt: "Foto de",
    authorRole: "Editor do Applin Carreiras",
    authorBio:
      "Editor do Applin Carreiras, dedicado a orientar profissionais sobre sistemas ATS, formatação de currículos e empregabilidade no Brasil.",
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
type PostRoute = { slug: string; type?: string; section?: string; publishedSection?: string };

// Remote feeds may include incomplete historical records. Never advertise a temporary URL.
export function getPublicPostPath(post: PostRoute, locale: BlogLocale): string | undefined {
  if (post.type !== "news") return `${getBlogHubPath(locale)}/${post.slug}`;
  const { publishedSection } = resolvePostSections(post);
  return publishedSection ? `/noticias/${publishedSection}/${post.slug}` : undefined;
}

export function getBlogPostUrl(post: PostRoute & { locale: BlogLocale }): string {
  const path = getPublicPostPath(post, post.locale);
  if (!path) throw new Error(`Notícia sem editoria de publicação: ${post.slug}`);
  return path;
}

export function getAbsoluteBlogPostUrl(post: PostRoute & { locale: BlogLocale }): string {
  return `${SITE_URL}${getBlogPostUrl(post)}`;
}

export function normalizeInternalContentLink(
  href: string,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): string {
  if (!href || typeof href !== "string") return href;
  if (posts === blogPosts && /^\/noticias\/[^/?#]+\/[^/?#]+/.test(href)) return href;
  const match = /^\/(?:noticias\/(?:[^/?#]+\/)?|blog\/)([^/?#]+)\/?([?#].*)?$/.exec(href);
  if (match) {
    const [, slug, suffix = ""] = match;
    const post = posts.find((p) => p.locale === locale && p.slug === slug);
    if (post) return `${getBlogPostUrl(post)}${suffix}`;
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
export function getBlogBreadcrumb(
  post: Pick<BlogPost, "section" | "slug"> & Partial<Pick<BlogPost, "publishedSection" | "type">>,
) {
  const resolvedSection = post.publishedSection ?? post.section ?? getEditorialSectionBySlug(post.slug);
  if (!resolvedSection) {
    return post.type === "news"
      ? { label: "Notícias", href: "/noticias" }
      : { label: "Guias", href: "/" };
  }
  const section = EDITORIAL_SECTION_BY_SLUG[resolvedSection];
  return { label: section.label, href: getEditorialSectionPath(resolvedSection) };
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
  limit: number = 3,
): BlogPost[] {
  if (post.status !== "published") return [];

  // 1. Artigos explicitamente definidos em relatedArticleIds
  const manual = (post.relatedArticleIds || [])
    .filter((id, i, ids) => id !== post.articleId && ids.indexOf(id) === i)
    .map((id) => getBlogPostByArticleId(id, post.locale, posts))
    .filter((p): p is BlogPost => p?.status === "published");

  if (manual.length >= limit) {
    return manual.slice(0, limit);
  }

  // 2. Fallback automático: preencher com artigos do mesmo cluster/categoria
  const selectedIds = new Set(manual.map((p) => p.articleId));
  selectedIds.add(post.articleId);

  const clusterFallback = getPublishedBlogPosts(post.locale, posts).filter(
    (p) => p.cluster === post.cluster && !selectedIds.has(p.articleId),
  );

  const combined = [...manual, ...clusterFallback];

  // 3. Fallback secundário: se o cluster tiver menos que limit, preencher com os mais recentes publicados do locale
  if (combined.length < limit) {
    const recentFallback = getPublishedBlogPosts(post.locale, posts).filter(
      (p) =>
        !selectedIds.has(p.articleId) &&
        !combined.some((c) => c.articleId === p.articleId),
    );
    combined.push(...recentFallback);
  }

  return combined.slice(0, limit);
}
export function getRecommendedBlogPosts(
  target: BlogCommercialTarget,
  locale: BlogLocale = "pt-BR",
  posts: readonly BlogPost[] = blogPosts,
): BlogPost[] {
  if (!target) return [];
  return getPublishedBlogPosts(locale, posts)
    .filter((post) => post.recommendedOn?.includes(target))
    .slice(0, 3);
}
export function getBlogArticleOgImageUrl(
  post: Pick<BlogPost, "locale" | "slug" | "media"> &
    Partial<Pick<BlogPost, "type">>,
): string {
  const cover = post.media?.coverHorizontal;
  if (cover?.startsWith("http")) return cover;
  if (post.type === "news") return `${SITE_URL}/opengraph-image`;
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
export const MEANINGFUL_EDITORIAL_UPDATE_THRESHOLD_MS = 60 * 60 * 1000;

export function hasMeaningfulEditorialUpdate(
  publishedAt?: string,
  editorialUpdatedAt?: string,
): boolean {
  if (!publishedAt || !editorialUpdatedAt) return false;
  const publishedMs = Date.parse(publishedAt);
  const updatedMs = Date.parse(editorialUpdatedAt);
  if (Number.isNaN(publishedMs) || Number.isNaN(updatedMs)) return false;
  return updatedMs - publishedMs >= MEANINGFUL_EDITORIAL_UPDATE_THRESHOLD_MS;
}

export function buildBlogArticleMetadata(post: BlogPost): Metadata {
  const isNoindex = isNoindexSlug(post.slug);
  const published = post.status === "published";
  const canIndex = published && !isNoindex;
  const pageTitle = post.type === "news" ? post.title : post.seoTitle || post.title;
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
    title: pageTitle,
    description: post.description,
    alternates: {
      canonical: getAbsoluteBlogPostUrl(post),
      types: RSS_FEED_ALTERNATE_TYPES,
    },
    robots: buildIndexableRobots(canIndex),
    openGraph: {
      title: post.title,
      description: post.description,
      url: getAbsoluteBlogPostUrl(post),
      type: "article",
      siteName: "Applin Carreiras",
      locale: getBlogOpenGraphLocale(post.locale),
      ...(published && post.publishedAt
        ? { publishedTime: post.publishedAt }
        : {}),
      modifiedTime: post.updatedAt,
      authors: [post.authorName],
      tags: [...post.tags],
      section: getPostKicker(post),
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
