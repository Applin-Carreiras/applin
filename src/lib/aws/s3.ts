import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  ListObjectsV2Command,
} from "@aws-sdk/client-s3";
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

function isS3NotFoundError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const err = error as { name?: string; Code?: string; $metadata?: { httpStatusCode?: number } };
  return (
    err.name === "NoSuchKey" ||
    err.Code === "NoSuchKey" ||
    err.$metadata?.httpStatusCode === 404
  );
}

/**
 * Lê e desserializa um objeto JSON do S3, retornando também o ETag para escritas condicionais.
 */
export async function getS3JsonObject<T = unknown>(
  key: string,
  bucket: string = S3_BUCKET_NAME
): Promise<{ data: T; etag?: string } | null> {
  const s3 = getS3Client();
  try {
    const res = await s3.send(
      new GetObjectCommand({
        Bucket: bucket,
        Key: key,
      })
    );
    const bodyText = await res.Body?.transformToString("utf-8");
    if (!bodyText) return null;
    return {
      data: JSON.parse(bodyText) as T,
      etag: res.ETag,
    };
  } catch (error) {
    if (isS3NotFoundError(error)) {
      return null;
    }
    throw error;
  }
}

export interface PutS3JsonOptions {
  bucket?: string;
  cacheControl?: string;
  ifMatch?: string;
}

/**
 * Grava um objeto JSON UTF-8 no S3 com suporte opcional a ETag condicional (If-Match).
 */
export async function putS3JsonObject(
  key: string,
  payload: unknown,
  options: PutS3JsonOptions = {}
): Promise<{ etag?: string }> {
  const {
    bucket = S3_BUCKET_NAME,
    cacheControl = "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
    ifMatch,
  } = options;

  const s3 = getS3Client();
  const res = await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: JSON.stringify(payload),
      ContentType: "application/json; charset=utf-8",
      CacheControl: cacheControl,
      ...(ifMatch ? { IfMatch: ifMatch } : {}),
    })
  );

  return { etag: res.ETag };
}

/**
 * Remove um objeto do S3 (idempotente para chaves inexistentes).
 */
export async function deleteS3Object(
  key: string,
  bucket: string = S3_BUCKET_NAME
): Promise<void> {
  const s3 = getS3Client();
  await s3.send(
    new DeleteObjectCommand({
      Bucket: bucket,
      Key: key,
    })
  );
}

/**
 * Lista todas as chaves sob um prefixo no S3.
 */
export async function listS3Keys(
  prefix: string,
  bucket: string = S3_BUCKET_NAME
): Promise<string[]> {
  const s3 = getS3Client();
  const keys: string[] = [];
  let continuationToken: string | undefined;

  do {
    const res = await s3.send(
      new ListObjectsV2Command({
        Bucket: bucket,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );
    for (const item of res.Contents ?? []) {
      if (item.Key) keys.push(item.Key);
    }
    continuationToken = res.IsTruncated ? res.NextContinuationToken : undefined;
  } while (continuationToken);

  return keys;
}
