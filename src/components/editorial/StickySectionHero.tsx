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
  const [isEditorialNavFloating, setIsEditorialNavFloating] = useState(false);

  useEffect(() => {
    const headerEl = document.querySelector("header");

    const syncMetrics = () => {
      const currentHeaderHeight = headerEl
        ? Math.round(headerEl.getBoundingClientRect().height)
        : 0;
      setHeaderHeight(currentHeaderHeight);

      if (!heroRef.current) return;
      const heroRect = heroRef.current.getBoundingClientRect();
      // Mostra o mini-header assim que o Hero completo sai de baixo do RootHeader
      setIsSticky(heroRect.bottom <= currentHeaderHeight + 4);
    };

    const syncEditorialNavState = () => {
      setIsEditorialNavFloating(
        document.documentElement.dataset.editorialNavState === "floating",
      );
    };

    const rafId = window.requestAnimationFrame(syncMetrics);
    syncEditorialNavState();
    window.addEventListener("scroll", syncMetrics, { passive: true });
    window.addEventListener("resize", syncMetrics, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (headerEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(syncMetrics);
      resizeObserver.observe(headerEl);
    }

    const navStateObserver = new MutationObserver(syncEditorialNavState);
    navStateObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-editorial-nav-state"],
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", syncMetrics);
      window.removeEventListener("resize", syncMetrics);
      resizeObserver?.disconnect();
      navStateObserver.disconnect();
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
          aria-hidden={isEditorialNavFloating}
          inert={isEditorialNavFloating ? true : undefined}
          style={{ top: `${headerHeight}px` }}
          className={`fixed inset-x-0 z-30 bg-[#0A2540]/95 backdrop-blur-md text-white border-b border-white/15 shadow-md transition-all duration-200 ease-out ${
            isEditorialNavFloating
              ? "-translate-y-full opacity-0 pointer-events-none"
              : "translate-y-0 opacity-100"
          }`}
        >
          <div
            className={`${containerClassName} px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4`}
          >
            <span className="font-serif text-base sm:text-lg font-bold tracking-tight text-white truncate">
              {title}
            </span>

            {backHref && backLabel && (
              <Link
                href={backHref}
                className="shrink-0 text-xs font-semibold text-slate-200 hover:text-white transition-colors"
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
