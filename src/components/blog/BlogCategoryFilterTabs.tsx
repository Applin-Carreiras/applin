"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown } from "lucide-react";
import {
  BLOG_CATEGORY_FILTERS,
  normalizeCategoryQuery,
  type CategoryFilterItem,
} from "@/lib/editorial/categories";

export { BLOG_CATEGORY_FILTERS, normalizeCategoryQuery, type CategoryFilterItem };

export type BlogSortOrder = "recentes" | "rapida" | "az";

interface BlogCategoryFilterTabsProps {
  initialCategory?: string;
  articleCounts?: Record<string, number>;
  initialSort?: BlogSortOrder;
}

export default function BlogCategoryFilterTabs({
  initialCategory,
  articleCounts,
  initialSort = "recentes",
}: BlogCategoryFilterTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQuery = searchParams ? searchParams.get("categoria") : null;
  const currentSort = (searchParams ? searchParams.get("ordem") : null) || initialSort;
  const activeCategoryId = normalizeCategoryQuery(currentQuery || initialCategory);

  function handleSortChange(newSort: string) {
    const params = new URLSearchParams();
    if (activeCategoryId && activeCategoryId !== "todos") {
      params.set("categoria", activeCategoryId);
    }
    if (newSort && newSort !== "recentes") {
      params.set("ordem", newSort);
    }
    const query = params.toString();
    const targetUrl = query ? `/blog?${query}` : "/blog";
    router.push(targetUrl, { scroll: false });
  }

  return (
    <nav
      aria-label="Filtrar e ordenar artigos por categoria"
      className="w-full my-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4"
    >
      {/* Abas de Categoria com Scroll Horizontal Suave */}
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none"
      >
        {BLOG_CATEGORY_FILTERS.map((item) => {
          const isActive = activeCategoryId === item.id;
          const params = new URLSearchParams();
          if (item.queryValue) {
            params.set("categoria", item.queryValue);
          }
          if (currentSort && currentSort !== "recentes") {
            params.set("ordem", currentSort);
          }
          const queryString = params.toString();
          const href = queryString ? `/blog?${queryString}` : "/blog";
          const count = articleCounts?.[item.id];

          return (
            <Link
              key={item.id}
              href={href}
              scroll={false}
              role="tab"
              aria-selected={isActive}
              aria-controls="blog-articles-grid"
              id={`tab-${item.id}`}
              title={item.description}
              className={`inline-flex items-center justify-center shrink-0 min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full text-sm sm:text-base font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white select-none cursor-pointer ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 border border-zinc-900 dark:border-white shadow-sm ring-2 ring-zinc-900/10 dark:ring-white/10"
                  : "bg-white text-zinc-800 hover:bg-zinc-100 border border-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-700 dark:hover:bg-zinc-800"
              }`}
            >
              <span>{item.label}</span>
              {typeof count === "number" && (
                <span
                  className={`ml-2 text-xs font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-white/25 text-white dark:bg-zinc-950/20 dark:text-zinc-950"
                      : "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60"
                  }`}
                  aria-label={`${count} artigos`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Seletor de Ordenação com Acessibilidade e Alvo Tátil >= 48px */}
      <div className="flex items-center self-end md:self-auto shrink-0 gap-2">
        <label
          htmlFor="blog-sort-select"
          className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 sr-only sm:not-sr-only"
        >
          <ArrowUpDown className="h-4 w-4 text-zinc-500" aria-hidden="true" />
          <span>Ordenar:</span>
        </label>
        <div className="relative">
          <select
            id="blog-sort-select"
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Ordenar artigos"
            className="min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 shadow-xs focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer"
          >
            <option value="recentes">Mais recentes</option>
            <option value="rapida">Leitura rápida</option>
            <option value="az">Ordem alfabética (A-Z)</option>
          </select>
        </div>
      </div>
    </nav>
  );
}
