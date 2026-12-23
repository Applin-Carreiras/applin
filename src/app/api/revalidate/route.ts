import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

const SITE_ORIGIN = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://applin.com.br").replace(/\/+$/, "");

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
}

async function purgeCloudflareEdgeCache(paths: readonly string[]): Promise<number> {
  const zoneId = (process.env.CLOUDFLARE_ZONE_ID ?? "").trim();
  const apiToken = (process.env.CLOUDFLARE_CACHE_PURGE_TOKEN ?? "").trim();
  if (!zoneId || !apiToken || paths.length === 0) return 0;

  const files = Array.from(
    new Set(
      paths
        .filter((p) => p.startsWith("/") && !p.includes("["))
        .map((p) => `${SITE_ORIGIN}${p}`),
    ),
  );
  if (files.length === 0) return 0;

  let purged = 0;
  for (let i = 0; i < files.length; i += 30) {
    const batch = files.slice(i, i + 30);
    try {
      const res = await fetch(
        `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${apiToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ files: batch }),
        },
      );
      if (res.ok) purged += batch.length;
    } catch {
      // Fail-safe: não bloqueia a revalidação ISR se o purge da borda falhar
    }
  }
  return purged;
}

export async function POST(request: NextRequest) {
  const expectedSecret = (process.env.REVALIDATION_SECRET ?? "").trim();
  if (!expectedSecret) {
    return NextResponse.json(
      { message: "Revalidação não configurada" },
      { status: 500 },
    );
  }
  const secret =
    request.nextUrl.searchParams.get("secret") ||
    request.headers.get("x-revalidate-secret") ||
    "";
  if (!safeEqual(secret, expectedSecret)) {
    return NextResponse.json(
      { message: "Invalid revalidation secret" },
      { status: 401 },
    );
  }
  try {
    const body = (await request.json().catch(() => ({}))) as {
      tag?: string;
      tags?: string[];
      path?: string;
    };
    const tag = request.nextUrl.searchParams.get("tag") || body.tag;
    const tags = Array.isArray(body.tags) ? body.tags : tag ? [tag] : [];
    const path = request.nextUrl.searchParams.get("path") || body.path;

    if (tags.length === 0 && !path) {
      return NextResponse.json(
        { message: "Missing tag or path parameter for revalidation" },
        { status: 400 },
      );
    }

    const revalidated: { tag?: string; tags?: string[]; path?: string; edgePurged?: number } = {};
    const edgePaths = new Set<string>();
    const markRevalidate = (p: string, type?: "page" | "layout") => {
      if (type) {
        revalidatePath(p, type);
      } else {
        revalidatePath(p);
        edgePaths.add(p);
      }
    };

    if (tags.length > 0) {
      for (const t of tags) {
        revalidateTag(t, "default");
      }
      revalidated.tags = tags;
      if (tags.length === 1) {
        revalidated.tag = tags[0];
      }
    }

    if (path) {
      markRevalidate(path);
      revalidated.path = path;
      if (path.startsWith("/noticias/")) {
        markRevalidate("/");
        markRevalidate("/[section]", "page");
        markRevalidate("/noticias");
        markRevalidate("/feed.xml");
        markRevalidate("/news-sitemap.xml");
        markRevalidate("/sitemap-news.xml");
        markRevalidate("/sitemap-noticias.xml");
        markRevalidate("/sitemap.xml");
      } else if (path.startsWith("/blog/")) {
        markRevalidate("/");
        markRevalidate("/blog");
        markRevalidate("/sitemap-blog.xml");
        markRevalidate("/sitemap.xml");
      } else if (path.startsWith("/web-stories/")) {
        markRevalidate("/");
        markRevalidate("/[section]", "page");
        markRevalidate("/web-stories");
      } else if (path === "/videos") {
        markRevalidate("/videos");
      } else if (path === "/podcasts") {
        markRevalidate("/podcasts");
      } else if (path === "/indicadores") {
        markRevalidate("/indicadores/[slug]", "page");
      }
    }

    if (tags.includes("dados-gold") || tags.includes("indicators-feed")) {
      markRevalidate("/indicadores");
      markRevalidate("/indicadores/[slug]", "page");
    }

    if (tags.includes("sitemap-news") || tags.includes("news-feed")) {
      markRevalidate("/");
      markRevalidate("/[section]", "page");
      markRevalidate("/noticias");
      markRevalidate("/feed.xml");
      markRevalidate("/news-sitemap.xml");
      markRevalidate("/sitemap-news.xml");
      markRevalidate("/sitemap-noticias.xml");
      markRevalidate("/sitemap.xml");
    }

    if (tags.includes("blog-feed")) {
      markRevalidate("/");
      markRevalidate("/blog");
      markRevalidate("/sitemap-blog.xml");
    }

    if (tags.includes("most-read")) {
      markRevalidate("/");
    }

    if (tags.includes("podcast-feed")) {
      markRevalidate("/");
      markRevalidate("/podcasts");
    }

    if (tags.includes("web-stories-feed")) {
      markRevalidate("/");
      markRevalidate("/[section]", "page");
      markRevalidate("/web-stories");
      markRevalidate("/sitemap.xml");
    }

    if (tags.includes("profissoes-data")) {
      markRevalidate("/");
      markRevalidate("/profissoes");
      markRevalidate("/profissoes/[slug]", "page");
      markRevalidate("/sitemap-profissoes.xml");
      markRevalidate("/ferramentas/consulta-cbo");
      markRevalidate("/ferramentas/comparador-profissoes");
    }

    const edgePurged = await purgeCloudflareEdgeCache(Array.from(edgePaths));
    if (edgePurged > 0) {
      revalidated.edgePurged = edgePurged;
    }

    return NextResponse.json({
      revalidated: true,
      now: Date.now(),
      ...revalidated,
    });
  } catch (error) {
    return NextResponse.json(
      { message: "Error revalidating", error: (error as Error).message },
      { status: 500 },
    );
  }
}
