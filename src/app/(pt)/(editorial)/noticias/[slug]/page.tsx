import type { Metadata } from "next";
import {
  BlogArticleRoute,
  buildBlogArticleRouteMetadata,
  getNewsArticleStaticParams,
} from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import type { BlogPostSlug } from "@/lib/seo/blog";

type NewsArticleParams = {
  slug: BlogPostSlug;
};

interface NewsArticlePageProps {
  params: Promise<NewsArticleParams>;
}

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams() {
  return getNewsArticleStaticParams("pt-BR");
}

export async function generateMetadata({ params }: NewsArticlePageProps): Promise<Metadata> {
  const { slug } = await params;
  return buildBlogArticleRouteMetadata("pt-BR", slug);
}

export default async function NewsArticlePage({ params }: NewsArticlePageProps) {
  const { slug } = await params;
  return <BlogArticleRoute locale="pt-BR" slug={slug} expectedType="news" />;
}
