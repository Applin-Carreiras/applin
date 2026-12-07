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
    <ul className="divide-y divide-article-divider text-sm sm:text-base">
      {headings.map((item) => (
        <li
          key={item.id}
          style={{ paddingLeft: item.level === 3 ? "1rem" : "0" }}
        >
          <a
            href={`#${item.id}`}
            aria-current={activeId === item.id ? "location" : undefined}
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
            className={`flex min-h-[48px] items-center py-2.5 text-sm leading-snug hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 sm:text-base ${
              activeId === item.id
                ? "font-bold text-zinc-950 dark:text-zinc-50"
                : "text-zinc-800 dark:text-zinc-200"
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
        <List className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        <span>Neste artigo</span>
      </div>
      {tocList}
    </nav>
  );
}
