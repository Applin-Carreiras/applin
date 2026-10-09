"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye, ExternalLink } from "lucide-react";
import type { DraftArticleRecord } from "@/lib/editorial/articleService";

interface PublishedViewProps {
  published: DraftArticleRecord[];
}

type TypeFilter = "all" | "article" | "news";

function isNewsRecord(item: DraftArticleRecord): boolean {
  return (
    item.type === "news" || item.category === "noticias" || item.cluster === "noticias"
  );
}

function formatDate(value?: string): string {
  if (!value) return "—";
  const ts = Date.parse(value);
  if (Number.isNaN(ts)) return "—";
  return new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium" }).format(new Date(ts));
}

export default function PublishedView({ published }: PublishedViewProps) {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [clusterFilter, setClusterFilter] = useState<string>("all");

  const statuses = useMemo(() => {
    const set = new Set<string>();
    for (const item of published) if (item.status) set.add(item.status);
    return Array.from(set).sort();
  }, [published]);

  const clusters = useMemo(() => {
    const set = new Set<string>();
    for (const item of published) {
      const c = item.cluster || item.category;
      if (c) set.add(c);
    }
    return Array.from(set).sort();
  }, [published]);

  const filtered = useMemo(() => {
    return published.filter((item) => {
      if (typeFilter !== "all") {
        const news = isNewsRecord(item);
        if (typeFilter === "news" && !news) return false;
        if (typeFilter === "article" && news) return false;
      }
      if (statusFilter !== "all" && item.status !== statusFilter) return false;
      if (clusterFilter !== "all" && (item.cluster || item.category) !== clusterFilter) {
        return false;
      }
      return true;
    });
  }, [published, typeFilter, statusFilter, clusterFilter]);

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-stone-900">Publicados</h2>
        <p className="mt-1 text-sm text-stone-500">
          {published.length} itens publicados. Use os filtros para localizar por tipo, status ou
          cluster.
        </p>
      </header>

      {/* Filtros */}
      <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex items-center gap-1.5">
          {(["all", "article", "news"] as TypeFilter[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTypeFilter(t)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                typeFilter === t
                  ? "bg-stone-900 text-white"
                  : "bg-stone-100 text-stone-700 hover:bg-stone-200"
              }`}
            >
              {t === "all" ? "Todos" : t === "article" ? "📚 Blog" : "📰 Notícias"}
            </button>
          ))}
        </div>

        <label className="flex flex-col gap-1 text-[11px] font-medium text-stone-500">
          Status
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          >
            <option value="all">Todos</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-[11px] font-medium text-stone-500">
          Cluster
          <select
            value={clusterFilter}
            onChange={(e) => setClusterFilter(e.target.value)}
            className="rounded-lg border border-stone-200 bg-stone-50 px-2.5 py-1.5 text-xs text-stone-900 focus:border-stone-400 focus:bg-white focus:outline-none"
          >
            <option value="all">Todos</option>
            {clusters.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Lista */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-10 text-center text-sm text-stone-500 shadow-sm">
          Nenhum artigo publicado para o filtro selecionado.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const news = isNewsRecord(item);
            const publicUrl = item.slug
              ? news
                ? `/noticias/${item.slug}`
                : `/blog/${item.slug}`
              : null;
            const cover = item.media?.coverHorizontal || item.media?.coverSquare;

            return (
              <li
                key={item.id || item.slug}
                className="flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm transition hover:shadow-md"
              >
                {cover ? (
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-100">
                    <Image
                      src={cover}
                      alt={item.media?.coverAlt || item.title || "Imagem do artigo"}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    />
                  </div>
                ) : (
                  <div className="flex aspect-[16/9] w-full items-center justify-center bg-stone-100 text-3xl text-stone-400">
                    {news ? "📰" : "📄"}
                  </div>
                )}

                <div className="flex flex-1 flex-col p-4">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-semibold uppercase tracking-wider text-stone-500">
                      {item.cluster || item.category || "Editorial"}
                    </span>
                    <span className="text-stone-400">{formatDate(item.publishedAt || item.updatedAt)}</span>
                  </div>
                  <h3 className="mt-2 line-clamp-2 text-sm font-bold leading-snug text-stone-900">
                    {item.title}
                  </h3>

                  <div className="mt-auto flex items-center gap-2 pt-3">
                    {publicUrl ? (
                      <Link
                        href={publicUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
                      >
                        <ExternalLink className="h-3 w-3" />
                        Público
                      </Link>
                    ) : null}
                    {item.slug ? (
                      <Link
                        href={`/drafts/${item.slug}`}
                        className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-50"
                      >
                        <Eye className="h-3 w-3" />
                        Preview
                      </Link>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
