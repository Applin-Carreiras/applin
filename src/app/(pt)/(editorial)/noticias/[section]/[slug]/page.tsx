import type { Metadata } from "next";
import {
  BlogArticleRoute,
  buildBlogArticleRouteMetadata,
} from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import { EDITORIAL_SECTION_BY_SLUG, getEditorialSectionBySlug, type EditorialSection } from "@/lib/editorial/taxonomy";
import { getPublishedNewsPosts, type BlogPostSlug } from "@/lib/seo/blog";
import { notFound } from "next/navigation";

type Params = { section: EditorialSection; slug: BlogPostSlug };

export const dynamicParams = true;
export const revalidate = 86400;

export function generateStaticParams(): Params[] {
  return getPublishedNewsPosts("pt-BR")
    .map((post) => {
      const section = post.publishedSection ?? post.section ?? getEditorialSectionBySlug(post.slug);
      return section ? { section, slug: post.slug as BlogPostSlug } : null;
    })
    .filter((value): value is Params => value !== null);
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  return buildBlogArticleRouteMetadata("pt-BR", slug);
}

export default async function NewsArticleBySectionPage({ params }: { params: Promise<Params> }) {
  const { section, slug } = await params;
  if (!EDITORIAL_SECTION_BY_SLUG[section]) notFound();
  return <BlogArticleRoute locale="pt-BR" slug={slug} expectedType="news" requestedSection={section} />;
}
