"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const ADSENSE_SCRIPT_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1617947243547979";
export const ADSENSE_IDLE_FALLBACK_MS = 8000;
export const ADSENSE_ROOT_MARGINS = {
  display: "600px 0px",
  inArticle: "450px 0px",
  multiplex: "250px 0px",
  sidebar: "400px 0px",
} as const;
const INTERACTION_EVENTS = ["pointerdown", "keydown", "scroll", "touchstart"] as const;
const ALLOWED_ADSENSE_HOSTS = new Set(["applin.com.br", "www.applin.com.br"]);

export function isAllowedAdSenseHost(hostname: string): boolean {
  return ALLOWED_ADSENSE_HOSTS.has(hostname.trim().toLowerCase());
}

function subscribeNoop() {
  return () => {};
}

function useIsAllowedAdSenseHost(): boolean {
  return useSyncExternalStore(
    subscribeNoop,
    () => isAllowedAdSenseHost(window.location.hostname),
    () => true
  );
}

let adSenseActivated = false;
let adSenseScheduled = false;
const adSenseWaiters = new Set<() => void>();

function activateAdSenseScript() {
  if (typeof window === "undefined") return;
  if (!isAllowedAdSenseHost(window.location.hostname)) return;
  if (!document.querySelector(`script[src*="adsbygoogle.js"]`)) {
    const script = document.createElement("script");
    script.src = ADSENSE_SCRIPT_SRC;
    script.async = true;
    script.crossOrigin = "anonymous";
    document.head.appendChild(script);
  }
  adSenseActivated = true;
  for (const cb of adSenseWaiters) {
    cb();
  }
  adSenseWaiters.clear();
}

/**
 * Adia a injeção de `adsbygoogle.js` até a primeira interação real do leitor
 * ou um fallback ocioso pós-LCP, reduzindo TBT na janela de hidratação inicial.
 */
function onAdSenseReady(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  if (!isAllowedAdSenseHost(window.location.hostname)) return () => {};
  if (adSenseActivated || document.querySelector(`script[src*="adsbygoogle.js"]`)) {
    adSenseActivated = true;
    callback();
    return () => {};
  }

  adSenseWaiters.add(callback);

  if (!adSenseScheduled) {
    adSenseScheduled = true;

    const trigger = () => {
      clearTimeout(timerId);
      for (const evt of INTERACTION_EVENTS) {
        window.removeEventListener(evt, trigger);
      }
      activateAdSenseScript();
    };

    const timerId = setTimeout(trigger, ADSENSE_IDLE_FALLBACK_MS);
    for (const evt of INTERACTION_EVENTS) {
      window.addEventListener(evt, trigger, { once: true, passive: true });
    }
  }

  return () => {
    adSenseWaiters.delete(callback);
  };
}

export interface AdSenseUnitProps {
  slot: string;
  format?: string;
  layout?: string;
  className?: string;
  label?: string;
  responsive?: boolean;
  collapseWhenUnfilled?: boolean;
  hideEmptyFrame?: boolean;
  rootMargin?: string;
  threshold?: number;
}

export default function AdSenseUnit({
  slot,
  format = "auto",
  layout,
  className = "",
  label = "Publicidade",
  responsive = false,
  collapseWhenUnfilled = false,
  hideEmptyFrame = true,
  rootMargin = ADSENSE_ROOT_MARGINS.display,
  threshold = 0,
}: AdSenseUnitProps) {
  const asideRef = useRef<HTMLElement>(null);
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);
  const [isUnfilled, setIsUnfilled] = useState(false);
  const isAllowedHost = useIsAllowedAdSenseHost();

  useEffect(() => {
    const element = adRef.current;
    if (!collapseWhenUnfilled || !element || typeof MutationObserver === "undefined") return;

    const checkStatus = () => {
      if (element.getAttribute("data-ad-status") === "unfilled") {
        setIsUnfilled(true);
      }
    };
    checkStatus();

    const statusObserver = new MutationObserver(checkStatus);
    statusObserver.observe(element, { attributes: true, attributeFilter: ["data-ad-status"] });
    return () => statusObserver.disconnect();
  }, [collapseWhenUnfilled]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAllowedHost) return;
    if (pushedRef.current) return;
    const element = adRef.current;
    if (!element) return;

    let resizeObserver: ResizeObserver | undefined;
    let intersectionObserver: IntersectionObserver | undefined;
    let rafId: number | undefined;
    let cancelled = false;

    const pushAd = () => {
      if (pushedRef.current || cancelled) return;
      try {
        const alreadyFilled =
          element.getAttribute("data-adsbygoogle-status") ||
          element.getAttribute("data-ad-status") ||
          element.querySelector("iframe");
        if (!alreadyFilled) {
          // Arma a classe `adsbygoogle` atomicamente no momento do push para impedir
          // que o FIFO do AdSense preencha um slot fora da viewport antes deste.
          element.classList.add("adsbygoogle");
          ((window as unknown as { adsbygoogle: unknown[] }).adsbygoogle =
            (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle || []).push({});
          pushedRef.current = true;
        }
      } catch {
        // Ignore adsbygoogle errors
      }
    };

    const minWidth = format === "fluid" ? 250 : 1;

    // Só dispara quando o slot estiver com largura mínima exigida (evita TagError availableWidth=0 ou <250px no fluid)
    const schedulePushWhenSized = () => {
      if (cancelled || pushedRef.current) return;
      if (element.clientWidth >= minWidth) {
        pushAd();
        return;
      }

      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver((entries) => {
          for (const entry of entries) {
            if (entry.contentRect.width >= minWidth) {
              pushAd();
              resizeObserver?.disconnect();
              break;
            }
          }
        });
        resizeObserver.observe(element);
      } else {
        rafId = requestAnimationFrame(() => {
          if (element.clientWidth >= minWidth) {
            pushAd();
          }
        });
      }
    };

    const cancelReady = onAdSenseReady(() => {
      if (cancelled || pushedRef.current) return;
      if (typeof IntersectionObserver !== "undefined") {
        intersectionObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              intersectionObserver?.disconnect();
              schedulePushWhenSized();
            }
          },
          { rootMargin, threshold }
        );
        // Observa o container <aside> (que possui min-height real) em vez do <ins> com height: 0
        intersectionObserver.observe(asideRef.current ?? element);
      } else {
        schedulePushWhenSized();
      }
    });

    return () => {
      cancelled = true;
      cancelReady();
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
      if (rafId !== undefined) cancelAnimationFrame(rafId);
    };
  }, [format, isAllowedHost, rootMargin, threshold]);

  if (!isAllowedHost || (collapseWhenUnfilled && isUnfilled)) {
    return null;
  }

  return (
    <aside
      ref={asideRef}
      className={`my-8 w-full min-h-[280px] overflow-hidden text-center rounded-xl px-0 py-2 sm:p-4 border ${
        hideEmptyFrame
          ? "group/ad border-transparent bg-transparent has-[ins[data-ad-status=filled]]:border-zinc-100 has-[ins[data-ad-status=filled]]:bg-zinc-50/50 dark:has-[ins[data-ad-status=filled]]:border-zinc-800/80 dark:has-[ins[data-ad-status=filled]]:bg-zinc-900/30"
          : "border-zinc-100 bg-zinc-50/50 dark:border-zinc-800/80 dark:bg-zinc-900/30"
      } ${className}`}
      {...(label ? { "aria-label": label } : {})}
    >
      {label ? (
        <span
          className={`block text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2 ${
            hideEmptyFrame ? "invisible group-has-[ins[data-ad-status=filled]]/ad:visible" : ""
          }`}
        >
          {label}
        </span>
      ) : null}
      <ins
        ref={adRef}
        style={{ display: "block", textAlign: "center" }}
        data-ad-client="ca-pub-1617947243547979"
        data-ad-slot={slot}
        {...(layout ? { "data-ad-layout": layout } : {})}
        {...(format ? { "data-ad-format": format } : {})}
        {...(responsive ? { "data-full-width-responsive": "true" } : {})}
      />
    </aside>
  );
}

export function AdSenseDisplay({
  slot = "4005549296",
  className = "",
}: {
  slot?: string;
  className?: string;
}) {
  return (
    <AdSenseUnit
      slot={slot}
      format="auto"
      responsive
      collapseWhenUnfilled
      hideEmptyFrame
      rootMargin={ADSENSE_ROOT_MARGINS.display}
      className={className}
    />
  );
}

export function AdSenseInArticle({ className = "" }: { className?: string }) {
  return (
    <AdSenseUnit
      slot="8867546047"
      layout="in-article"
      format="fluid"
      collapseWhenUnfilled
      hideEmptyFrame
      rootMargin={ADSENSE_ROOT_MARGINS.inArticle}
      className={className}
    />
  );
}

export function AdSenseMultiplex({ className = "" }: { className?: string }) {
  return (
    <AdSenseUnit
      slot="6049811016"
      format="autorelaxed"
      label="Recomendações"
      collapseWhenUnfilled
      hideEmptyFrame
      rootMargin={ADSENSE_ROOT_MARGINS.multiplex}
      threshold={0}
      className={className}
    />
  );
}

export function AdSenseSidebar({
  slot = "3689832443",
  className = "",
  hideEmptyFrame = true,
}: {
  slot?: string;
  className?: string;
  hideEmptyFrame?: boolean;
}) {
  const containerRef = useRef<HTMLElement>(null);
  const [sidebarUnfilled, setSidebarUnfilled] = useState(false);
  const isAllowedHost = useIsAllowedAdSenseHost();

  useEffect(() => {
    if (typeof window === "undefined" || !isAllowedHost) return;
    const root = containerRef.current;
    if (!root || typeof MutationObserver === "undefined") return;
    const ins = root.querySelector("ins[data-ad-slot]");
    if (!ins) return;

    const sync = () => {
      if (ins.getAttribute("data-ad-status") === "unfilled") {
        setSidebarUnfilled(true);
      }
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(ins, { attributes: true, attributeFilter: ["data-ad-status"] });
    return () => observer.disconnect();
  }, [isAllowedHost]);

  if (!isAllowedHost || sidebarUnfilled) {
    return null;
  }

  return (
    <aside
      ref={containerRef}
      className={`hidden xl:block shrink-0 z-10 ${hideEmptyFrame ? "sticky top-24" : ""} ${className}`}
      aria-label="Publicidade Lateral"
    >
      {/* 250px / 318px externos = ~232px / 300px úteis após border + p-2, melhorando fill rate em xl/2xl */}
      <div className="sticky top-24 z-10 w-[250px] 2xl:w-[318px]">
        <div
          className={`w-full overflow-hidden rounded-xl border p-2 text-center ${
            hideEmptyFrame
              ? "group/ad border-transparent bg-transparent has-[ins[data-ad-status=filled]]:border-zinc-100 has-[ins[data-ad-status=filled]]:bg-zinc-50/50 dark:has-[ins[data-ad-status=filled]]:border-zinc-800/80 dark:has-[ins[data-ad-status=filled]]:bg-zinc-900/30"
              : "border-zinc-100 bg-zinc-50/50 shadow-xs dark:border-zinc-800/80 dark:bg-zinc-900/30"
          }`}
        >
          <span
            className={`mb-2 block text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 ${
              hideEmptyFrame ? "invisible group-has-[ins[data-ad-status=filled]]/ad:visible" : ""
            }`}
          >
            Publicidade
          </span>
          <div className="min-h-[600px] w-full flex items-center justify-center">
            <AdSenseUnit
              slot={slot}
              format="auto"
              responsive
              collapseWhenUnfilled
              hideEmptyFrame={false}
              rootMargin={ADSENSE_ROOT_MARGINS.sidebar}
              className="!my-0 !p-0 !border-0 !bg-transparent w-full"
              label=""
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
