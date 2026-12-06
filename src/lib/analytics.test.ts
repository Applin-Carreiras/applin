import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import fc from "fast-check";
import { trackEvent, trackToolCtaClick } from "./analytics";

describe("Analytics Tracking (trackEvent)", () => {
  const originalWindow = global.window;

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    global.window = originalWindow;
  });

  it("should safely no-op when window is undefined (SSR environment)", () => {
    // @ts-expect-error - simulating SSR environment
    delete global.window;
    expect(() => trackEvent("test_event", { foo: "bar" })).not.toThrow();
  });

  it("should forward events to window.gtag when available", () => {
    const gtagMock = vi.fn();
    global.window = { gtag: gtagMock } as unknown as Window & typeof globalThis;

    trackEvent("conversion_cta", { plan: "pro", value: 99 });
    expect(gtagMock).toHaveBeenCalledWith("event", "conversion_cta", {
      plan: "pro",
      value: 99,
    });
  });

  it("should handle arbitrary event names and payloads without throwing (PBT)", () => {
    const gtagMock = vi.fn();
    global.window = { gtag: gtagMock } as unknown as Window & typeof globalThis;

    fc.assert(
      fc.property(
        fc.string({ minLength: 1, maxLength: 50 }),
        fc.dictionary(fc.string({ minLength: 1, maxLength: 20 }), fc.jsonValue()),
        (eventName, payload) => {
          expect(() => trackEvent(eventName, payload as Record<string, unknown>)).not.toThrow();
          return true;
        }
      ),
      { numRuns: 50 }
    );
  });

  it("should dispatch cta_ferramenta_click with standardized GA4 parameters", () => {
    const gtagMock = vi.fn();
    global.window = { gtag: gtagMock } as unknown as Window & typeof globalThis;

    trackToolCtaClick({
      pageUrl: "/blog/curriculo-para-porteiro",
      ctaText: "Gerador de Currículo ATS",
      toolName: "gerador-curriculo-ats",
      cluster: "oficios-e-curriculo",
    });

    expect(gtagMock).toHaveBeenCalledWith("event", "cta_ferramenta_click", {
      page_url: "/blog/curriculo-para-porteiro",
      cta_text: "Gerador de Currículo ATS",
      tool_name: "gerador-curriculo-ats",
      cluster: "oficios-e-curriculo",
    });
  });
});
