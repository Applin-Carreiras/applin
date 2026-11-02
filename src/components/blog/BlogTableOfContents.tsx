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
}

export default function BlogTableOfContents({ items, collapsible = false }: BlogTableOfContentsProps) {
  const [activeId, setActiveId] = useState<string>("");
  const [isExpanded, setIsExpanded] = useState(false);
  const headings = useMemo(() => items ?? [], [items]);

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
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.1 }
    );

    headings.forEach((heading) => {
      const el = document.getElementById(heading.id);
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [headings]);

  if (headings.length === 0) return null;

  const tocList = (
    <ul className="mt-2 space-y-1 text-sm sm:text-base">
      {headings.map((item) => (
        <li
          key={item.id}
          style={{ paddingLeft: item.level === 3 ? "0.75rem" : "0" }}
        >
          <a
            href={`#${item.id}`}
            onClick={(e) => {
              e.preventDefault();
              const el = document.getElementById(item.id);
              if (el) {
                const yOffset = -90;
                const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: y, behavior: "smooth" });
                setActiveId(item.id);
                if (collapsible) setIsExpanded(false);
              }
            }}
            className={`block py-2 text-sm leading-6 md:text-base ${
              activeId === item.id
                ? "font-semibold text-zinc-900 dark:text-zinc-100 underline decoration-emerald-600 underline-offset-4"
                : "text-zinc-700 dark:text-zinc-300 hover:text-zinc-900 dark:hover:text-zinc-100 hover:underline"
            }`}
          >
            {item.text}
          </a>
        </li>
      ))}
    </ul>
  );

  if (collapsible) {
    return (
      <nav className="rounded-xl border border-border/80 bg-muted/20" aria-label="Índice do artigo">
        <button
          type="button"
          onClick={() => setIsExpanded((prev) => !prev)}
          className="flex min-h-[48px] w-full items-center justify-between gap-2 px-4 py-3 text-sm sm:text-base font-medium text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-muted/40 focus-visible:outline-2 focus-visible:outline-emerald-600 focus-visible:outline-offset-2 rounded-xl"
          aria-expanded={isExpanded}
        >
          <span className="flex items-center gap-2.5">
            <List className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
            <span className="tracking-wide">Neste artigo</span>
          </span>
          <ChevronDown
            className={`h-4 w-4 text-muted-foreground transition-transform duration-200 ${isExpanded ? "rotate-180" : ""}`}
            aria-hidden="true"
          />
        </button>
        {isExpanded && (
          <div className="border-t border-border/50 px-4 py-3 max-h-[50vh] overflow-y-auto">
            {tocList}
          </div>
        )}
      </nav>
    );
  }

  return (
    <nav className="border-t border-border pt-5" aria-label="Índice do artigo">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <List className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
        <span>Neste artigo</span>
      </div>
      {tocList}
    </nav>
  );
}
