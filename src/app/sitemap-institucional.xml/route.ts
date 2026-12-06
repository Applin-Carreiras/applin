import { NextResponse } from "next/server";
import { getInstitutionalSitemapEntries, renderUrlSetXml } from "@/lib/seo/sitemaps";

export const revalidate = 3600;

export async function GET(): Promise<NextResponse> {
  const entries = await getInstitutionalSitemapEntries();
  const xml = renderUrlSetXml(entries);
  return new NextResponse(xml, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
