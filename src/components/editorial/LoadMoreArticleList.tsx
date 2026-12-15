"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";

interface LoadMoreArticleListProps {
  items: readonly ReactNode[];
  initialVisible?: number;
  pageSize?: number;
  listTag?: "ol" | "div";
  listClassName?: string;
  buttonLabel?: string;
}

/**
 * Progressive reveal wrapper for editorial article lists ("Carregar mais").
 * Receives pre-rendered server items so images, links, and metadata stay server-rendered.
 */
export default function LoadMoreArticleList({
  items,
  initialVisible = 5,
  pageSize = 5,
  listTag = "div",
  listClassName = "",
  buttonLabel = "Carregar mais",
}: LoadMoreArticleListProps) {
  const [visibleCount, setVisibleCount] = useState(
    Math.min(items.length, Math.max(1, initialVisible))
  );

  const visibleItems = items.slice(0, visibleCount);
  const hasMore = visibleCount < items.length;
  const ListContainer = listTag;

  return (
    <div>
      <ListContainer className={listClassName}>{visibleItems}</ListContainer>

      {hasMore && (
        <div className="mt-6 pb-6 sm:pb-8 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setVisibleCount((prev) => Math.min(items.length, prev + pageSize))
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-zinc-900 px-7 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:focus-visible:outline-zinc-100 cursor-pointer"
          >
            <span>{buttonLabel}</span>
            <ChevronDown className="size-4" aria-hidden="true" />
          </button>
          <span className="sr-only" aria-live="polite">
            Exibindo {visibleItems.length} de {items.length} publicações.
          </span>
        </div>
      )}
    </div>
  );
}
