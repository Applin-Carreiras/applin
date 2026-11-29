"use client";

import { X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { searchArticles } from "@/lib/editorial/searchArticles";
import SearchInput from "./SearchInput";
import SearchResults from "./SearchResults";

interface SearchOverlayProps {
  open: boolean;
  onClose: () => void;
}

const EDITORIAL_INDEX_CDN_URL = "https://cdn.applin.com.br/editorial/index.json";
let cachedSearchArticles: BlogRegistryPost[] | null = null;

export default function SearchOverlay({ open, onClose }: SearchOverlayProps) {
  const [query, setQuery] = useState("");
  const [articles, setArticles] = useState<BlogRegistryPost[]>(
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
    if (!open || cachedSearchArticles) return;
    let active = true;
    fetch(EDITORIAL_INDEX_CDN_URL)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { items?: Array<Record<string, unknown>> } | null) => {
        if (!active || !data?.items) return;
        const mapped = data.items
          .filter((item) => item.status === "published")
          .map((item) => ({
            articleId: (item.id || item.slug) as BlogRegistryPost["articleId"],
            slug: item.slug as BlogRegistryPost["slug"],
            title: String(item.title || ""),
            description: String(item.description || item.title || ""),
            excerpt: String(
              item.excerpt || item.description || item.title || ""
            ),
            category: String(item.category || "Carreira & Nichos"),
            type: (item.type as BlogRegistryPost["type"]) || "article",
            status: "published" as const,
            locale: "pt-BR" as const,
            cluster: (item.cluster as BlogRegistryPost["cluster"]) || "carreira",
          })) as BlogRegistryPost[];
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
