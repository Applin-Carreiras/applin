/**
 * Fonte única de verdade para roteamento, revalidação ISR e IndexNow
 * nos scripts da esteira editorial (artigos, guias e notícias).
 */

export function normalizeArticleType(type) {
  if (type === 'news' || type === 'guide' || type === 'article') {
    return type;
  }
  return 'guide';
}

export function getArticlePublicPath(slug, type) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  return type === 'news' ? `/noticias/${cleanSlug}` : `/blog/${cleanSlug}`;
}

export function getRevalidatePayload(slug, type) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const path = getArticlePublicPath(cleanSlug, type);

  if (type === 'news') {
    return {
      path,
      tags: ['news-feed', 'sitemap-news', 'blog-feed', `blog-post-${cleanSlug}`],
    };
  }

  return {
    path,
    tags: ['blog-feed', `blog-post-${cleanSlug}`],
  };
}

export function getIndexNowPaths(slug, type) {
  const cleanSlug = String(slug || '').trim().toLowerCase();
  const path = getArticlePublicPath(cleanSlug, type);

  if (type === 'news') {
    return [path, '/noticias', '/news-sitemap.xml', '/feed.xml', '/sitemap.xml'];
  }

  return [path, '/blog', '/feed.xml', '/sitemap.xml'];
}
