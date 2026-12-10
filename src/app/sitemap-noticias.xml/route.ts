import { NextResponse } from "next/server";
import { getNewsSitemapEntries, renderUrlSetXml } from "@/lib/seo/sitemaps";

export const revalidate = 3600;

export async function GET(): Promise<NextResponse> {
  const entries = await getNewsSitemapEntries();
  const xml = renderUrlSetXml(entries);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=60, s-maxage=3600",
    },
  });
}
