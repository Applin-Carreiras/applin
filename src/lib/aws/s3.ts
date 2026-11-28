import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import sharp from "sharp";

export const S3_REGION =
  process.env.AWS_REGION?.trim() ||
  process.env.AWS_DEFAULT_REGION?.trim() ||
  "us-east-2";

export const S3_BUCKET_NAME =
  process.env.BLOG_IMAGES_BUCKET?.trim() ||
  process.env.AWS_S3_BUCKET?.trim() ||
  "gb-core-blog-images-public-prod-genildoburgos";

export const CDN_BASE_URL = (
  process.env.BLOG_CDN_BASE_URL?.trim() ||
  process.env.NEXT_PUBLIC_CDN_URL?.trim() ||
  "https://cdn.applin.com.br"
).replace(/\/+$/, "");

let s3ClientInstance: S3Client | null = null;

export function isS3Configured(): boolean {
  return Boolean(
    (process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY) ||
      process.env.AWS_EXECUTION_ENV ||
      process.env.AWS_LAMBDA_FUNCTION_NAME
  );
}

export function getS3Client(): S3Client {
  if (s3ClientInstance) {
    return s3ClientInstance;
  }

  const accessKeyId = process.env.AWS_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY?.trim();

  const clientConfig = {
    region: S3_REGION,
    ...(accessKeyId && secretAccessKey
      ? {
          credentials: {
            accessKeyId,
            secretAccessKey,
          },
        }
      : {}),
  };

  s3ClientInstance = new S3Client(clientConfig);
  return s3ClientInstance;
}

export interface UploadArticleMediaOptions {
  slug: string;
  imageBuffer: Buffer;
  coverAlt?: string;
  bucket?: string;
  version?: string | number;
}

export interface UploadArticleMediaResult {
  success: boolean;
  coverHorizontalUrl: string;
  coverSquareUrl: string;
  s3Keys: {
    horizontal: string;
    square: string;
  };
  bytes: {
    horizontal: number;
    square: number;
  };
}

/**
 * Converte a imagem de capa em WebP nas proporções 16:9 (horizontal) e 1:1 (quadrado)
 * e faz o upload direto para o bucket S3 público, retornando as URLs canônicas da CDN.
 */
export async function uploadArticleMedia(
  options: UploadArticleMediaOptions
): Promise<UploadArticleMediaResult> {
  const { slug, imageBuffer, bucket = S3_BUCKET_NAME, version } = options;
  const cleanSlug = slug.trim().toLowerCase();

  if (!cleanSlug) {
    throw new Error("Slug do artigo é obrigatório para upload de mídia.");
  }
  if (!imageBuffer || imageBuffer.length === 0) {
    throw new Error("Buffer da imagem está vazio.");
  }

  const s3 = getS3Client();

  // 1. Processa imagem horizontal (16:9 - 1200x675)
  const horizontalBuffer = await sharp(imageBuffer)
    .resize(1200, 675, {
      fit: "cover",
      position: "center",
    })
    .webp({ quality: 85, effort: 6 })
    .toBuffer();

  // 2. Processa imagem quadrada (1:1 - 800x800)
  const squareBuffer = await sharp(imageBuffer)
    .resize(800, 800, {
      fit: "cover",
      position: "center",
    })
    .webp({ quality: 85, effort: 6 })
    .toBuffer();

  const suffix = version ? `-${version}` : "";
  const keyHorizontal = `blog/articles/${cleanSlug}/cover-horizontal${suffix}.webp`;
  const keySquare = `blog/articles/${cleanSlug}/cover-square${suffix}.webp`;

  // 3. Upload horizontal no S3
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: keyHorizontal,
      Body: horizontalBuffer,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  // 4. Upload quadrado no S3
  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: keySquare,
      Body: squareBuffer,
      ContentType: "image/webp",
      CacheControl: "public, max-age=31536000, immutable",
    })
  );

  return {
    success: true,
    coverHorizontalUrl: `${CDN_BASE_URL}/${keyHorizontal}`,
    coverSquareUrl: `${CDN_BASE_URL}/${keySquare}`,
    s3Keys: {
      horizontal: keyHorizontal,
      square: keySquare,
    },
    bytes: {
      horizontal: horizontalBuffer.length,
      square: squareBuffer.length,
    },
  };
}

export interface UploadWebStoryMediaResult {
  success: boolean;
  posterPortraitUrl: string;
  slideBackgroundUrl: string;
  s3Keys: {
    posterPortrait: string;
    slideBackground: string;
  };
  bytes: {
    posterPortrait: number;
    slideBackground: number;
  };
}

/**
 * Converte a imagem fonte em WebP nas proporções exigidas pelo Google Web Stories:
 * - 3:4 (900x1200) para `poster-portrait-src`
 * - 9:16 (1080x1920) para fundo full-bleed dos slides
 */
export async function uploadWebStoryMedia(
  options: UploadArticleMediaOptions,
): Promise<UploadWebStoryMediaResult> {
  const { slug, imageBuffer, bucket = S3_BUCKET_NAME, version } = options;
  const cleanSlug = slug.trim().toLowerCase();

  if (!cleanSlug) {
    throw new Error("Slug do Web Story é obrigatório para upload de mídia.");
  }
  if (!imageBuffer || imageBuffer.length === 0) {
    throw new Error("Buffer da imagem está vazio.");
  }

  const s3 = getS3Client();

  const posterBuffer = await sharp(imageBuffer)
    .resize(900, 1200, {
      fit: "cover",
      position: "attention",
    })
    .webp({ quality: 85, effort: 6 })
    .toBuffer();

  const slideBgBuffer = await sharp(imageBuffer)
    .resize(1080, 1920, {
      fit: "cover",
      position: "attention",
    })
    .webp({ quality: 84, effort: 6 })
    .toBuffer();

  const suffix = version ? `-${version}` : "";
  const keyPoster = `web-stories/${cleanSlug}/poster-3x4${suffix}.webp`;
  const keySlideBg = `web-stories/${cleanSlug}/slide-bg-9x16${suffix}.webp`;

  await Promise.all([
    s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: keyPoster,
        Body: posterBuffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    ),
    s3.send(
      new PutObjectCommand({
        Bucket: bucket,
        Key: keySlideBg,
        Body: slideBgBuffer,
        ContentType: "image/webp",
        CacheControl: "public, max-age=31536000, immutable",
      }),
    ),
  ]);

  return {
    success: true,
    posterPortraitUrl: `${CDN_BASE_URL}/${keyPoster}`,
    slideBackgroundUrl: `${CDN_BASE_URL}/${keySlideBg}`,
    s3Keys: {
      posterPortrait: keyPoster,
      slideBackground: keySlideBg,
    },
    bytes: {
      posterPortrait: posterBuffer.length,
      slideBackground: slideBgBuffer.length,
    },
  };
}
