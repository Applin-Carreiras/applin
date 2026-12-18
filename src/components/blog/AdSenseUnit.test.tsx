import { afterEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import AdSenseUnit, {
  ADSENSE_IDLE_FALLBACK_MS,
  ADSENSE_ROOT_MARGINS,
  AdSenseDisplay,
  AdSenseInArticle,
  AdSenseMultiplex,
  AdSenseSidebar,
  isAllowedAdSenseHost,
} from "./AdSenseUnit";

describe("AdSenseUnit", () => {
  describe("isAllowedAdSenseHost", () => {
    it("allows only production domains applin.com.br and www.applin.com.br", () => {
      expect(isAllowedAdSenseHost("applin.com.br")).toBe(true);
      expect(isAllowedAdSenseHost("www.applin.com.br")).toBe(true);
      expect(isAllowedAdSenseHost("APPLIN.COM.BR")).toBe(true);
      expect(isAllowedAdSenseHost(" www.applin.com.br ")).toBe(true);
    });

    it("blocks staging, Vercel preview URLs, localhost and empty hostnames", () => {
      expect(isAllowedAdSenseHost("dev.applin.com.br")).toBe(false);
      expect(isAllowedAdSenseHost("web.applin.com.br")).toBe(false);
      expect(isAllowedAdSenseHost("applin-git-developer-team.vercel.app")).toBe(false);
      expect(isAllowedAdSenseHost("localhost")).toBe(false);
      expect(isAllowedAdSenseHost("127.0.0.1")).toBe(false);
      expect(isAllowedAdSenseHost("")).toBe(false);
    });
  });

  describe("SSR markup & anti-empty-frame classes", () => {
    it("hides frame and label until data-ad-status=filled by default", () => {
      const html = renderToStaticMarkup(<AdSenseDisplay />);

      expect(html).toContain('data-ad-slot="4005549296"');
      expect(html).toContain("border-transparent bg-transparent");
      expect(html).toContain("has-[ins[data-ad-status=filled]]:border-zinc-100");
      expect(html).toContain("invisible group-has-[ins[data-ad-status=filled]]/ad:visible");
    });

    it("renders AdSenseInArticle with canonical slot 8867546047 and fluid in-article layout", () => {
      const html = renderToStaticMarkup(<AdSenseInArticle />);

      expect(html).toContain('data-ad-slot="8867546047"');
      expect(html).toContain('data-ad-layout="in-article"');
      expect(html).toContain('data-ad-format="fluid"');
      expect(html).toContain("border-transparent bg-transparent");
    });

    it("renders AdSenseMultiplex with canonical slot 6049811016 and autorelaxed format", () => {
      const html = renderToStaticMarkup(<AdSenseMultiplex />);

      expect(html).toContain('data-ad-slot="6049811016"');
      expect(html).toContain('data-ad-format="autorelaxed"');
      expect(html).toContain("Recomendações");
      expect(html).toContain("border-transparent bg-transparent");
    });

    it("renders AdSenseSidebar with IAB-compatible usable widths (178px / 318px) and hidden empty frame by default", () => {
      const html = renderToStaticMarkup(<AdSenseSidebar />);

      expect(html).toContain('aria-label="Publicidade Lateral"');
      expect(html).toContain('data-ad-slot="3689832443"');
      expect(html).toContain("w-[250px] 2xl:w-[318px]");
      expect(html).toContain("border-transparent bg-transparent");
      expect(html).toContain("invisible group-has-[ins[data-ad-status=filled]]/ad:visible");
    });

    it("omits class=\"adsbygoogle\" until client-side push to prevent FIFO slot theft across DOM order", () => {
      const html = renderToStaticMarkup(
        <>
          <AdSenseDisplay />
          <AdSenseInArticle />
          <AdSenseMultiplex />
          <AdSenseSidebar />
        </>
      );

      expect(html).not.toContain('class="adsbygoogle"');
      expect(html).toContain('data-ad-slot="4005549296"');
      expect(html).toContain('data-ad-slot="8867546047"');
      expect(html).toContain('data-ad-slot="6049811016"');
      expect(html).toContain('data-ad-slot="3689832443"');
    });

    it("allows opting out of hideEmptyFrame explicitly", () => {
      const html = renderToStaticMarkup(
        <AdSenseUnit slot="4005549296" hideEmptyFrame={false} />
      );

      expect(html).toContain("border-zinc-100 bg-zinc-50/50");
      expect(html).not.toContain("border-transparent bg-transparent");
    });
  });

  describe("Mobile loading window & IntersectionObserver calibration", () => {
    const originalLocation = window.location;
    const originalIntersectionObserver = globalThis.IntersectionObserver;

    afterEach(() => {
      vi.useRealTimers();
      vi.restoreAllMocks();
      vi.resetModules();
      document.head.querySelectorAll('script[src*="adsbygoogle.js"]').forEach((node) => node.remove());
      Object.defineProperty(window, "location", {
        configurable: true,
        value: originalLocation,
      });
      globalThis.IntersectionObserver = originalIntersectionObserver;
    });

    it("exports calibrated idle fallback (8000ms) and per-slot rootMargins", () => {
      expect(ADSENSE_IDLE_FALLBACK_MS).toBe(8000);
      expect(ADSENSE_ROOT_MARGINS).toEqual({
        display: "600px 0px",
        inArticle: "450px 0px",
        multiplex: "250px 0px",
        sidebar: "400px 0px",
      });
    });

    it("defers adsbygoogle.js out of the LCP window and activates after 8000ms with calibrated IntersectionObserver options", async () => {
      (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
      vi.useFakeTimers();
      Object.defineProperty(window, "location", {
        configurable: true,
        value: { ...originalLocation, hostname: "applin.com.br" },
      });

      const observedOptions: IntersectionObserverInit[] = [];
      class MockIntersectionObserver {
        constructor(_cb: IntersectionObserverCallback, options?: IntersectionObserverInit) {
          observedOptions.push(options ?? {});
        }
        observe = vi.fn();
        disconnect = vi.fn();
        unobserve = vi.fn();
        takeRecords = vi.fn(() => []);
        root = null;
        rootMargin = "";
        thresholds = [];
      }
      globalThis.IntersectionObserver = MockIntersectionObserver as unknown as typeof IntersectionObserver;

      vi.resetModules();
      const {
        AdSenseDisplay: FreshDisplay,
        AdSenseInArticle: FreshInArticle,
        AdSenseMultiplex: FreshMultiplex,
      } = await import("./AdSenseUnit");

      const container = document.createElement("div");
      document.body.appendChild(container);
      const root = createRoot(container);

      await act(async () => {
        root.render(
          <>
            <FreshDisplay />
            <FreshInArticle />
            <FreshMultiplex />
          </>
        );
      });

      // Antes de 8000ms (janela crítica de LCP/TBT mobile), o script não deve ser injetado
      expect(document.head.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();
      expect(observedOptions).toHaveLength(0);

      await act(async () => {
        vi.advanceTimersByTime(7999);
      });
      expect(document.head.querySelector('script[src*="adsbygoogle.js"]')).toBeNull();

      await act(async () => {
        vi.advanceTimersByTime(1);
      });

      expect(document.head.querySelector('script[src*="adsbygoogle.js"]')).not.toBeNull();
      expect(observedOptions).toEqual([
        { rootMargin: "600px 0px", threshold: 0 },
        { rootMargin: "450px 0px", threshold: 0 },
        { rootMargin: "250px 0px", threshold: 0 },
      ]);

      await act(async () => {
        root.unmount();
      });
      container.remove();
    });
  });
});
