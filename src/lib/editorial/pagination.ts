import type { Metadata } from "next";
import { BLOG_SITE_URL, buildIndexableRobots, RSS_FEED_ALTERNATE_TYPES } from "@/lib/seo/blog";

export const POSTS_PER_PAGE_RECENTES = 12;
export const POSTS_PER_PAGE_HUB = 8;
export const POSTS_PER_PAGE_AUTHOR = 12;

export interface PaginatedResult<T> {
  items: T[];
  totalPages: number;
  currentPage: number;
  totalItems: number;
}

export function paginateItems<T>(
  items: readonly T[],
  page: number,
  pageSize: number
): PaginatedResult<T> {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.max(1, Math.min(page, totalPages));
  const startIndex = (safePage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return {
    items: items.slice(startIndex, endIndex),
    totalPages,
    currentPage: safePage,
    totalItems,
  };
}

export function buildPaginatedMetadata({
  title,
  description,
  canonicalPath,
  page,
  totalPages,
}: {
  title: string;
  description: string;
  canonicalPath: string;
  page: number;
  totalPages: number;
}): Metadata {
  const pageSuffix = page > 1 ? ` — Página ${page} de ${totalPages}` : "";
  const pageTitle = `${title}${pageSuffix} | Blog Applin`;
  const canonicalUrl = `${BLOG_SITE_URL}${canonicalPath}`;

  return {
    metadataBase: new URL(BLOG_SITE_URL),
    title: pageTitle,
    description,
    alternates: {
      canonical: canonicalUrl,
      types: RSS_FEED_ALTERNATE_TYPES,
    },
    robots: buildIndexableRobots(true),
    openGraph: {
      title: pageTitle,
      description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin",
      locale: "pt_BR",
      images: [
        {
          url: `${BLOG_SITE_URL}/opengraph-image`,
          width: 1200,
          height: 630,
          alt: pageTitle,
        },
      ],
    },
  };
}
