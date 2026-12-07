"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface WebStoriesHubClientProps {
  stories: readonly WebStoryRecord[];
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
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center shadow-2xs">
        <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Novos Web Stories em preparação
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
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
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-2.5 text-sm font-bold text-zinc-900 dark:text-zinc-100 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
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
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar story por tema ou palavra-chave (ex: PIS/PASEP, salário mínimo, CAGED)..."
          aria-label="Buscar Web Story"
          className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-11 pr-4 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 shadow-2xs focus:border-[#0A2540] dark:focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Grade de 4 Colunas Simétrica (Formato Retrato 3:4) ─── */}
      <section
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6"
        aria-label="Web Stories publicados"
      >
        {filteredStories.map((story) => {
          const storyDateIso = story.publishedAt || story.updatedAt;
          const formattedDate = formatEditorialDate(storyDateIso, "short");

          return (
            <a
              key={story.slug}
              href={`/web-stories/${story.slug}`}
              className="group flex flex-col"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.posterPortraitUrl}
                  alt={story.title}
                  width={300}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                />
                <div
                  className="pointer-events-none absolute inset-x-2.5 top-2.5 flex gap-1"
                  aria-hidden="true"
                >
                  <span className="h-0.5 flex-1 rounded-full bg-white/90 shadow-2xs" />
                  <span className="h-0.5 flex-1 rounded-full bg-white/45" />
                  <span className="h-0.5 flex-1 rounded-full bg-white/45" />
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <span>{story.category || "Carreira"}</span>
                  {formattedDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={storyDateIso} className="font-semibold normal-case tracking-normal">
                        {formattedDate}
                      </time>
                    </>
                  )}
                </div>
                <h2 className="font-sans text-sm sm:text-base font-bold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-3 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
                  {story.title}
                </h2>
              </div>
            </a>
          );
        })}
      </section>

      {filteredStories.length === 0 && (
        <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center text-sm text-zinc-500 dark:text-zinc-400 shadow-2xs">
          Nenhum Web Story encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
