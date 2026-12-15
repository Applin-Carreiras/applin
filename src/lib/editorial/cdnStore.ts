import { createHash } from "node:crypto";
import {
  CDN_BASE_URL,
  S3_BUCKET_NAME,
  deleteS3Object,
  getS3JsonObject,
  putS3JsonObject,
} from "../aws/s3.ts";
import type { EditorialBlock } from "./editorial-ast.ts";
import type { WebStorySlide } from "./webStories.ts";
import { resolvePostSections, type EditorialSection } from "./taxonomy.ts";

export const EDITORIAL_CDN_INDEX_KEY = "editorial/index.json";
export const EDITORIAL_CDN_PUBLISHED_PREFIX = "editorial/published";
export const EDITORIAL_CDN_REVISIONS_PREFIX = "editorial/revisions";
export const EDITORIAL_CDN_DRAFTS_PREFIX = "editorial/drafts";
export const EDITORIAL_CDN_INBOX_PREFIX = "editorial/inbox";

export const IMMUTABLE_CACHE_CONTROL = "public, max-age=31536000, immutable";
export const INDEX_CACHE_CONTROL =
  "public, max-age=30, s-maxage=30, stale-while-revalidate=120";
export const PRIVATE_CACHE_CONTROL = "private, no-store, max-age=0";

export interface EditorialCdnIndexEntry {
  id: string;
  slug: string;
  type: "article" | "guide" | "news";
  status: "published";
  section?: EditorialSection;
  publishedSection?: EditorialSection;
  cluster: string;
  category: string;
  title: string;
  seoTitle?: string;
  description?: string;
  excerpt?: string;
  authorName?: string;
  publishedAt?: string;
  updatedAt: string;
  editorialUpdatedAt?: string;
  reviewedAt?: string;
  media?: {
    coverHorizontal?: string;
    coverLandscape43?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
  tags?: string[];
  wikidata?: Array<{ qid: string; label?: string; url: string }>;
  relatedArticleIds?: string[];
  outboundLinks: string[];
  contentHash: string;
  payloadPath: string;
}

export interface EditorialCdnIndex {
  schemaVersion: 1;
  generatedAt: string;
  totalCount: number;
  items: EditorialCdnIndexEntry[];
}

export interface EditorialCdnArticlePayload {
  schemaVersion: 1;
  contentHash: string;
  articleId?: string;
  id?: string;
  slug: string;
  title: string;
  seoTitle?: string;
  locale?: string;
  status: string;
  type?: string;
  section?: EditorialSection;
  publishedSection?: EditorialSection;
  category?: string;
  cluster?: string;
  description?: string;
  excerpt?: string;
  heroAnswer?: string;
  primaryQuestion?: string;
  primaryTopicId?: string;
  primaryKeyword?: string;
  authorName?: string;
  reviewerName?: string;
  publishedAt?: string;
  updatedAt?: string;
  editorialUpdatedAt?: string;
  reviewedAt?: string;
  factDate?: string;
  readingTime?: string;
  tags?: string[];
  wikidata?: Array<{ qid: string; label?: string; url: string }>;
  relatedArticleIds?: string[];
  outboundLinks?: string[];
  keyTakeaways?: string[];
  sources?: Array<{
    title: string;
    url: string;
    publisher?: string;
    accessedAt?: string;
    isPrimary?: boolean;
  }>;
  faq?: Array<{ question: string; answer: string }>;
  media?: {
    coverHorizontal?: string;
    coverLandscape43?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
    photographer?: string;
    provider?: string;
    sourcePageUrl?: string;
  };
  commercialTarget?: string;
  recommendedOn?: string[];
  searchIntent?: string;
  persona?: string;
  contentBlocks?: EditorialBlock[];
}

const INTERNAL_LINK_REGEX =
  /\]\((\/(?:blog|noticias|ferramentas|indicadores|podcasts|autor|temas)[^)\s#?]*)/g;

/**
 * Calcula hash SHA-256 curto (8 caracteres hex) determinístico para versionamento imutável.
 */
export function computeContentHash(payload: unknown): string {
  const canonical = JSON.stringify(payload);
  return createHash("sha256").update(canonical).digest("hex").slice(0, 8);
}

/**
 * Extrai todos os caminhos internos apontados dentro dos blocos AST do artigo.
 */
export function extractOutboundLinks(blocks?: EditorialBlock[]): string[] {
  if (!Array.isArray(blocks) || blocks.length === 0) return [];
  const links = new Set<string>();
  const serialized = JSON.stringify(blocks);

  for (const match of serialized.matchAll(INTERNAL_LINK_REGEX)) {
    const cleanPath = match[1]?.replace(/\/+$/, "");
    if (cleanPath) links.add(cleanPath);
  }

  return Array.from(links).sort();
}

function normalizeArticleType(
  rawType?: string
): EditorialCdnIndexEntry["type"] {
  if (rawType === "news" || rawType === "guide" || rawType === "article") {
    return rawType;
  }
  return "article";
}

/**
 * Busca o catálogo mestre editorial publicado na CDN (ISR de 1h + invalidação sob demanda via tags).
 */
export async function fetchCdnEditorialIndex(options?: {
  skipCache?: boolean;
}): Promise<EditorialCdnIndex | null> {
  const url = `${CDN_BASE_URL}/${EDITORIAL_CDN_INDEX_KEY}`;
  try {
    const fetchOptions: RequestInit = {
      method: "GET",
      signal: AbortSignal.timeout(2000),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 3600,
              tags: ["blog-feed", "news-feed", "sitemap-news"],
            },
          }),
    };

    const res = await fetch(url, fetchOptions);
    if (!res.ok) return null;

    const parsed = (await res.json()) as EditorialCdnIndex;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Resolve e busca um artigo publicado na CDN pelo slug usando o payload imutável com hash.
 */
export async function fetchCdnArticleBySlug(
  slug: string,
  options?: { skipCache?: boolean }
): Promise<EditorialCdnArticlePayload | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  const index = await fetchCdnEditorialIndex(options);
  const entry = index?.items.find((item) => item.slug === cleanSlug);
  if (!entry?.payloadPath) return null;

  const payloadUrl = `${CDN_BASE_URL}/${entry.payloadPath.replace(/^\/+/, "")}`;
  try {
    const fetchOptions: RequestInit = {
      method: "GET",
      signal: AbortSignal.timeout(2500),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 31536000,
              tags: [`article-${cleanSlug}`],
            },
          }),
    };

    const res = await fetch(payloadUrl, fetchOptions);
    if (!res.ok) return null;

    return (await res.json()) as EditorialCdnArticlePayload;
  } catch {
    return null;
  }
}

function isPreconditionFailedError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as {
    name?: string;
    Code?: string;
    $metadata?: { httpStatusCode?: number };
  };
  return (
    err.name === "PreconditionFailed" ||
    err.Code === "PreconditionFailed" ||
    err.$metadata?.httpStatusCode === 412
  );
}

/**
 * Atualiza `editorial/index.json` no S3 usando escrita condicional (If-Match ETag)
 * com retry automático para impedir perda de dados sob concorrência.
 */
export async function updateEditorialIndexWithRetry(
  mutator: (current: EditorialCdnIndex) => EditorialCdnIndex,
  options?: { bucket?: string; maxRetries?: number }
): Promise<EditorialCdnIndex> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const maxRetries = options?.maxRetries ?? 5;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const existing = await getS3JsonObject<EditorialCdnIndex>(
      EDITORIAL_CDN_INDEX_KEY,
      bucket
    );
    const baseIndex: EditorialCdnIndex = existing?.data ?? {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      totalCount: 0,
      items: [],
    };

    const nextIndex = mutator(baseIndex);
    nextIndex.schemaVersion = 1;
    nextIndex.generatedAt = new Date().toISOString();
    nextIndex.totalCount = nextIndex.items.length;

    try {
      await putS3JsonObject(EDITORIAL_CDN_INDEX_KEY, nextIndex, {
        bucket,
        cacheControl: INDEX_CACHE_CONTROL,
        ...(existing?.etag ? { ifMatch: existing.etag } : {}),
      });
      return nextIndex;
    } catch (error) {
      if (isPreconditionFailedError(error) && attempt < maxRetries - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new Error(
    "Falha ao atualizar editorial/index.json no S3 após múltiplas tentativas concorrentes."
  );
}

/**
 * Purga URLs específicas na Cloudflare caso as credenciais estejam configuradas.
 * Opera como no-op seguro quando ainda não há token configurado.
 */
export async function purgeCloudflareUrls(urls: string[]): Promise<boolean> {
  const zoneId = process.env.CLOUDFLARE_ZONE_ID?.trim();
  const apiToken = process.env.CLOUDFLARE_API_TOKEN?.trim();
  if (!zoneId || !apiToken || urls.length === 0) {
    return false;
  }

  try {
    const res = await fetch(
      `https://api.cloudflare.com/client/v4/zones/${zoneId}/purge_cache`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ files: urls }),
        signal: AbortSignal.timeout(4000),
      }
    );
    return res.ok;
  } catch {
    return false;
  }
}

export interface PublishArticleToCdnResult {
  contentHash: string;
  payloadPath: string;
  revisionPath?: string;
  indexUpdated: boolean;
  cloudflarePurged: boolean;
}

/**
 * Projeta um artigo/notícia publicado no S3 + CDN com:
 * 1) Snapshot de auditoria em `editorial/revisions/<slug>/<timestamp>.json`
 * 2) Payload imutável em `editorial/published/<slug>.<hash8>.json`
 * 3) Atualização atômica (If-Match ETag) de `editorial/index.json`
 */
export async function publishArticleToCdn(
  article: Omit<EditorialCdnArticlePayload, "schemaVersion" | "contentHash">,
  options?: {
    bucket?: string;
    saveRevision?: boolean;
    purgeCloudflare?: boolean;
  }
): Promise<PublishArticleToCdnResult> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const cleanSlug = article.slug.trim().toLowerCase();
  const now = new Date().toISOString();
  const outboundLinks = extractOutboundLinks(article.contentBlocks);

  const { publishedSection } = resolvePostSections(article);
  if (article.type === "news" && !publishedSection) {
    throw new Error(`Notícia sem editoria de publicação: ${article.slug}`);
  }
  const hashablePayload = {
    ...article,
    ...(article.type === "news" ? { publishedSection } : {}),
    slug: cleanSlug,
    status: "published",
    outboundLinks,
  };
  const contentHash = computeContentHash(hashablePayload);
  const payloadPath = `${EDITORIAL_CDN_PUBLISHED_PREFIX}/${cleanSlug}.${contentHash}.json`;

  const fullPayload: EditorialCdnArticlePayload = {
    schemaVersion: 1,
    contentHash,
    ...hashablePayload,
    updatedAt: article.updatedAt || now,
  };

  let revisionPath: string | undefined;
  if (options?.saveRevision !== false) {
    const safeTs = now.replace(/[:.]/g, "-");
    revisionPath = `${EDITORIAL_CDN_REVISIONS_PREFIX}/${cleanSlug}/${safeTs}.json`;
    await putS3JsonObject(revisionPath, fullPayload, {
      bucket,
      cacheControl: PRIVATE_CACHE_CONTROL,
    });
  }

  await putS3JsonObject(payloadPath, fullPayload, {
    bucket,
    cacheControl: IMMUTABLE_CACHE_CONTROL,
  });

  const entry: EditorialCdnIndexEntry = {
    id: article.articleId || article.id || cleanSlug,
    slug: cleanSlug,
    type: normalizeArticleType(article.type),
    ...(article.section ? { section: article.section } : {}),
    ...(hashablePayload.publishedSection ? { publishedSection: hashablePayload.publishedSection } : {}),
    status: "published",
    cluster: (article.cluster || "carreira").trim().toLowerCase(),
    category: article.category || "Carreira & Nichos",
    title: article.title,
    ...(article.seoTitle ? { seoTitle: article.seoTitle } : {}),
    ...(article.description ? { description: article.description } : {}),
    ...(article.excerpt ? { excerpt: article.excerpt } : {}),
    ...(article.authorName ? { authorName: article.authorName } : {}),
    ...(article.publishedAt ? { publishedAt: article.publishedAt } : {}),
    updatedAt: fullPayload.updatedAt || now,
    ...(article.reviewedAt ? { reviewedAt: article.reviewedAt } : {}),
    ...(article.media ? { media: article.media } : {}),
    ...(article.tags ? { tags: article.tags } : {}),
    ...(article.relatedArticleIds
      ? { relatedArticleIds: article.relatedArticleIds }
      : {}),
    outboundLinks,
    contentHash,
    payloadPath,
  };

  let previousPayloadPath: string | undefined;
  await updateEditorialIndexWithRetry(
    (current) => {
      const existingEntry = current.items.find((i) => i.slug === cleanSlug);
      const originalSection = existingEntry?.publishedSection ?? existingEntry?.section;
      if (existingEntry?.type === "news" && entry.type === "news" && originalSection && originalSection !== entry.publishedSection) {
        throw new Error(`A editoria de publicação de '${cleanSlug}' já é '${originalSection}'.`);
      }
      if (existingEntry && existingEntry.payloadPath !== payloadPath) {
        previousPayloadPath = existingEntry.payloadPath;
      }
      const filtered = current.items.filter((i) => i.slug !== cleanSlug);
      filtered.push(entry);
      filtered.sort((a, b) => {
        const dateA = Date.parse(a.publishedAt || a.updatedAt) || 0;
        const dateB = Date.parse(b.publishedAt || b.updatedAt) || 0;
        return dateB - dateA;
      });
      return { ...current, items: filtered };
    },
    { bucket }
  );

  // Remove versão imutável anterior após o index já apontar para o novo hash
  if (previousPayloadPath) {
    await deleteS3Object(previousPayloadPath, bucket).catch(() => {});
  }

  const cloudflarePurged =
    options?.purgeCloudflare !== false
      ? await purgeCloudflareUrls([
          `${CDN_BASE_URL}/${EDITORIAL_CDN_INDEX_KEY}`,
        ])
      : false;

  return {
    contentHash,
    payloadPath,
    revisionPath,
    indexUpdated: true,
    cloudflarePurged,
  };
}

/**
 * Remove um artigo/notícia da CDN pública e retorna slugs que ainda apontavam para ele.
 */
export async function removeArticleFromCdn(
  slug: string,
  options?: { bucket?: string; purgeCloudflare?: boolean }
): Promise<{ removed: boolean; inboundBacklinks: string[] }> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const cleanSlug = slug.trim().toLowerCase();

  let removedPayloadPath: string | undefined;
  const inboundBacklinks: string[] = [];

  await updateEditorialIndexWithRetry(
    (current) => {
      const target = current.items.find((i) => i.slug === cleanSlug);
      if (target) {
        removedPayloadPath = target.payloadPath;
      }

      for (const item of current.items) {
        if (item.slug === cleanSlug) continue;
        const pointsToTarget = item.outboundLinks?.some(
          (link) =>
            link === `/blog/${cleanSlug}` || link === `/noticias/${cleanSlug}`
        );
        if (pointsToTarget) {
          inboundBacklinks.push(item.slug);
        }
      }

      return {
        ...current,
        items: current.items.filter((i) => i.slug !== cleanSlug),
      };
    },
    { bucket }
  );

  if (removedPayloadPath) {
    await deleteS3Object(removedPayloadPath, bucket).catch(() => {});
  }

  if (options?.purgeCloudflare !== false) {
    await purgeCloudflareUrls([
      `${CDN_BASE_URL}/${EDITORIAL_CDN_INDEX_KEY}`,
    ]);
  }

  return {
    removed: Boolean(removedPayloadPath),
    inboundBacklinks,
  };
}

// ============================================================================
// Mais Lidas (dados/most-read.json) & Web Stories (web-stories/) na CDN S3
// ============================================================================

export const MOST_READ_CDN_KEY = "editorial/most-read.json";
export const WEB_STORIES_CDN_INDEX_KEY = "web-stories/index.json";
export const WEB_STORIES_CDN_PUBLISHED_PREFIX = "web-stories/published";
export const WEB_STORIES_CDN_REVISIONS_PREFIX = "web-stories/revisions";

export interface MostReadCdnPayload {
  schemaVersion: 1;
  slugs: string[];
  updatedAt: string;
  source?: string;
}

export interface WebStoryCdnPayload {
  schemaVersion: 1;
  contentHash: string;
  slug: string;
  title: string;
  description: string;
  status: string;
  locale?: "pt-BR";
  category?: string;
  authorName?: string;
  sourceSlug?: string;
  sourceType?: "article" | "news";
  posterPortraitUrl: string;
  posterSquareUrl?: string;
  posterLandscapeUrl?: string;
  publisherLogoUrl?: string;
  outlinkUrl: string;
  outlinkLabel?: string;
  slides: WebStorySlide[];
  publishedAt?: string;
  updatedAt: string;
}

export interface WebStoryCdnIndexEntry {
  slug: string;
  title: string;
  description: string;
  status: "published";
  locale?: "pt-BR";
  category?: string;
  authorName?: string;
  sourceSlug?: string;
  sourceType?: "article" | "news";
  posterPortraitUrl: string;
  outlinkUrl: string;
  publishedAt?: string;
  updatedAt: string;
  contentHash: string;
  payloadPath: string;
}

export interface WebStoryCdnIndex {
  schemaVersion: 1;
  generatedAt: string;
  totalCount: number;
  items: WebStoryCdnIndexEntry[];
}

/**
 * Busca a lista dos slugs mais lidos na CDN (`dados/most-read.json`, cache 300s).
 */
export async function fetchCdnMostReadSlugs(options?: {
  skipCache?: boolean;
}): Promise<string[] | null> {
  const url = `${CDN_BASE_URL}/${MOST_READ_CDN_KEY}`;
  try {
    const fetchOptions: RequestInit = {
      method: "GET",
      signal: AbortSignal.timeout(1500),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 86400,
              tags: ["most-read", "blog-feed"],
            },
          }),
    };
    const res = await fetch(url, fetchOptions);
    if (!res.ok) return null;
    const parsed = (await res.json()) as MostReadCdnPayload;
    if (!parsed || !Array.isArray(parsed.slugs) || parsed.slugs.length === 0) {
      return null;
    }
    return parsed.slugs;
  } catch {
    return null;
  }
}

/**
 * Grava `dados/most-read.json` no S3 para entrega pública via CDN (cache 300s).
 */
export async function publishMostReadToCdn(
  slugs: string[],
  options?: { bucket?: string; source?: string; purgeCloudflare?: boolean }
): Promise<{ key: string; cloudflarePurged: boolean }> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const payload: MostReadCdnPayload = {
    schemaVersion: 1,
    slugs,
    updatedAt: new Date().toISOString(),
    source: options?.source || "gsc",
  };

  await putS3JsonObject(MOST_READ_CDN_KEY, payload, {
    bucket,
    cacheControl: "public, max-age=300, s-maxage=300, stale-while-revalidate=600",
  });

  const cloudflarePurged =
    options?.purgeCloudflare !== false
      ? await purgeCloudflareUrls([`${CDN_BASE_URL}/${MOST_READ_CDN_KEY}`])
      : false;

  return { key: MOST_READ_CDN_KEY, cloudflarePurged };
}

/**
 * Busca o índice mestre de Web Stories na CDN (`web-stories/index.json`).
 */
export async function fetchCdnWebStoriesIndex(options?: {
  skipCache?: boolean;
}): Promise<WebStoryCdnIndex | null> {
  const url = `${CDN_BASE_URL}/${WEB_STORIES_CDN_INDEX_KEY}`;
  try {
    const fetchOptions: RequestInit = {
      method: "GET",
      signal: AbortSignal.timeout(2000),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 86400,
              tags: ["web-stories-feed"],
            },
          }),
    };
    const res = await fetch(url, fetchOptions);
    if (!res.ok) return null;
    const parsed = (await res.json()) as WebStoryCdnIndex;
    if (!parsed || !Array.isArray(parsed.items)) return null;
    return parsed;
  } catch {
    return null;
  }
}

/**
 * Busca uma Web Story publicada na CDN pelo slug usando o payload imutável com hash.
 */
export async function fetchCdnWebStoryBySlug(
  slug: string,
  options?: { skipCache?: boolean }
): Promise<WebStoryCdnPayload | null> {
  const cleanSlug = slug.trim().toLowerCase();
  if (!cleanSlug) return null;

  const index = await fetchCdnWebStoriesIndex(options);
  const entry = index?.items.find((item) => item.slug === cleanSlug);
  if (!entry?.payloadPath) return null;

  const payloadUrl = `${CDN_BASE_URL}/${entry.payloadPath.replace(/^\/+/, "")}`;
  try {
    const fetchOptions: RequestInit = {
      method: "GET",
      signal: AbortSignal.timeout(2500),
      ...(options?.skipCache
        ? { cache: "no-store" as RequestCache }
        : {
            next: {
              revalidate: 31536000,
              tags: [`web-story-${cleanSlug}`, "web-stories-feed"],
            },
          }),
    };
    const res = await fetch(payloadUrl, fetchOptions);
    if (!res.ok) return null;
    return (await res.json()) as WebStoryCdnPayload;
  } catch {
    return null;
  }
}

async function updateWebStoriesIndexWithRetry(
  mutator: (current: WebStoryCdnIndex) => WebStoryCdnIndex,
  options?: { bucket?: string; maxRetries?: number }
): Promise<WebStoryCdnIndex> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const maxRetries = options?.maxRetries ?? 5;

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    const existing = await getS3JsonObject<WebStoryCdnIndex>(
      WEB_STORIES_CDN_INDEX_KEY,
      bucket
    );
    const baseIndex: WebStoryCdnIndex = existing?.data ?? {
      schemaVersion: 1,
      generatedAt: new Date().toISOString(),
      totalCount: 0,
      items: [],
    };

    const nextIndex = mutator(baseIndex);
    nextIndex.schemaVersion = 1;
    nextIndex.generatedAt = new Date().toISOString();
    nextIndex.totalCount = nextIndex.items.length;

    try {
      await putS3JsonObject(WEB_STORIES_CDN_INDEX_KEY, nextIndex, {
        bucket,
        cacheControl: INDEX_CACHE_CONTROL,
        ...(existing?.etag ? { ifMatch: existing.etag } : {}),
      });
      return nextIndex;
    } catch (error) {
      if (isPreconditionFailedError(error) && attempt < maxRetries - 1) {
        continue;
      }
      throw error;
    }
  }

  throw new Error(
    "Falha ao atualizar web-stories/index.json no S3 após múltiplas tentativas concorrentes."
  );
}

/**
 * Projeta uma Web Story publicada no S3 + CDN com revisão, payload imutável e índice atualizado.
 */
export async function publishWebStoryToCdn(
  story: Omit<WebStoryCdnPayload, "schemaVersion" | "contentHash">,
  options?: { bucket?: string; saveRevision?: boolean; purgeCloudflare?: boolean }
): Promise<{
  contentHash: string;
  payloadPath: string;
  revisionPath?: string;
  cloudflarePurged: boolean;
}> {
  const bucket = options?.bucket || S3_BUCKET_NAME;
  const cleanSlug = story.slug.trim().toLowerCase();
  const now = new Date().toISOString();

  const hashable = {
    ...story,
    slug: cleanSlug,
    status: "published",
  };
  const contentHash = computeContentHash(hashable);
  const payloadPath = `${WEB_STORIES_CDN_PUBLISHED_PREFIX}/${cleanSlug}.${contentHash}.json`;

  const fullPayload: WebStoryCdnPayload = {
    schemaVersion: 1,
    contentHash,
    ...hashable,
    updatedAt: story.updatedAt || now,
  };

  let revisionPath: string | undefined;
  if (options?.saveRevision !== false) {
    const safeTs = now.replace(/[:.]/g, "-");
    revisionPath = `${WEB_STORIES_CDN_REVISIONS_PREFIX}/${cleanSlug}/${safeTs}.json`;
    await putS3JsonObject(revisionPath, fullPayload, {
      bucket,
      cacheControl: PRIVATE_CACHE_CONTROL,
    });
  }

  await putS3JsonObject(payloadPath, fullPayload, {
    bucket,
    cacheControl: IMMUTABLE_CACHE_CONTROL,
  });

  const entry: WebStoryCdnIndexEntry = {
    slug: cleanSlug,
    title: story.title,
    description: story.description,
    status: "published",
    ...(story.locale ? { locale: story.locale } : {}),
    ...(story.category ? { category: story.category } : {}),
    ...(story.authorName ? { authorName: story.authorName } : {}),
    ...(story.sourceSlug ? { sourceSlug: story.sourceSlug } : {}),
    ...(story.sourceType ? { sourceType: story.sourceType } : {}),
    posterPortraitUrl: story.posterPortraitUrl,
    outlinkUrl: story.outlinkUrl,
    ...(story.publishedAt ? { publishedAt: story.publishedAt } : {}),
    updatedAt: fullPayload.updatedAt,
    contentHash,
    payloadPath,
  };

  let previousPayloadPath: string | undefined;
  await updateWebStoriesIndexWithRetry(
    (current) => {
      const existingEntry = current.items.find((i) => i.slug === cleanSlug);
      if (existingEntry && existingEntry.payloadPath !== payloadPath) {
        previousPayloadPath = existingEntry.payloadPath;
      }
      const filtered = current.items.filter((i) => i.slug !== cleanSlug);
      filtered.push(entry);
      filtered.sort((a, b) => {
        const dateA = Date.parse(a.publishedAt || a.updatedAt) || 0;
        const dateB = Date.parse(b.publishedAt || b.updatedAt) || 0;
        return dateB - dateA;
      });
      return { ...current, items: filtered };
    },
    { bucket }
  );

  if (previousPayloadPath) {
    await deleteS3Object(previousPayloadPath, bucket).catch(() => {});
  }

  const cloudflarePurged =
    options?.purgeCloudflare !== false
      ? await purgeCloudflareUrls([
          `${CDN_BASE_URL}/${WEB_STORIES_CDN_INDEX_KEY}`,
        ])
      : false;

  return { contentHash, payloadPath, revisionPath, cloudflarePurged };
}
