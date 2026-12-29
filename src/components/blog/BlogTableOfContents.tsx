"use client";

import { useEffect, useMemo, useState } from "react";
import { List, ChevronDown, ChevronUp, X } from "lucide-react";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

interface BlogTableOfContentsProps {
  items?: TocItem[];
  /** When true, TOC is collapsible (used for mobile inline placement) */
  collapsible?: boolean;
  /** Visual variant for TOC ("inline", "sidebar" for sticky desktop rail, "mobile-footer" for discreet bottom drawer) */
  variant?: "inline" | "sidebar" | "mobile-footer";
}

export default function BlogTableOfContents({
  items,
  collapsible = false,
  variant = "inline",
}: BlogTableOfContentsProps) {
  const headings = useMemo(() => items ?? [], [items]);
  const [activeId, setActiveId] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);

  const sidebarHeadings = useMemo(() => {
    const h2Only = headings.filter((h) => h.level === 2);
    return h2Only.length > 0 ? h2Only : headings;
  }, [headings]);

  const resolvedActiveId =
    activeId && headings.some((h) => h.id === activeId)
      ? activeId
      : (headings[0]?.id ?? "");

  useEffect(() => {
    if (variant !== "mobile-footer" || !isExpanded) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsExpanded(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [variant, isExpanded]);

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
    if (collapsible || variant === "mobile-footer") setIsExpanded(false);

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
        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
          Índice
        </p>
        <ul className="space-y-1 border-l border-zinc-200 dark:border-zinc-800">
          {sidebarHeadings.map((item) => {
            const isActive = resolvedActiveId === item.id;
            return (
              <li key={item.id}>
                <a
                  href={`#${item.id}`}
                  aria-current={isActive ? "location" : undefined}
                  onClick={(e) => handleHeadingClick(e, item.id)}
                  className={`-ml-px flex min-h-[44px] items-center border-l-2 py-2 pl-3.5 text-[15px] leading-[1.45] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:focus-visible:outline-zinc-100 ${
                    isActive
                      ? "border-[#BA2221] font-bold text-[#0A2540] dark:border-red-400 dark:text-zinc-50"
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

  if (variant === "mobile-footer") {
    return (
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setIsExpanded(true)}
          aria-expanded={isExpanded}
          aria-controls="mobile-toc-drawer"
          aria-label="Abrir índice do artigo"
          style={{
            bottom: "var(--podcast-player-offset, 0px)",
            paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))",
          }}
          className="fixed inset-x-0 z-40 flex min-h-[48px] w-full cursor-pointer items-center justify-between border-t border-[#E2E8F0] bg-[#FFFFFF]/95 px-4 pt-2.5 text-sm font-bold text-[#0A2540] shadow-[0_-4px_16px_rgba(10,37,64,0.08)] backdrop-blur-sm transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:border-zinc-800 dark:bg-zinc-950/95 dark:text-zinc-100"
        >
          <span className="inline-flex items-center gap-2">
            <List className="h-4 w-4 shrink-0 text-[#BA2221] dark:text-red-400" aria-hidden="true" />
            <span>Índice do artigo</span>
          </span>
          <ChevronUp className="h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-300" aria-hidden="true" />
        </button>

        {isExpanded && (
          <div
            id="mobile-toc-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Índice do artigo"
            className="fixed inset-0 z-50 flex flex-col justify-end bg-black/40 backdrop-blur-[1px]"
            onClick={() => setIsExpanded(false)}
          >
            <div
              className="w-full max-h-[70dvh] flex flex-col rounded-t-2xl border-t border-zinc-200 bg-white px-4 pb-6 pt-4 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-center justify-between border-b border-zinc-200 pb-3 dark:border-zinc-800">
                <span className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#0A2540] dark:text-zinc-100">
                  <List className="h-4 w-4 text-[#BA2221] dark:text-red-400" aria-hidden="true" />
                  Índice do artigo
                </span>
                <button
                  type="button"
                  onClick={() => setIsExpanded(false)}
                  aria-label="Fechar índice do artigo"
                  className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-zinc-600 hover:bg-zinc-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:text-zinc-300 dark:hover:bg-zinc-800"
                >
                  <X className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
              <nav aria-label="Navegação do índice do artigo" className="overflow-y-auto overscroll-contain">
                <ul className="divide-y divide-article-divider">
                  {sidebarHeadings.map((item) => {
                    const isActive = resolvedActiveId === item.id;
                    return (
                      <li key={item.id}>
                        <a
                          href={`#${item.id}`}
                          aria-current={isActive ? "location" : undefined}
                          onClick={(e) => handleHeadingClick(e, item.id)}
                          className={`flex min-h-[44px] items-center py-2.5 text-sm leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 ${
                            isActive
                              ? "font-bold text-[#BA2221] dark:text-red-400"
                              : "font-medium text-zinc-800 dark:text-zinc-200"
                          }`}
                        >
                          {item.text}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </nav>
            </div>
          </div>
        )}
      </div>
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
