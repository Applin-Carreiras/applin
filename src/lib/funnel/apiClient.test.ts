import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FunnelApiError,
  funnelRequest,
  getFunnelHealth,
  resetFunnelSession,
} from "./apiClient";
import { isFunnelEnabled } from "./featureFlag";

describe("Funnel API Client ([Funil 24])", () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("blocks funnel requests with 503 FUNNEL_DISABLED when feature flag is off", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "false");
    expect(isFunnelEnabled()).toBe(false);

    await expect(funnelRequest("/session")).rejects.toMatchObject({
      status: 503,
      code: "FUNNEL_DISABLED",
    });
  });

  it("calls same-origin /api/funil/* with credentials include and no secrets", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_API_BASE_URL", "");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const data = await funnelRequest<{ ok: boolean }>("/session", {
      method: "POST",
      body: { step: "onboarding" },
    });

    expect(data).toEqual({ ok: true });
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/funil/session",
      expect.objectContaining({
        method: "POST",
        credentials: "include",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ step: "onboarding" }),
      })
    );
  });

  it("allows getFunnelHealth even when feature flag is off", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "false");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        status: "ok",
        service: "applin-api",
        env: "staging",
        version: "0.1.0",
        timestamp: "2026-12-16T14:07:12.940Z",
      }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    const health = await getFunnelHealth();
    expect(health.status).toBe("ok");
    expect(health.service).toBe("applin-api");
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/funil/health",
      expect.objectContaining({
        method: "GET",
        credentials: "include",
      })
    );
  });

  it("throws typed FunnelApiError on non-2xx API responses", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({
        error: "RATE_LIMITED",
        message: "Muitas tentativas. Tente novamente em instantes.",
      }),
    }) as unknown as typeof fetch;

    await expect(funnelRequest("/session")).rejects.toBeInstanceOf(FunnelApiError);
    await expect(funnelRequest("/session")).rejects.toMatchObject({
      status: 429,
      code: "RATE_LIMITED",
    });
  });

  it("calls DELETE /api/funil/session in resetFunnelSession and swallows network errors", async () => {
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_ENABLED", "true");
    vi.stubEnv("NEXT_PUBLIC_FUNNEL_API_BASE_URL", "");

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true }),
    });
    global.fetch = fetchMock as unknown as typeof fetch;

    await expect(resetFunnelSession()).resolves.toBeUndefined();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/funil/session",
      expect.objectContaining({
        method: "DELETE",
        credentials: "include",
        cache: "no-store",
      })
    );

    global.fetch = vi.fn().mockRejectedValue(new Error("network down")) as unknown as typeof fetch;
    await expect(resetFunnelSession()).resolves.toBeUndefined();
  });
});
