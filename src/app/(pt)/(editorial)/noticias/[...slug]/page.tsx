import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlogArticleRoute, buildBlogArticleRouteMetadata } from "@/app/(pt)/(editorial)/blog/BlogRouteViews";
import { isEditorialSection } from "@/lib/editorial/taxonomy";
import { getBlogPostBySlug, getBlogPostUrl } from "@/lib/seo/blog";
import { permanentRedirect } from "next/navigation";

type Props = { params: Promise<{ slug: string[] }> };
export const dynamicParams = true;
export const revalidate = 86400;

async function resolve(params: Props["params"]) {
  const { slug: parts } = await params;
  if (parts.length === 1) return { articleSlug: parts[0], requestedSection: undefined };
  if (parts.length === 2 && isEditorialSection(parts[0])) return { articleSlug: parts[1], requestedSection: parts[0] };
  notFound();
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { articleSlug } = await resolve(params);
  return buildBlogArticleRouteMetadata("pt-BR", articleSlug);
}

export default async function NewsRoute({ params }: Props) {
  const { articleSlug, requestedSection } = await resolve(params);
  const post = getBlogPostBySlug("pt-BR", articleSlug);
  if (post?.type === "news" && !requestedSection) permanentRedirect(getBlogPostUrl(post));
  return <BlogArticleRoute locale="pt-BR" slug={articleSlug as never} expectedType="news" requestedSection={requestedSection} />;
}
