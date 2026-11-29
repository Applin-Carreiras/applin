import { describe, expect, it, vi, afterEach } from "vitest";
import { FALLBACK_INDICATORS, fetchWorkerIndicators } from "./indicators";

describe("fetchWorkerIndicators", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("prefers pre-synced Cloudflare CDN JSON without calling BCB API", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("cdn.applin.com.br/editorial/indicators.json")) {
        return Promise.resolve(
          new Response(JSON.stringify({ updatedAt: "2026-11-27T00:00:00Z", indicators: FALLBACK_INDICATORS }), { status: 200 })
        );
      }
      return Promise.reject(new Error("Should not call BCB when CDN succeeds"));
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchWorkerIndicators();
    expect(result).toEqual(FALLBACK_INDICATORS);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("falls back to live BCB SGS series when CDN is unavailable and computes period delta", async () => {
    const fetchMock = vi.fn().mockImplementation((url: string) => {
      if (url.includes("cdn.applin.com.br")) {
        return Promise.resolve(new Response("Not found", { status: 404 }));
      }
      if (url.includes("24369")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/08/2026", valor: "5.4" }, { data: "01/09/2026", valor: "5.2" }]), { status: 200 })
        );
      }
      if (url.includes("1619")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/12/2025", valor: "1412.0" }, { data: "01/01/2026", valor: "1518.0" }]), { status: 200 })
        );
      }
      if (url.includes("13522")) {
        return Promise.resolve(
          new Response(JSON.stringify([{ data: "01/08/2026", valor: "4.65" }, { data: "01/09/2026", valor: "4.80" }]), { status: 200 })
        );
      }
      return Promise.resolve(
        new Response(JSON.stringify([{ data: "01/08/2026", valor: "14.25" }, { data: "01/09/2026", valor: "14.25" }]), { status: 200 })
      );
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await fetchWorkerIndicators();
    expect(result).toHaveLength(5);

    const desemprego = result.find((i) => i.id === "desemprego");
    expect(desemprego?.value).toBe("5,2%");
    expect(desemprego?.delta).toBe("-0,2 p.p.");
    expect(desemprego?.trend).toBe("down");

    const salario = result.find((i) => i.id === "salario-minimo");
    expect(salario?.value).toBe("R$ 1.518");
    expect(salario?.trend).toBe("up");

    const selic = result.find((i) => i.id === "selic");
    expect(selic?.value).toBe("14,25%");
    expect(selic?.trend).toBe("neutral");
  });

  it("falls back safely when both CDN and BCB API fail or time out", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Network timeout")));

    const result = await fetchWorkerIndicators();
    expect(result).toEqual(FALLBACK_INDICATORS);
  });
});
