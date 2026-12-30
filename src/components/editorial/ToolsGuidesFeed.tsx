"use client";

import { useState } from "react";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "@/components/editorial/ArticleCard";

interface ToolsGuidesFeedProps {
  articles: readonly BlogRegistryPost[];
}

export default function ToolsGuidesFeed({ articles }: ToolsGuidesFeedProps) {
  const [visibleCount, setVisibleCount] = useState<number>(4);

  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  const handleCarregarMais = () => {
    setVisibleCount((prev) => Math.min(prev + 4, articles.length));
  };

  return (
    <section className="mt-14 border-t border-zinc-200 dark:border-zinc-800 pt-10 pb-12 sm:pb-16" aria-labelledby="ultimos-guias-heading">
      {/* ─── Título da Seção no Estilo InfoMoney (| Linha Vertical) ─── */}
      <div className="mb-6">
        <h2
          id="ultimos-guias-heading"
          className="border-l-4 border-[#0A2540] dark:border-sky-400 pl-3 font-heading text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50"
        >
          Últimos Guias e Artigos
        </h2>
      </div>

      {/* ─── Grid de 4 Colunas ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} headingLevel="h3" />
        ))}
      </div>

      {/* ─── Botão Centralizado "Carregar mais" (Estilo InfoMoney) ─── */}
      <div className="mt-10 flex justify-center">
        {hasMore ? (
          <button
            type="button"
            onClick={handleCarregarMais}
            className="flex min-h-[48px] items-center justify-center rounded-full bg-black dark:bg-white px-8 py-3 text-sm font-bold text-white dark:text-black shadow-xs hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors cursor-pointer"
          >
            Carregar mais
          </button>
        ) : (
          <Link
            href="/#feed-artigos"
            className="flex min-h-[48px] items-center justify-center rounded-full bg-[#0A2540] px-8 py-3 text-sm font-bold text-white shadow-xs hover:bg-[#061526] transition-colors"
          >
            Ver todos os guias no acervo →
          </Link>
        )}
      </div>
    </section>
  );
}
