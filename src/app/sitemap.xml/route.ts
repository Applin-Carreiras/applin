import { NextResponse } from "next/server";
import { SITEMAP_INDEX_PATHS, renderSitemapIndexXml } from "@/lib/seo/sitemaps";

export const revalidate = 3600;

export async function GET(): Promise<NextResponse> {
  const xml = renderSitemapIndexXml(SITEMAP_INDEX_PATHS);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
