"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import type { EditorialCdnIndex } from "@/lib/editorial/cdnStore";
import { searchArticles, searchArticlesFromIndex, type SearchArticle } from "@/lib/editorial/searchArticles";
import SearchInput from "./SearchInput";
import SearchResults from "./SearchResults";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const EDITORIAL_INDEX_CDN_URL = "https://cdn.applin.com.br/editorial/index.json";
let searchCacheExpiresAt = 0;
let cachedSearchArticles: SearchArticle[] | null = null;

type LoadStatus = "idle" | "loading" | "ready" | "error";

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [articles, setArticles] = useState<SearchArticle[]>(
    () => cachedSearchArticles ?? []
  );
  const [loadStatus, setLoadStatus] = useState<LoadStatus>(
    () => (cachedSearchArticles ? "ready" : "idle")
  );
  const dialogRef = useRef<HTMLElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const updateQuery = useCallback((value: string) => setQuery(value), []);

  const handleClearQuery = useCallback(() => {
    setQuery("");
    setResetKey((k) => k + 1);
  }, []);

  const handleRetry = useCallback(() => {
    searchCacheExpiresAt = 0;
    setLoadStatus("loading");
    setReloadNonce((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!open) return;

    previousFocusRef.current = document.activeElement instanceof HTMLElement
      ? document.activeElement
      : null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        ).filter((el) => !el.hasAttribute("disabled") && el.tabIndex !== -1);

        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus({ preventScroll: true });
    };
  }, [onClose, open]);

  useEffect(() => {
    if (!open) return;
    if (cachedSearchArticles && Date.now() < searchCacheExpiresAt) {
      return;
    }

    let active = true;
    fetch(EDITORIAL_INDEX_CDN_URL)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json() as Promise<EditorialCdnIndex | null>;
      })
      .then((data) => {
        if (!active) return;
        if (!data?.items || !Array.isArray(data.items)) {
          throw new Error("Invalid search index payload");
        }
        const mapped = searchArticlesFromIndex(data.items);
        searchCacheExpiresAt = Date.now() + 300_000;
        cachedSearchArticles = mapped;
        setArticles(mapped);
        setLoadStatus("ready");
      })
      .catch(() => {
        if (!active) return;
        setLoadStatus("error");
      });

    return () => {
      active = false;
    };
  }, [open, reloadNonce]);

  if (!open) return null;
  const resolvedArticles =
    articles.length > 0 ? articles : (cachedSearchArticles ?? []);
  const effectiveStatus: LoadStatus =
    loadStatus === "error"
      ? "error"
      : resolvedArticles.length > 0
        ? "ready"
        : "loading";
  const results = effectiveStatus === "ready" ? searchArticles(resolvedArticles, query) : [];

  return (
    <div
      className="editorial fixed inset-0 z-60 bg-black/60 backdrop-blur-xs p-4 sm:p-8 overflow-y-auto"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="search-title"
        className="mx-auto mt-8 sm:mt-12 max-w-2xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7 text-zinc-900 dark:text-zinc-100 shadow-2xl"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 id="search-title" className="text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            Pesquisar no Applin
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar pesquisa"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <form action="/busca" method="get" role="search">
          <SearchInput key={resetKey} onQueryChange={updateQuery} onClose={onClose} />
        </form>
        <SearchResults
          results={results}
          query={query}
          loading={effectiveStatus === "loading"}
          error={effectiveStatus === "error"}
          onRetry={handleRetry}
          onClearQuery={handleClearQuery}
          onSelect={onClose}
        />
      </section>
    </div>
  );
}
