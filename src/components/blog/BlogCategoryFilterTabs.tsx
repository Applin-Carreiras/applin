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
  basePath?: string;
}

export default function BlogCategoryFilterTabs({
  initialCategory,
  articleCounts: _articleCounts,
  initialSort = "recentes",
  basePath = "/",
}: BlogCategoryFilterTabsProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentQuery = searchParams ? searchParams.get("categoria") : null;
  const currentSort = (searchParams ? searchParams.get("ordem") : null) || initialSort;
  const activeCategoryId = normalizeCategoryQuery(currentQuery || initialCategory);

  function resolvePath(query: string) {
    const cleanBase = basePath === "/" ? "" : basePath.replace(/\/+$/, "");
    if (!query) return cleanBase || "/";
    return `${cleanBase}/?${query}`.replace(/^\/\//, "/");
  }

  function handleSortChange(newSort: string) {
    const params = new URLSearchParams();
    if (activeCategoryId && activeCategoryId !== "todos") {
      params.set("categoria", activeCategoryId);
    }
    if (newSort && newSort !== "recentes") {
      params.set("ordem", newSort);
    }
    const query = params.toString();
    const targetUrl = resolvePath(query);
    router.push(targetUrl, { scroll: false });
  }

  return (
    <nav
      aria-label="Filtrar e ordenar artigos por categoria"
      className="w-full my-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800"
    >
      {/* Abas de Categoria Minimalistas em Formato Editorial (Underline Tabs) */}
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="flex items-center gap-6 sm:gap-8 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none"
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
          const href = resolvePath(queryString);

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
              className={`inline-flex items-center shrink-0 min-h-[48px] py-3 text-sm sm:text-base font-semibold border-b-2 transition-colors cursor-pointer select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white ${
                isActive
                  ? "text-zinc-900 dark:text-zinc-50 border-zinc-900 dark:border-white font-bold"
                  : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 border-transparent font-medium"
              }`}
            >
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* Seletor de Ordenação Discreto */}
      <div className="flex items-center self-end md:self-auto shrink-0 gap-2 pb-2 md:pb-0">
        <label
          htmlFor="blog-sort-select"
          className="text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400 flex items-center gap-1.5"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
          <span>Ordenar:</span>
        </label>
        <div className="relative">
          <select
            id="blog-sort-select"
            value={currentSort}
            onChange={(e) => handleSortChange(e.target.value)}
            aria-label="Ordenar artigos"
            className="min-h-[40px] rounded-lg border border-zinc-200 dark:border-zinc-800 bg-transparent px-3 py-1.5 text-sm font-medium text-zinc-700 dark:text-zinc-300 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer"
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
