"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRevealIndicatorsTickerProps {
  children: ReactNode;
}

export default function ScrollRevealIndicatorsTicker({ children }: ScrollRevealIndicatorsTickerProps) {
  const [isFloating, setIsFloating] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [tickerHeight, setTickerHeight] = useState(34);
  const contentRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const contentEl = contentRef.current;
    const syncHeight = () => {
      if (!contentEl) return;
      const height = Math.round(contentEl.getBoundingClientRect().height);
      if (height > 0) {
        setTickerHeight(height);
      }
    };

    syncHeight();
    let resizeObserver: ResizeObserver | null = null;
    if (contentEl && typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(syncHeight);
      resizeObserver.observe(contentEl);
    }

    const syncWithEditorialNavigation = () => {
      const state = document.documentElement.dataset.editorialNavState || "top";
      setIsFloating(state !== "top");
      setIsVisible(state !== "hidden");
    };

    syncWithEditorialNavigation();
    const observer = new MutationObserver(syncWithEditorialNavigation);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-editorial-nav-state"],
    });
    return () => {
      observer.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  return (
    <div
      className="relative"
      style={isFloating ? { height: `${tickerHeight}px` } : undefined}
    >
      <div
        ref={contentRef}
        className={`transition-transform duration-200 ease-out will-change-transform ${
          isFloating
            ? `fixed inset-x-0 z-[44] shadow-md ${isVisible ? "" : "pointer-events-none"}`
            : "relative translate-y-0"
        }`}
        style={
          isFloating
            ? {
                top: "calc(4rem + var(--editorial-subnav-height, 45px))",
                transform: isVisible
                  ? "translateY(0)"
                  : "translateY(calc(-100% - var(--editorial-subnav-height, 45px)))",
              }
            : undefined
        }
        aria-hidden={isFloating && !isVisible}
        inert={isFloating && !isVisible ? true : undefined}
      >
        {children}
      </div>
    </div>
  );
}
