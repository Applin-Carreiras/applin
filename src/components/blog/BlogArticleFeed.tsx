"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import ArticleCard from "@/components/editorial/ArticleCard";
import type { BlogRegistryPost } from "@/lib/editorial/registry";

interface BlogArticleFeedProps {
  articles: readonly BlogRegistryPost[];
  initialVisible?: number;
  pageSize?: number;
  currentCategory?: string;
  currentSort?: string;
}

export default function BlogArticleFeed({
  articles,
  initialVisible = 12,
  pageSize = 12,
  currentCategory,
  currentSort,
}: BlogArticleFeedProps) {
  const [visibleCount, setVisibleCount] = useState(
    Math.min(articles.length, Math.max(pageSize, initialVisible))
  );
  const [announcedMessage, setAnnouncedMessage] = useState<string>("");

  const total = articles.length;
  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < total;

  function handleLoadMore() {
    const newCount = Math.min(total, visibleCount + pageSize);
    setVisibleCount(newCount);
    const nextPage = Math.ceil(newCount / pageSize);

    // Atualização transparente da URL via History API sem disparar recarregamento nem scroll jump
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (nextPage > 1) {
        params.set("pagina", String(nextPage));
      } else {
        params.delete("pagina");
      }
      const newQuery = params.toString();
      const newUrl = newQuery ? `${window.location.pathname}?${newQuery}` : window.location.pathname;
      window.history.replaceState(null, "", newUrl);
    }

    setAnnouncedMessage(`Mais artigos carregados.`);
  }

  function buildFallbackHref(page: number): string {
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== "todos") {
      params.set("categoria", currentCategory);
    }
    if (currentSort && currentSort !== "recentes") {
      params.set("ordem", currentSort);
    }
    if (page > 1) {
      params.set("pagina", String(page));
    }
    const query = params.toString();
    return query ? `/blog?${query}` : "/blog";
  }

  if (total === 0) {
    return (
      <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center">
        <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
          Nenhum guia encontrado para esta categoria no momento.
        </p>
      </div>
    );
  }

  const currentPage = Math.ceil(visibleCount / pageSize);

  return (
    <div className="space-y-10">
      {/* Live Region para leitores de tela (Acessibilidade WCAG 2.2) */}
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {announcedMessage}
      </div>

      {/* Grid de Artigos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {visibleArticles.map((article) => (
          <ArticleCard
            key={article.articleId || article.slug}
            article={article}
            headingLevel="h3"
          />
        ))}
      </div>

      {/* Botão Único de Carregar Mais */}
      {hasMore && (
        <div className="flex flex-col items-center justify-center pt-8 border-t border-zinc-200 dark:border-zinc-800">
          <button
            type="button"
            onClick={handleLoadMore}
            className="inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-8 py-3 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer shadow-xs active:scale-[0.99]"
          >
            <span>Carregar mais</span>
            <ChevronDown className="h-5 w-5 text-zinc-500 dark:text-zinc-400" aria-hidden="true" />
          </button>

          {/* Fallback semântico para robôs e navegadores sem JS */}
          <noscript>
            <a
              href={buildFallbackHref(currentPage + 1)}
              className="mt-3 text-sm font-medium text-emerald-700 underline"
            >
              Página seguinte
            </a>
          </noscript>
        </div>
      )}
    </div>
  );
}
