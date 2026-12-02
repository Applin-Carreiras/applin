"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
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

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState<SearchArticle[]>(
    () => cachedSearchArticles ?? []
  );
  const updateQuery = useCallback((value: string) => setQuery(value), []);

  useEffect(() => {
    if (!open) return;
    const closeOnEscape = (event: KeyboardEvent) =>
      event.key === "Escape" && onClose();
    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [onClose, open]);

  useEffect(() => {
    if (!open || Date.now() < searchCacheExpiresAt) return;
    let active = true;
    fetch(EDITORIAL_INDEX_CDN_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: EditorialCdnIndex | null) => {
        if (!active || !data?.items) return;
        const mapped = searchArticlesFromIndex(data.items);
        searchCacheExpiresAt = Date.now() + 300_000;
        cachedSearchArticles = mapped;
        setArticles(mapped);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [open]);

  if (!open) return null;
  const results = searchArticles(articles, query);

  return (
    <div
      className="editorial fixed inset-0 z-60 bg-black/60 backdrop-blur-xs p-4 sm:p-8"
      onMouseDown={(event) => event.target === event.currentTarget && onClose()}
    >
      <section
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
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg p-2 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white transition-colors"
          >
            <X className="h-6 w-6" aria-hidden="true" />
          </button>
        </div>
        <form action="/busca" method="get" role="search">
          <SearchInput onQueryChange={updateQuery} onClose={onClose} />
        </form>
        <SearchResults results={results} query={query} onSelect={onClose} />
      </section>
    </div>
  );
}
