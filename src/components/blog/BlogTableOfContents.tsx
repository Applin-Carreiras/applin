"use client";

import { useEffect, useMemo, useState } from "react";
import { List, ChevronDown } from "lucide-react";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface BlogTableOfContentsProps {
  items?: TocItem[];
  /** When true, TOC is collapsible (used for mobile inline placement) */
  collapsible?: boolean;
  /** Visual variant for non-collapsible TOC (default: "inline"; "sidebar" for sticky desktop rail) */
  variant?: "inline" | "sidebar";
}

export default function BlogTableOfContents({
  items,
  collapsible = false,
  variant = "inline",
}: BlogTableOfContentsProps) {
  const headings = useMemo(() => items ?? [], [items]);
  const [activeId, setActiveId] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);

  const resolvedActiveId =
    activeId && headings.some((h) => h.id === activeId)
      ? activeId
      : (headings[0]?.id ?? "");

  useEffect(() => {
    if (headings.length === 0) return;
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      { rootMargin: "-100px 0px -60% 0px", threshold: 0.1 }
    );

    headings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const handleHeadingClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();

    const detailsEl = el.tagName === "DETAILS"
      ? (el as HTMLDetailsElement)
      : (el.closest("details") as HTMLDetailsElement | null);
    if (detailsEl && !detailsEl.open) {
      detailsEl.open = true;
    }

    if (typeof window !== "undefined") {
      if (window.location.hash !== `#${id}`) {
        window.history.pushState(null, "", `#${id}`);
      }
    }

    setActiveId(id);
    if (collapsible) setIsExpanded(false);

    if (typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    const focusTarget = detailsEl && el === detailsEl
      ? (detailsEl.querySelector("summary") as HTMLElement | null) ?? el
      : el;
    if (!focusTarget.hasAttribute("tabindex") && focusTarget.tagName !== "SUMMARY") {
      focusTarget.setAttribute("tabindex", "-1");
    }
    focusTarget.focus({ preventScroll: true });
  };

  if (variant === "sidebar" && !collapsible) {
    return (
      <nav aria-label="Sumário do artigo" className="w-full">
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          Sumário
        </p>
        <ul className="max-h-[calc(100vh-8.5rem)] overflow-y-auto border-l border-zinc-200 dark:border-zinc-800 pr-2">
          {headings.map((item) => {
            const isActive = resolvedActiveId === item.id;
            const isSubheading = item.level === 3;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleHeadingClick(e, item.id)}
                  className={`-ml-px flex min-h-[36px] items-center border-l-2 py-1.5 leading-snug transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:focus-visible:outline-zinc-100 ${
                    isSubheading ? "pl-5 text-[13px]" : "pl-3 text-sm"
                  } ${
                    isActive
                      ? "border-[#BA2221] font-semibold text-[#0A2540] dark:border-red-400 dark:text-zinc-50"
                      : isSubheading
                        ? "border-transparent font-normal text-zinc-500 hover:border-zinc-400 hover:text-[#0A2540] dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
                        : "border-transparent font-medium text-zinc-700 hover:border-zinc-400 hover:text-[#0A2540] dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-zinc-100"
                  }`}
                >
                  {item.text}
                </a>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  const tocList = (
    <ul className="divide-y divide-article-divider">
      {headings.map((item) => {
        const isSubheading = item.level >= 3;
        const isActive = !collapsible && resolvedActiveId === item.id;
        return (
          <li
            key={item.id}
            style={{ paddingLeft: isSubheading ? "1rem" : "0" }}
          >
            <a
              href={`#${item.id}`}
              aria-current={isActive ? "location" : undefined}
              onClick={(e) => handleHeadingClick(e, item.id)}
              className={`flex min-h-[44px] items-center py-2 leading-snug hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 ${
                isSubheading
                  ? "text-sm font-normal text-zinc-600 dark:text-zinc-400"
                  : "text-sm sm:text-[15px] font-semibold text-zinc-900 dark:text-zinc-100"
              } ${isActive ? "text-[#0A2540] underline dark:text-zinc-50" : ""}`}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ul>
  );

  if (collapsible) {
    return (
      <nav className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 dark:border-article-divider dark:bg-zinc-900" aria-label="Índice do artigo">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-2 py-3 text-base font-bold text-[#0C2340] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C2340] dark:text-zinc-100"
          aria-expanded={isExpanded}
        >
          <span className="flex items-center gap-2.5">
            <List className="h-5 w-5 text-[#0C2340] dark:text-zinc-200" aria-hidden="true" />
            <span className="tracking-wide">Neste artigo</span>
          </span>
          <ChevronDown
            className={`h-5 w-5 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {isExpanded && (
          <div className="max-h-[50vh] overflow-y-auto border-t border-[#E2E8F0] dark:border-article-divider">
            {tocList}
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="border-t border-article-divider pt-5" aria-label="Índice do artigo">
      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
        <List className="h-4 w-4 text-[#0A2540] dark:text-zinc-200" aria-hidden="true" />
        <span>Neste artigo</span>
      </div>
      {tocList}
    </nav>
  );
}
