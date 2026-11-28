"use client";

import { useEffect, useRef } from "react";

const ADSENSE_SCRIPT_SRC =
  "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1617947243547979";

export interface AdSenseUnitProps {
  slot: string;
  format?: string;
  layout?: string;
  className?: string;
  label?: string;
  responsive?: boolean;
}

export default function AdSenseUnit({
  slot,
  format = "auto",
  layout,
  className = "",
  label = "Publicidade",
  responsive = false,
}: AdSenseUnitProps) {
  const adRef = useRef<HTMLModElement>(null);
  const pushedRef = useRef(false);

  useEffect(() => {
    if (pushedRef.current) return;
    const element = adRef.current;
    if (!element || typeof window === "undefined") return;

    // Injeta o script do AdSense sem `data-nscript` do next/script (evita aviso no console)
    if (!document.querySelector(`script[src*="adsbygoogle.js"]`)) {
      const script = document.createElement("script");
      script.src = ADSENSE_SCRIPT_SRC;
      script.async = true;
      script.crossOrigin = "anonymous";
      document.head.appendChild(script);
    }

    const pushAd = () => {
      if (pushedRef.current) return;
      try {
        const alreadyFilled =
          element.getAttribute("data-ad-status") ||
          element.querySelector("iframe");
        if (!alreadyFilled) {
          ((window as unknown as { adsbygoogle: unknown[] }).adsbygoogle =
            (window as unknown as { adsbygoogle: unknown[] }).adsbygoogle || []).push({});
          pushedRef.current = true;
        }
      } catch {
        // Ignore adsbygoogle errors
      }
    };

    const minWidth = format === "fluid" ? 250 : 1;

    // Só dispara se o elemento estiver renderizado com largura mínima exigida (evita TagError availableWidth=0 ou <250px no fluid)
    if (element.clientWidth >= minWidth) {
      pushAd();
      return;
    }

    if (typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver((entries) => {
        for (const entry of entries) {
          if (entry.contentRect.width >= minWidth) {
            pushAd();
            observer.disconnect();
            break;
          }
        }
      });
      observer.observe(element);
      return () => observer.disconnect();
    } else {
      const raf = requestAnimationFrame(() => {
        if (element.clientWidth >= minWidth) {
          pushAd();
        }
      });
      return () => cancelAnimationFrame(raf);
    }
  }, [format]);

  return (
    <aside
      className={`my-8 w-full min-h-[280px] overflow-hidden text-center rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 px-0 py-2 sm:p-4 border border-zinc-100 dark:border-zinc-800/80 ${className}`}
      {...(label ? { "aria-label": label } : {})}
    >
      {label ? (
        <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">
          {label}
        </span>
      ) : null}
      <ins
        ref={adRef}
        className="adsbygoogle"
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
      className={className}
    />
  );
}

export function AdSenseSidebar({
  slot = "3689832443",
  className = "",
}: {
  slot?: string;
  className?: string;
}) {
  return (
    <aside
      className={`hidden xl:block shrink-0 ${className}`}
      aria-label="Publicidade Lateral"
    >
      <div className="sticky top-24 w-[160px] 2xl:w-[300px]">
        <div className="w-full overflow-hidden text-center rounded-xl bg-zinc-50/50 dark:bg-zinc-900/30 p-2 border border-zinc-100 dark:border-zinc-800/80 shadow-xs">
          <span className="block text-[10px] font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400 mb-2">
            Publicidade
          </span>
          <div className="min-h-[600px] w-full flex items-center justify-center">
            <AdSenseUnit
              slot={slot}
              format="auto"
              responsive
              className="!my-0 !p-0 !border-0 !bg-transparent w-full"
              label=""
            />
          </div>
        </div>
      </div>
    </aside>
  );
}
