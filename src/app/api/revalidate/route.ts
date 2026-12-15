import { timingSafeEqual } from "node:crypto";
import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return bufA.length === bufB.length && timingSafeEqual(bufA, bufB);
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

    const revalidated: { tag?: string; tags?: string[]; path?: string } = {};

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
      revalidatePath(path);
      revalidated.path = path;
      if (path.startsWith("/noticias/")) {
        revalidatePath("/");
        revalidatePath("/[section]", "page");
        revalidatePath("/noticias");
        revalidatePath("/feed.xml");
        revalidatePath("/news-sitemap.xml");
        revalidatePath("/sitemap-news.xml");
        revalidatePath("/sitemap-noticias.xml");
        revalidatePath("/sitemap.xml");
      } else if (path.startsWith("/blog/")) {
        revalidatePath("/blog");
      } else if (path.startsWith("/web-stories/")) {
        revalidatePath("/");
        revalidatePath("/[section]", "page");
        revalidatePath("/web-stories");
      } else if (path === "/videos") {
        revalidatePath("/videos");
      } else if (path === "/podcasts") {
        revalidatePath("/podcasts");
      } else if (path === "/indicadores") {
        revalidatePath("/indicadores/[slug]", "page");
      }
    }

    if (tags.includes("dados-gold") || tags.includes("indicators-feed")) {
      revalidatePath("/indicadores");
      revalidatePath("/indicadores/[slug]", "page");
    }

    if (tags.includes("sitemap-news") || tags.includes("news-feed")) {
      revalidatePath("/");
      revalidatePath("/[section]", "page");
      revalidatePath("/noticias");
      revalidatePath("/feed.xml");
      revalidatePath("/news-sitemap.xml");
      revalidatePath("/sitemap-news.xml");
      revalidatePath("/sitemap-noticias.xml");
      revalidatePath("/sitemap.xml");
    }

    if (tags.includes("blog-feed")) {
      revalidatePath("/blog");
    }

    if (tags.includes("most-read")) {
      revalidatePath("/");
    }

    if (tags.includes("podcast-feed")) {
      revalidatePath("/");
      revalidatePath("/podcasts");
    }

    if (tags.includes("web-stories-feed")) {
      revalidatePath("/");
      revalidatePath("/[section]", "page");
      revalidatePath("/web-stories");
      revalidatePath("/sitemap.xml");
    }

    if (tags.includes("profissoes-data")) {
      revalidatePath("/");
      revalidatePath("/profissoes");
      revalidatePath("/profissoes/[slug]", "page");
      revalidatePath("/sitemap-profissoes.xml");
      revalidatePath("/ferramentas/consulta-cbo");
      revalidatePath("/ferramentas/comparador-profissoes");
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
