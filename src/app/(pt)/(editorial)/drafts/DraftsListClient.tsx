"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import type { RemoteArticleListItem } from "@/lib/editorial/articleService";

interface DraftsListClientProps {
  drafts: RemoteArticleListItem[];
}

export default function DraftsListClient({ drafts }: DraftsListClientProps) {
  const [activeTab, setActiveTab] = useState<"all" | "article" | "news">("all");
  const [searchQuery, setSearchQuery] = useState("");

  const counts = useMemo(() => {
    let news = 0;
    let articles = 0;
    for (const d of drafts) {
      const isNews =
        d.type === "news" || d.category === "noticias" || d.cluster === "noticias";
      if (isNews) news++;
      else articles++;
    }
    return { all: drafts.length, news, articles };
  }, [drafts]);

  const filteredDrafts = useMemo(() => {
    return drafts.filter((item) => {
      const isNews =
        item.type === "news" || item.category === "noticias" || item.cluster === "noticias";
      if (activeTab === "news" && !isNews) return false;
      if (activeTab === "article" && isNews) return false;

      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchesTitle = item.title?.toLowerCase().includes(q);
        const matchesDesc = (item.description || item.excerpt || "").toLowerCase().includes(q);
        const matchesSlug = item.slug?.toLowerCase().includes(q);
        if (!matchesTitle && !matchesDesc && !matchesSlug) return false;
      }
      return true;
    });
  }, [drafts, activeTab, searchQuery]);

  if (drafts.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-12 text-center shadow-sm">
        <span className="mx-auto block text-4xl">📝</span>
        <h2 className="mt-4 text-base font-semibold text-stone-800">
          Nenhum rascunho pendente no momento
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-stone-500">
          Quando seus agentes de IA ou crons gerarem conteúdos com status de rascunho, eles
          aparecerão aqui para validação visual e publicação em 1 clique.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Barra de Filtros e Busca */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
        {/* Tabs de Filtro de Tipo */}
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "all"
                ? "bg-stone-900 text-white shadow-sm"
                : "bg-stone-100 text-stone-700 hover:bg-stone-200"
            }`}
          >
            Todos
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                activeTab === "all" ? "bg-stone-700 text-stone-200" : "bg-stone-200 text-stone-600"
              }`}
            >
              {counts.all}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("article")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "article"
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
            }`}
          >
            📚 Artigos do Blog
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                activeTab === "article"
                  ? "bg-indigo-700 text-indigo-100"
                  : "bg-indigo-200 text-indigo-800"
              }`}
            >
              {counts.articles}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("news")}
            className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
              activeTab === "news"
                ? "bg-sky-600 text-white shadow-sm"
                : "bg-sky-50 text-sky-700 hover:bg-sky-100"
            }`}
          >
            📰 Notícias
            <span
              className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold ${
                activeTab === "news"
                  ? "bg-sky-700 text-sky-100"
                  : "bg-sky-200 text-sky-800"
              }`}
            >
              {counts.news}
            </span>
          </button>
        </div>

        {/* Input de Busca */}
        <div className="w-full sm:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filtrar por título, slug..."
            className="w-full rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-900 placeholder-stone-400 focus:border-stone-400 focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Grid de Rascunhos */}
      {filteredDrafts.length === 0 ? (
        <div className="rounded-xl border border-stone-200 bg-white p-8 text-center text-sm text-stone-500 shadow-sm">
          Nenhum rascunho encontrado para o filtro selecionado.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDrafts.map((item) => {
            const isNews =
              item.type === "news" ||
              item.category === "noticias" ||
              item.cluster === "noticias";
            const destination = isNews ? `/noticias/${item.slug}` : `/blog/${item.slug}`;
            const coverImage = item.media?.coverHorizontal || item.media?.coverSquare;

            const statusBadge =
              item.status === "review" ? (
                <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                  🟠 Em Revisão
                </span>
              ) : (
                <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs font-medium text-stone-700 border border-stone-200">
                  🟡 Rascunho
                </span>
              );

            const typeBadge = isNews ? (
              <span className="rounded-md bg-sky-100 px-2 py-0.5 text-xs font-bold text-sky-800 border border-sky-300">
                📰 Notícia
              </span>
            ) : (
              <span className="rounded-md bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-800 border border-indigo-300">
                📚 Artigo Blog
              </span>
            );

            return (
              <article
                key={item.id || item.slug}
                className="flex flex-col justify-between overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
              >
                <div>
                  {/* Capa */}
                  {coverImage ? (
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                      <Image
                        src={coverImage}
                        alt={item.title || "Imagem do rascunho"}
                        fill
                        className="object-cover transition duration-300 hover:scale-105"
                        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[16/9] w-full items-center justify-center bg-stone-100 text-stone-400">
                      <span className="text-3xl">{isNews ? "📰" : "📄"}</span>
                    </div>
                  )}

                  {/* Conteúdo do Card */}
                  <div className="p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        {typeBadge}
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                          {item.category || item.cluster || "Editorial"}
                        </span>
                      </div>
                      {statusBadge}
                    </div>

                    <h3 className="mt-2.5 text-base font-bold leading-snug text-stone-900 line-clamp-2">
                      {item.title}
                    </h3>

                    {item.description || item.excerpt ? (
                      <p className="mt-2 text-xs leading-relaxed text-stone-600 line-clamp-3">
                        {item.description || item.excerpt}
                      </p>
                    ) : null}

                    {/* Linha de destino pós-publicação */}
                    <div className="mt-3 rounded bg-stone-50 p-2 text-[11px] text-stone-600 border border-stone-100">
                      Destino após aprovação:{" "}
                      <code className="font-mono font-semibold text-stone-800">{destination}</code>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-3 text-[11px] text-stone-500">
                      <span>Autor: {item.authorName || "Genildo Burgos"}</span>
                      <span>ID: {item.id?.slice(0, 8)}</span>
                    </div>
                  </div>
                </div>

                {/* Ação de rodapé */}
                <div className="border-t border-stone-100 bg-stone-50/50 p-4">
                  <Link
                    href={`/drafts/${item.slug}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-stone-800"
                  >
                    Visualizar Preview & Publicar {isNews ? "Notícia" : "Artigo"} ↗
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
