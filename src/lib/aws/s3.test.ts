import { describe, expect, it, vi, beforeEach } from "vitest";
import sharp from "sharp";
import {
  isS3Configured,
  uploadArticleMedia,
  CDN_BASE_URL,
  S3_BUCKET_NAME,
} from "./s3";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

describe("AWS S3 Media Module", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it("checks if S3 is configured based on env vars", () => {
    const originalKey = process.env.AWS_ACCESS_KEY_ID;
    const originalSecret = process.env.AWS_SECRET_ACCESS_KEY;

    delete process.env.AWS_ACCESS_KEY_ID;
    delete process.env.AWS_SECRET_ACCESS_KEY;
    delete process.env.AWS_EXECUTION_ENV;
    delete process.env.AWS_LAMBDA_FUNCTION_NAME;

    expect(isS3Configured()).toBe(false);

    process.env.AWS_ACCESS_KEY_ID = "test-key";
    process.env.AWS_SECRET_ACCESS_KEY = "test-secret";

    expect(isS3Configured()).toBe(true);

    if (originalKey) process.env.AWS_ACCESS_KEY_ID = originalKey;
    else delete process.env.AWS_ACCESS_KEY_ID;
    if (originalSecret) process.env.AWS_SECRET_ACCESS_KEY = originalSecret;
    else delete process.env.AWS_SECRET_ACCESS_KEY;
  });

  it("throws error if slug is missing or buffer is empty", async () => {
    await expect(
      uploadArticleMedia({ slug: "", imageBuffer: Buffer.from("test") })
    ).rejects.toThrow("Slug do artigo é obrigatório");

    await expect(
      uploadArticleMedia({ slug: "meu-artigo", imageBuffer: Buffer.alloc(0) })
    ).rejects.toThrow("Buffer da imagem está vazio");
  });

  it("resizes image to 16:9 and 1:1 and uploads to S3 with correct keys and CDN URLs", async () => {
    const sendMock = vi
      .spyOn(S3Client.prototype, "send")
      .mockResolvedValue({} as never);

    const testImageBuffer = await sharp({
      create: {
        width: 200,
        height: 200,
        channels: 3,
        background: { r: 10, g: 20, b: 30 },
      },
    })
      .png()
      .toBuffer();

    const result = await uploadArticleMedia({
      slug: "modelo-curriculo-ats-2026",
      imageBuffer: testImageBuffer,
    });

    expect(result.success).toBe(true);
    expect(result.coverHorizontalUrl).toBe(
      `${CDN_BASE_URL}/blog/articles/modelo-curriculo-ats-2026/cover-horizontal.webp`
    );
    expect(result.coverSquareUrl).toBe(
      `${CDN_BASE_URL}/blog/articles/modelo-curriculo-ats-2026/cover-square.webp`
    );
    expect(result.s3Keys.horizontal).toBe(
      "blog/articles/modelo-curriculo-ats-2026/cover-horizontal.webp"
    );
    expect(result.s3Keys.square).toBe(
      "blog/articles/modelo-curriculo-ats-2026/cover-square.webp"
    );
    expect(result.bytes.horizontal).toBeGreaterThan(0);
    expect(result.bytes.square).toBeGreaterThan(0);

    expect(sendMock).toHaveBeenCalledTimes(2);

    const firstCallArg = sendMock.mock.calls[0][0] as PutObjectCommand;
    expect(firstCallArg.input.Bucket).toBe(S3_BUCKET_NAME);
    expect(firstCallArg.input.Key).toBe(
      "blog/articles/modelo-curriculo-ats-2026/cover-horizontal.webp"
    );
    expect(firstCallArg.input.ContentType).toBe("image/webp");
    expect(firstCallArg.input.CacheControl).toBe(
      "public, max-age=31536000, immutable"
    );

    const secondCallArg = sendMock.mock.calls[1][0] as PutObjectCommand;
    expect(secondCallArg.input.Bucket).toBe(S3_BUCKET_NAME);
    expect(secondCallArg.input.Key).toBe(
      "blog/articles/modelo-curriculo-ats-2026/cover-square.webp"
    );
    expect(secondCallArg.input.ContentType).toBe("image/webp");
    expect(secondCallArg.input.CacheControl).toBe(
      "public, max-age=31536000, immutable"
    );
  });
});
