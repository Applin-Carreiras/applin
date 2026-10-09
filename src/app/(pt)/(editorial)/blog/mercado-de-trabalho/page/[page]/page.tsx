import type { Metadata } from "next";
import {
  BlogHubPaginatedPage,
  buildBlogEditorialHubPaginatedMetadata,
  getBlogHubPosts,
} from "@/app/(pt)/(editorial)/blog/HubRouteViews";
import { paginateItems, POSTS_PER_PAGE_HUB } from "@/lib/editorial/pagination";

export const revalidate = 3600;

export async function generateStaticParams(): Promise<Array<{ page: string }>> {
  const posts = getBlogHubPosts("mercado-de-trabalho");
  const { totalPages } = paginateItems(posts, 1, POSTS_PER_PAGE_HUB);
  const params: Array<{ page: string }> = [];
  for (let i = 2; i <= totalPages; i++) {
    params.push({ page: String(i) });
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ page: string }>;
}): Promise<Metadata> {
  const { page } = await params;
  const pageNum = parseInt(page, 10);
  if (isNaN(pageNum) || pageNum < 1) return {};
  return buildBlogEditorialHubPaginatedMetadata("mercado-de-trabalho", pageNum);
}

export default async function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page } = await params;
  return <BlogHubPaginatedPage id="mercado-de-trabalho" page={parseInt(page, 10)} />;
}
