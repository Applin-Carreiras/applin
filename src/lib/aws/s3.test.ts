import { describe, expect, it, vi, beforeEach } from "vitest";
import {
  isS3Configured,
  getS3JsonObject,
  putS3JsonObject,
  S3_BUCKET_NAME,
} from "./s3";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

describe("AWS S3 JSON/CDN Module", () => {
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

  it("reads JSON object and returns null on NoSuchKey", async () => {
    vi.spyOn(S3Client.prototype, "send")
      .mockResolvedValueOnce({
        ETag: '"etag-1"',
        Body: { transformToString: async () => JSON.stringify({ ok: true }) },
      } as never)
      .mockRejectedValueOnce(Object.assign(new Error("Not found"), { name: "NoSuchKey" }));

    const found = await getS3JsonObject<{ ok: boolean }>("editorial/index.json");
    expect(found?.data.ok).toBe(true);
    expect(found?.etag).toBe('"etag-1"');

    const missing = await getS3JsonObject("editorial/missing.json");
    expect(missing).toBeNull();
  });

  it("writes JSON object with cacheControl and optional IfMatch", async () => {
    const sendMock = vi
      .spyOn(S3Client.prototype, "send")
      .mockResolvedValue({ ETag: '"etag-2"' } as never);

    const res = await putS3JsonObject(
      "editorial/index.json",
      { totalCount: 1 },
      { cacheControl: "public, max-age=30", ifMatch: '"etag-1"' }
    );

    expect(res.etag).toBe('"etag-2"');
    const cmd = sendMock.mock.calls[0][0] as unknown as PutObjectCommand;
    expect(cmd.input.Bucket).toBe(S3_BUCKET_NAME);
    expect(cmd.input.Key).toBe("editorial/index.json");
    expect(cmd.input.ContentType).toBe("application/json; charset=utf-8");
    expect(cmd.input.CacheControl).toBe("public, max-age=30");
    expect(cmd.input.IfMatch).toBe('"etag-1"');
  });
});
