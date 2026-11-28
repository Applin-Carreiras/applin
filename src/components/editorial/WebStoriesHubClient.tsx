"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { DynamoWebStoryRecord } from "@/lib/db/dynamoWebStories";

interface WebStoriesHubClientProps {
  stories: readonly DynamoWebStoryRecord[];
}

export default function WebStoriesHubClient({
  stories,
}: WebStoriesHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStories = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return stories;

    return stories.filter(
      (story) =>
        story.title.toLowerCase().includes(term) ||
        story.description.toLowerCase().includes(term) ||
        story.category.toLowerCase().includes(term),
    );
  }, [searchTerm, stories]);

  if (stories.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <h2 className="font-serif text-2xl font-bold text-slate-900">
          Novos Web Stories em preparação
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
          Nossa redação está preparando os próximos resumos visuais sobre
          regras trabalhistas e benefícios. Enquanto isso, explore as notícias e
          guias completos.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/noticias"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#061526]"
          >
            Ver últimas notícias
          </Link>
          <Link
            href="/ferramentas"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-slate-100"
          >
            Ferramentas gratuitas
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
          placeholder="Buscar story por tema ou palavra-chave (ex: PIS/PASEP, salário mínimo, CAGED)..."
          aria-label="Buscar Web Story"
          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Grade de 4 Colunas Simétrica (Formato Retrato 3:4) ─── */}
      <section
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6"
        aria-label="Web Stories publicados"
      >
        {filteredStories.map((story) => (
          <a
            key={story.slug}
            href={`/web-stories/${story.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-slate-200 bg-[#0A2540] shadow-2xs transition-transform hover:-translate-y-0.5"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={story.posterPortraitUrl}
              alt={story.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#061526]/95 via-[#0A2540]/45 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4">
              <span className="inline-block rounded bg-[#BA2221] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white">
                {story.category || "Carreira"}
              </span>
              <h2 className="mt-2 font-serif text-base font-bold leading-snug text-white line-clamp-3">
                {story.title}
              </h2>
            </div>
          </a>
        ))}
      </section>

      {filteredStories.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum Web Story encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
