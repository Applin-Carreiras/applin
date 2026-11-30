import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import type { BlogPost } from "@/lib/seo/blog";

const SITE_URL = "https://applin.com.br";

export interface ExtractedInlineImage {
  url: string;
  alt: string;
  caption?: string;
  width: number;
  height: number;
}

export function normalizeEditorialImageUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return "";
  if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
    return trimmed;
  }
  return `${SITE_URL}${trimmed.startsWith("/") ? trimmed : `/${trimmed}`}`;
}

/**
 * Extracts and deduplicates inline `image` blocks from editorial AST blocks
 * for Image SEO (Schema.org `ImageObject[]` and XML Image Sitemaps).
 */
export function extractInlineImagesFromBlocks(
  blocks?: readonly EditorialBlock[] | readonly Record<string, unknown>[],
): ExtractedInlineImage[] {
  if (!blocks || !Array.isArray(blocks) || blocks.length === 0) {
    return [];
  }

  const seen = new Set<string>();
  const images: ExtractedInlineImage[] = [];

  for (const block of blocks) {
    if (!block || typeof block !== "object") continue;
    const candidate = block as {
      type?: unknown;
      src?: unknown;
      url?: unknown;
      alt?: unknown;
      caption?: unknown;
      width?: unknown;
      height?: unknown;
    };
    if (candidate.type !== "image") continue;

    const rawSrc =
      typeof candidate.src === "string" && candidate.src.trim()
        ? candidate.src
        : typeof candidate.url === "string" && candidate.url.trim()
          ? candidate.url
          : "";
    if (!rawSrc) continue;

    const url = normalizeEditorialImageUrl(rawSrc);
    if (!url || seen.has(url)) continue;
    seen.add(url);

    const alt = typeof candidate.alt === "string" ? candidate.alt.trim() : "";
    const caption =
      typeof candidate.caption === "string" && candidate.caption.trim()
        ? candidate.caption.trim()
        : undefined;
    const width =
      typeof candidate.width === "number" && candidate.width > 0
        ? candidate.width
        : 1200;
    const height =
      typeof candidate.height === "number" && candidate.height > 0
        ? candidate.height
        : 675;

    images.push({
      url,
      alt,
      ...(caption ? { caption } : {}),
      width,
      height,
    });
  }

  return images;
}

/**
 * Builds the cover `ImageObject` for an editorial post when `media.coverHorizontal` is set,
 * or returns the provided `fallbackImage` otherwise.
 */
export function buildArticleCoverImageObject(
  post: BlogPost,
  fallbackImage: Record<string, unknown>,
  siteUrl = SITE_URL,
): Record<string, unknown> {
  const media = post.media ?? {};
  if (!media?.coverHorizontal) {
    return fallbackImage;
  }

  return buildArticleImageObject(post, media.coverHorizontal, 1200, 675, siteUrl);
}

function buildArticleImageObject(
  post: BlogPost,
  rawUrl: string,
  width: number,
  height: number,
  siteUrl: string,
): Record<string, unknown> {
  const media = post.media ?? {};
  const imageUrl = rawUrl.startsWith("http") ? rawUrl : `${siteUrl}${rawUrl}`;

  const creditText = media.photographer && media.provider
    ? `${media.photographer} / ${media.provider}`
    : media.photographer
      ? media.photographer
      : media.provider
        ? media.provider
        : "Applin Carreiras";

  const license = media.sourcePageUrl || `${siteUrl}/politica-editorial`;
  const acquireLicensePage = media.sourcePageUrl || `${siteUrl}/politica-editorial`;
  const copyrightNotice = media.provider
    ? `© ${creditText}. Uso editorial no Applin Carreiras.`
    : "© Applin Carreiras. Todos os direitos reservados.";

  const creator = media.photographer
    ? {
        "@type": "Person",
        name: media.photographer,
      }
    : {
        "@type": "Organization",
        name: media.provider || "Applin Carreiras",
        url: siteUrl,
      };

  return {
    "@type": "ImageObject",
    "@id": `${imageUrl}#image`,
    url: imageUrl,
    contentUrl: imageUrl,
    width,
    height,
    caption: media.coverAlt || `${post.title} | Blog Applin`,
    creditText,
    creator,
    copyrightHolder: {
      "@id": `${siteUrl}/#organization`,
    },
    copyrightNotice,
    license,
    acquireLicensePage,
  };
}

export function buildArticleCoverImageObjects(
  post: BlogPost,
  fallbackImage: Record<string, unknown>,
  siteUrl = SITE_URL,
): Record<string, unknown>[] {
  const images: Record<string, unknown>[] = [
    buildArticleCoverImageObject(post, fallbackImage, siteUrl),
  ];
  const seenUrls = new Set(
    images
      .map((image) => image.url)
      .filter((url): url is string => typeof url === "string"),
  );

  const variants = [
    { url: post.media?.coverLandscape43, width: 1200, height: 900 },
    { url: post.media?.coverSquare, width: 800, height: 800 },
  ];

  for (const variant of variants) {
    if (!variant.url) continue;
    const absoluteUrl = variant.url.startsWith("http")
      ? variant.url
      : `${siteUrl}${variant.url}`;
    if (seenUrls.has(absoluteUrl)) continue;
    seenUrls.add(absoluteUrl);
    images.push(
      buildArticleImageObject(
        post,
        variant.url,
        variant.width,
        variant.height,
        siteUrl,
      ),
    );
  }

  return images;
}

/**
 * Builds Schema.org `ImageObject` nodes for inline `image` blocks and merges them
 * with the cover `ImageObject` when present (keeping a single object if none exist).
 */
export function buildArticleImagesField(params: {
  coverImage: Record<string, unknown>;
  coverImages?: readonly Record<string, unknown>[];
  postTitle: string;
  blocks?: readonly EditorialBlock[] | readonly Record<string, unknown>[];
  siteUrl?: string;
}): Record<string, unknown> | Array<Record<string, unknown>> {
  const {
    coverImage,
    coverImages = [coverImage],
    postTitle,
    blocks,
    siteUrl = SITE_URL,
  } = params;
  const inlineImages = extractInlineImagesFromBlocks(blocks);
  if (inlineImages.length === 0) {
    return coverImages.length === 1 ? coverImages[0] : [...coverImages];
  }

  const coverUrls = new Set(
    coverImages
      .map((image) => image.url)
      .filter((url): url is string => typeof url === "string"),
  );
  const extraImages = inlineImages
    .filter((img) => !coverUrls.has(img.url))
    .map((img) => ({
      "@type": "ImageObject",
      "@id": `${img.url}#image`,
      url: img.url,
      contentUrl: img.url,
      width: img.width,
      height: img.height,
      caption: img.caption || img.alt || `${postTitle} | Applin Carreiras`,
      creditText: "Applin Carreiras",
      creator: {
        "@id": `${siteUrl}/#organization`,
      },
      copyrightHolder: {
        "@id": `${siteUrl}/#organization`,
      },
      license: `${siteUrl}/politica-editorial`,
      acquireLicensePage: `${siteUrl}/politica-editorial`,
    }));

  if (extraImages.length === 0) {
    return coverImages.length === 1 ? coverImages[0] : [...coverImages];
  }

  return [...coverImages, ...extraImages];
}
