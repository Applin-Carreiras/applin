import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { getPublishedNewsPosts } from '@/lib/seo/blog';
import { fetchRemoteArticlesList } from '@/lib/editorial/articleService';
import { isNoindexSlug } from '@/lib/seo/noindex';

function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(request: Request) {
  const fortyEightHoursAgo = Date.now() - 48 * 60 * 60 * 1000;

  // 1. Busca notícias remotas da API/VPS com status publicado
  const remoteItems = await fetchRemoteArticlesList({ limit: 50, status: 'published' });
  const remoteNews = remoteItems
    .filter(
      (a) =>
        (a.type === 'news' ||
          a.slug.startsWith('noticia-') ||
          Boolean(a.sourceUri && a.sourceUri.includes('/noticias/'))) &&
        !isNoindexSlug(a.slug),
    )
    .map((a) => ({
      slug: a.slug,
      title: a.title,
      publishedAt: a.publishedAt,
    }));

  // 2. Busca notícias estáticas locais como fallback/complemento
  const localNews = getPublishedNewsPosts('pt-BR')
    .filter((a) => !isNoindexSlug(a.slug))
    .map((a) => ({
      slug: a.slug,
      title: a.title,
      publishedAt: a.publishedAt,
    }));

  // 3. Mescla com deduplicação por slug (remoto tem prioridade)
  const seenSlugs = new Set<string>();
  const combinedNews: Array<{ slug: string; title: string; publishedAt?: string }> = [];

  for (const item of remoteNews) {
    if (item.slug && !seenSlugs.has(item.slug)) {
      seenSlugs.add(item.slug);
      combinedNews.push(item);
    }
  }

  for (const item of localNews) {
    if (item.slug && !seenSlugs.has(item.slug)) {
      seenSlugs.add(item.slug);
      combinedNews.push(item);
    }
  }

  // 4. Regra Google News: artigos publicados nas últimas 48 horas
  let recentArticles = combinedNews.filter((article) => {
    if (!article.publishedAt) return false;
    const pubTime = new Date(article.publishedAt).getTime();
    return !isNaN(pubTime) && pubTime > fortyEightHoursAgo;
  });

  // Se nenhuma notícia recente foi publicada nas últimas 48h, faz fallback para as notícias mais recentes do acervo
  // para garantir que o sitemap XML nunca retorne vazio (evitando erro "Desconhecido / Não foi possível buscar" no Search Console)
  if (recentArticles.length === 0 && combinedNews.length > 0) {
    recentArticles = combinedNews.slice(0, 10);
  }

  const urls = recentArticles
    .map((article) => {
      const pubDate = new Date(article.publishedAt!).toISOString();
      return `
    <url>
      <loc>https://applin.com.br/noticias/${article.slug}</loc>
      <news:news>
        <news:publication>
          <news:name>Applin Notícias</news:name>
          <news:language>pt-BR</news:language>
        </news:publication>
        <news:publication_date>${pubDate}</news:publication_date>
        <news:title>${escapeXml(article.title)}</news:title>
      </news:news>
    </url>
  `;
    })
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">
  ${urls}
</urlset>`;

  const etag = crypto.createHash('md5').update(xml).digest('hex');
  const ifNoneMatch = request.headers.get('If-None-Match');

  if (ifNoneMatch === etag) {
    return new NextResponse(null, { status: 304 });
  }

  return new NextResponse(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=120, stale-while-revalidate=60',
      ETag: etag,
    },
  });
}
