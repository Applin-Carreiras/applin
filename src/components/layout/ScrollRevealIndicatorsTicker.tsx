"use client";

import { useEffect, useState, type ReactNode } from "react";

interface ScrollRevealIndicatorsTickerProps {
  children: ReactNode;
}

export default function ScrollRevealIndicatorsTicker({ children }: ScrollRevealIndicatorsTickerProps) {
  const [isFloating, setIsFloating] = useState(false);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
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
    return () => observer.disconnect();
  }, []);

  return (
    <div
      className={`transition-transform duration-200 ease-out ${
        isFloating
          ? `fixed inset-x-0 top-16 z-40 shadow-md ${isVisible ? "translate-y-full" : "-translate-y-full pointer-events-none"}`
          : "relative translate-y-0"
      }`}
      aria-hidden={isFloating && !isVisible}
      inert={isFloating && !isVisible ? true : undefined}
    >
      {children}
    </div>
  );
}
