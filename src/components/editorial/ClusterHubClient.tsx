"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "@/components/editorial/ArticleCard";

interface ClusterHubClientProps {
  articles: readonly BlogRegistryPost[];
  searchPlaceholder: string;
  clusterLabel: string;
}

export default function ClusterHubClient({
  articles,
  searchPlaceholder,
  clusterLabel,
}: ClusterHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredArticles = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return articles;

    return articles.filter(
      (article) =>
        article.title.toLowerCase().includes(term) ||
        article.description.toLowerCase().includes(term) ||
        article.category.toLowerCase().includes(term),
    );
  }, [searchTerm, articles]);

  if (articles.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Novos conteúdos de {clusterLabel} em preparação
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
          Nossa redação está preparando os próximos guias práticos desta editoria. Enquanto isso, explore todos os artigos e ferramentas gratuitas do portal.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/ferramentas"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#061526]"
          >
            Ver ferramentas gratuitas
          </Link>
          <Link
            href="/#feed-artigos"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
          >
            Explorar guias e artigos
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {/* ─── Campo de Busca (Padrão /noticias, /ferramentas e /podcasts) ─── */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={searchPlaceholder}
          aria-label={`Buscar em ${clusterLabel}`}
          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Grade de 4 Colunas Simétrica (Idêntica a /noticias, /ferramentas e /podcasts) ─── */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" aria-label={`Artigos de ${clusterLabel}`}>
        {filteredArticles.map((article) => (
          <ArticleCard key={article.slug} article={article} headingLevel="h2" />
        ))}
      </section>

      {filteredArticles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum conteúdo encontrado para &quot;{searchTerm}&quot; em {clusterLabel}.
        </div>
      )}
    </div>
  );
}
