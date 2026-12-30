"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";

interface StickySectionHeroProps {
  /** Título curto exibido na faixa fixa ao rolar a página. */
  title: string;
  /** Conteúdo completo do Hero renderizado no servidor. */
  children: ReactNode;
  /** Classes adicionais da <section> do Hero (ex: padding vertical). */
  className?: string;
  /** Largura do container interno da faixa fixa (ex: "mx-auto max-w-7xl" ou "max-w-4xl mx-auto"). */
  containerClassName?: string;
  /** Link opcional de retorno exibido à direita na faixa fixa (útil em páginas /[slug]). */
  backHref?: string;
  /** Rótulo do link opcional de retorno. */
  backLabel?: string;
}

export default function StickySectionHero({
  title,
  children,
  className = "relative bg-[#0A2540] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10 shadow-sm overflow-hidden",
  containerClassName = "mx-auto max-w-7xl",
  backHref,
  backLabel,
}: StickySectionHeroProps) {
  const heroRef = useRef<HTMLElement | null>(null);
  const [isSticky, setIsSticky] = useState(false);
  const [headerHeight, setHeaderHeight] = useState(0);
  const [headerHidden, setHeaderHidden] = useState(false);

  useEffect(() => {
    const findPrimaryHeader = () =>
      document.querySelector<HTMLElement>('header[data-header-hidden]') ??
      document.querySelector<HTMLElement>("header");

    const syncMetrics = () => {
      const headerEl = findPrimaryHeader();
      const currentHeaderHeight = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : 0;
      const isCurrentlyHidden =
        headerEl?.getAttribute("data-header-hidden") === "true";

      setHeaderHeight(currentHeaderHeight);
      setHeaderHidden(isCurrentlyHidden);

      if (!heroRef.current) return;
      const heroRect = heroRef.current.getBoundingClientRect();
      // Mostra o mini-header assim que o Hero completo sai de baixo do RootHeader
      setIsSticky(heroRect.bottom <= currentHeaderHeight + 4);
    };

    const rafId = window.requestAnimationFrame(syncMetrics);
    window.addEventListener("scroll", syncMetrics, { passive: true });
    window.addEventListener("resize", syncMetrics, { passive: true });

    const headerEl = findPrimaryHeader();
    let resizeObserver: ResizeObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    if (headerEl) {
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(syncMetrics);
        resizeObserver.observe(headerEl);
      }
      if (typeof MutationObserver !== "undefined") {
        mutationObserver = new MutationObserver(syncMetrics);
        mutationObserver.observe(headerEl, {
          attributes: true,
          attributeFilter: ["data-header-hidden"],
        });
      }
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncMetrics);
      window.removeEventListener("resize", syncMetrics);
      resizeObserver?.disconnect();
      mutationObserver?.disconnect();
    };
  }, []);

  return (
    <>
      <section ref={heroRef} className={className}>
        {children}
      </section>

      {isSticky && (
        <div
          role="region"
          aria-label={`Seção atual: ${title}`}
          aria-hidden={headerHidden || undefined}
          inert={headerHidden ? true : undefined}
          style={{
            top: `${headerHeight}px`,
            transform: headerHidden
              ? `translateY(calc(-100% - ${headerHeight}px))`
              : "translateY(0)",
          }}
          className={`fixed inset-x-0 z-30 bg-[#0A2540]/95 backdrop-blur-md text-white border-b border-white/15 shadow-md transition-[transform,opacity] duration-200 ease-out motion-reduce:transition-none ${
            headerHidden
              ? "opacity-0 pointer-events-none"
              : "opacity-100 pointer-events-auto"
          }`}
        >
          <div
            className={`${containerClassName} px-4 sm:px-6 lg:px-8 py-1 flex items-center justify-between gap-4`}
          >
            <span className="font-heading text-base sm:text-lg font-bold tracking-tight text-white truncate">
              {title}
            </span>

            {backHref && backLabel && (
              <Link
                href={backHref}
                className="inline-flex min-h-[44px] shrink-0 items-center px-2 -mr-2 text-xs sm:text-sm font-semibold text-slate-200 hover:text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 rounded-md"
              >
                {backLabel}
              </Link>
            )}
          </div>
        </div>
      )}
    </>
  );
}
