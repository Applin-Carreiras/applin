import { describe, it, expect, vi } from "vitest";
import {
  waitForHealthPreflight,
  parseCliOptions,
} from "../../../scripts/blog-rag-ingest.mjs";

describe("blog-rag-ingest preflight and cli options", () => {
  it("parses cli options correctly including retries and delay", () => {
    const options = parseCliOptions([
      "--api=https://api.example.com",
      "--key=test-key",
      "--workspace=test-workspace",
      "--retries=10",
      "--delay=2000",
      "--batch-size=15",
      "--all",
    ]);

    expect(options.apiUrl).toBe("https://api.example.com");
    expect(options.apiKey).toBe("test-key");
    expect(options.workspaceId).toBe("test-workspace");
    expect(options.preflightRetries).toBe(10);
    expect(options.preflightDelayMs).toBe(2000);
    expect(options.batchSize).toBe(15);
    expect(options.statusFilter).toBe("all");
  });

  it("resolves successfully on the first attempt when health is ok and postgres is up", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({
          status: "ok",
          postgres: { status: "up", latencyMs: 5 },
        }),
    });

    const sleepFn = vi.fn();
    const logger = { write: vi.fn() };

    const result = await waitForHealthPreflight({
      apiUrl: "https://api.example.com",
      maxAttempts: 3,
      delayMs: 1000,
      fetchFn: mockFetch,
      sleepFn,
      logger,
    });

    expect(result.status).toBe("ok");
    expect(result.postgres.status).toBe("up");
    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(sleepFn).not.toHaveBeenCalled();
  });

  it("retries when postgres is initially down and succeeds on a subsequent attempt", async () => {
    const mockFetch = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            status: "degraded",
            postgres: { status: "down", latencyMs: null },
          }),
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({
            status: "ok",
            postgres: { status: "up", latencyMs: 3 },
          }),
      });

    const sleepFn = vi.fn().mockResolvedValue(undefined);
    const logger = { write: vi.fn() };

    const result = await waitForHealthPreflight({
      apiUrl: "https://api.example.com",
      maxAttempts: 3,
      delayMs: 2000,
      fetchFn: mockFetch,
      sleepFn,
      logger,
    });

    expect(result.status).toBe("ok");
    expect(result.postgres.status).toBe("up");
    expect(mockFetch).toHaveBeenCalledTimes(2);
    expect(sleepFn).toHaveBeenCalledWith(2000);
    expect(logger.write).toHaveBeenCalled();
  });

  it("retries on network or HTTP errors and succeeds when API recovers", async () => {
    const mockFetch = vi
      .fn()
      .mockRejectedValueOnce(new Error("Fetch network failure"))
      .mockResolvedValueOnce({
        ok: false,
        status: 502,
        text: async () => "Bad Gateway",
      })
      .mockResolvedValueOnce({
        ok: true,
        status: 200,
        text: async () =>
          JSON.stringify({ status: "ok", postgres: { status: "up" } }),
      });

    const sleepFn = vi.fn().mockResolvedValue(undefined);
    const logger = { write: vi.fn() };

    const result = await waitForHealthPreflight({
      apiUrl: "https://api.example.com",
      maxAttempts: 4,
      delayMs: 1500,
      fetchFn: mockFetch,
      sleepFn,
      logger,
    });

    expect(result.status).toBe("ok");
    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(sleepFn).toHaveBeenCalledTimes(2);
  });

  it("throws an informative error after exhausting all attempts", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      text: async () =>
        JSON.stringify({ status: "degraded", postgres: { status: "down" } }),
    });

    const sleepFn = vi.fn().mockResolvedValue(undefined);
    const logger = { write: vi.fn() };

    await expect(
      waitForHealthPreflight({
        apiUrl: "https://api.example.com",
        maxAttempts: 3,
        delayMs: 500,
        fetchFn: mockFetch,
        sleepFn,
        logger,
      }),
    ).rejects.toThrow(/RAG preflight failed after 3 attempts/);

    expect(mockFetch).toHaveBeenCalledTimes(3);
    expect(sleepFn).toHaveBeenCalledTimes(2);
  });
});
