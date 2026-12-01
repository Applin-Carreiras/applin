import { NextResponse } from "next/server";
import crypto from "crypto";
import { Feed } from "feed";
import { fetchRemoteArticlesList } from "@/lib/editorial/articleService";
import { getBlogPostUrl, getPublishedBlogPosts } from "@/lib/seo/blog";
import { getEditorialSectionBySlug } from "@/lib/editorial/taxonomy";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

/**
 * Remove caracteres de controle proibidos na especificação XML 1.0
 * (mantém apenas \t, \n e \r).
 */
function sanitizeXmlText(text?: string | null): string {
  if (!text) return "";
  return text.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, "").trim();
}

/**
 * Sanitiza a descrição/resumo de tags perigosas (scripts, iframes)
 * antes da inserção no feed.
 */
function sanitizeDescription(raw?: string | null): string {
  if (!raw) return "";
  const cleaned = sanitizeXmlText(raw);
  return cleaned
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "");
}

/**
 * Normaliza URLs de mídia garantindo protocolo HTTPS absoluto.
 */
function toAbsoluteMediaUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }
  const cleanPath = url.startsWith("/") ? url : `/${url}`;
  return `${SITE_URL}${cleanPath}`;
}

export async function GET(request: Request): Promise<NextResponse> {
  try {
    const now = new Date();
    const seenSlugs = new Set<string>();

    // 1. Consulta artigos publicados da API remota na VPS (com cache ISR)
    const remoteArticles = await fetchRemoteArticlesList({
      limit: 50,
      status: "published",
    });

    let latestDate = new Date(0);

    const feed = new Feed({
      title: "Blog Applin Carreiras",
      description:
        "Guias práticos sobre currículo ATS, mercado de trabalho e carreira",
      id: `${SITE_URL}/blog`,
      link: `${SITE_URL}/blog`,
      language: "pt-BR",
      favicon: `${SITE_URL}/favicon.ico`,
      copyright: `Todos os direitos reservados ${now.getFullYear()}, Applin Carreiras`,
      updated: now,
      generator: "Applin Editorial Engine",
      feed: `${SITE_URL}/feed.xml`,
      author: {
        name: "Genildo Burgos",
        link: `${SITE_URL}/autor/genildo-burgos`,
      },
    });

    if (remoteArticles.length > 0) {
      for (const art of remoteArticles) {
        if (!art.title || !art.title.trim()) continue;
        if (!art.slug || seenSlugs.has(art.slug)) continue;

        const pubDate = art.publishedAt ? new Date(art.publishedAt) : new Date();
        // Não expor artigos com agendamento futuro
        if (pubDate > now) continue;

        seenSlugs.add(art.slug);
        if (pubDate > latestDate) latestDate = pubDate;

        const articleUrl = `${SITE_URL}${getBlogPostUrl({
          locale: "pt-BR",
          slug: art.slug,
          type: art.type === "news" ? "news" : undefined,
          section: getEditorialSectionBySlug(art.publishedSection || art.section || ""),
          publishedSection: getEditorialSectionBySlug(art.publishedSection || ""),
        })}`;
        const description = sanitizeDescription(
          art.description || art.excerpt || art.title,
        );
        const imageUrl = toAbsoluteMediaUrl(art.media?.coverHorizontal);

        feed.addItem({
          title: sanitizeXmlText(art.title),
          id: articleUrl,
          link: articleUrl,
          description,
          date: pubDate,
          category: [
            {
              name: sanitizeXmlText(
                art.category || art.cluster || "Carreira",
              ),
            },
          ],
          author: [
            {
              name: sanitizeXmlText(art.authorName || "Genildo Burgos"),
              link: `${SITE_URL}/autor/genildo-burgos`,
            },
          ],
          ...(imageUrl ? { image: imageUrl } : {}),
        });
      }
    } else {
      // Fallback de resiliência caso a API remota esteja temporariamente inacessível
      const localPosts = getPublishedBlogPosts("pt-BR");
      for (const post of localPosts.slice(0, 50)) {
        if (!post.title || !post.title.trim()) continue;
        if (!post.slug || seenSlugs.has(post.slug)) continue;

        const pubDate = post.publishedAt
          ? new Date(post.publishedAt)
          : new Date();
        if (pubDate > now) continue;

        seenSlugs.add(post.slug);
        if (pubDate > latestDate) latestDate = pubDate;

        const articleUrl = `${SITE_URL}${getBlogPostUrl(post)}`;
        const description = sanitizeDescription(
          post.excerpt || post.description || post.title,
        );
        const imageUrl = toAbsoluteMediaUrl(post.media?.coverHorizontal);

        feed.addItem({
          title: sanitizeXmlText(post.title),
          id: articleUrl,
          link: articleUrl,
          description,
          date: pubDate,
          category: [
            {
              name: sanitizeXmlText(
                post.category || post.cluster || "Carreira",
              ),
            },
          ],
          author: [
            {
              name: sanitizeXmlText(post.authorName || "Genildo Burgos"),
              link: `${SITE_URL}/autor/genildo-burgos`,
            },
          ],
          ...(imageUrl ? { image: imageUrl } : {}),
        });
      }
    }

    if (latestDate.getTime() > 0) {
      feed.options.updated = latestDate;
    }

    const xml = feed.rss2();
    const etag = crypto.createHash("md5").update(xml).digest("hex");
    const ifNoneMatch = request.headers.get("if-none-match");

    if (ifNoneMatch === etag) {
      return new NextResponse(null, { status: 304 });
    }

    return new NextResponse(xml, {
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Cache-Control":
          "public, max-age=300, stale-while-revalidate=86400",
        ETag: etag,
      },
    });
  } catch (err: unknown) {
    if (
      typeof err === "object" &&
      err !== null &&
      "digest" in err &&
      (err as { digest?: string }).digest === "DYNAMIC_SERVER_USAGE"
    ) {
      throw err;
    }
    console.error("[feed.xml] Falha crítica ao gerar feed RSS:", err);
    const errorXml = `<?xml version="1.0" encoding="UTF-8"?>\n<error>\n  <message>Feed temporariamente indisponível. Tente novamente em instantes.</message>\n</error>`;
    return new NextResponse(errorXml, {
      status: 503,
      headers: {
        "Content-Type": "application/xml; charset=utf-8",
        "Retry-After": "120",
      },
    });
  }
}
