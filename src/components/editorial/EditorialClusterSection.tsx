"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import ArticleCard from "@/components/editorial/ArticleCard";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import type { CategoryFilterItem } from "@/lib/editorial/categories";

interface EditorialClusterSectionProps {
  category: CategoryFilterItem;
  articles: readonly BlogRegistryPost[];
  viewAllHref?: string;
  totalCount?: number;
  isFirst?: boolean;
}

export default function EditorialClusterSection({
  category,
  articles,
  viewAllHref: _viewAllHref,
  totalCount,
  isFirst = false,
}: EditorialClusterSectionProps) {
  const [expanded, setExpanded] = useState(false);

  if (!articles || articles.length === 0) return null;

  const hasMore = articles.length > 4;
  const visibleArticles = expanded ? articles : articles.slice(0, 4);
  const remainingCount = articles.length - 4;

  return (
    <section
      id={`cluster-${category.id}`}
      aria-labelledby={`cluster-heading-${category.id}`}
      className={`scroll-mt-20 my-10 sm:my-14 ${isFirst ? "pt-2" : "border-t border-zinc-100 dark:border-zinc-800/50 pt-8 sm:pt-10"}`}
    >
      {/* CABEÇALHO DO CLUSTER TEMÁTICO */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block h-3 w-1.5 rounded-xs bg-[#BA2221]" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Tema Editorial
            </span>
            {typeof totalCount === "number" && totalCount > 0 && (
              <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {totalCount} {totalCount === 1 ? "guia" : "guias"}
              </span>
            )}
          </div>
          <h2
            id={`cluster-heading-${category.id}`}
            className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            {category.label}
          </h2>
          {category.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
              {category.description}
            </p>
          )}
        </div>

        {hasMore ? (
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 transition-colors hover:text-[#BA2221] dark:hover:text-[#BA2221] shrink-0 cursor-pointer min-h-[44px] py-1"
            aria-expanded={expanded}
            aria-controls={`cluster-grid-${category.id}`}
          >
            <span>
              {expanded
                ? `Recolher ${category.label}`
                : `Ver todos de ${category.label} (+${remainingCount})`}
            </span>
            <ChevronDown
              className={`h-4 w-4 transition-transform duration-200 text-[#BA2221] ${
                expanded ? "rotate-180" : ""
              }`}
              aria-hidden="true"
            />
          </button>
        ) : (
          <span className="inline-flex items-center gap-1.5 text-sm sm:text-base font-medium text-zinc-400 dark:text-zinc-500 shrink-0">
            <span>Ver todos de {category.label}</span>
          </span>
        )}
      </div>

      {/* GRID DE ARTIGOS DO CLUSTER */}
      <div
        id={`cluster-grid-${category.id}`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {visibleArticles.map((article) => (
          <ArticleCard
            key={article.articleId || article.slug}
            article={article}
            headingLevel="h3"
          />
        ))}
      </div>
    </section>
  );
}
