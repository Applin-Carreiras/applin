"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Play, Pause, ArrowRight } from "lucide-react";
import { useGlobalPodcast, type GlobalPodcastEpisode } from "@/components/editorial/GlobalPodcastProvider";
import BlogPaginationNav from "@/components/blog/BlogPaginationNav";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

export interface PodcastHubEpisodeItem extends GlobalPodcastEpisode {
  description: string;
  publishedAt: string;
  episodeNumber: string;
  coverImage: string;
  categoryLabel: string;
}

interface PodcastHubClientProps {
  episodes: readonly PodcastHubEpisodeItem[];
  allEpisodes: readonly PodcastHubEpisodeItem[];
  currentPage: number;
  totalPages: number;
}

export default function PodcastHubClient({
  episodes,
  allEpisodes,
  currentPage,
  totalPages,
}: PodcastHubClientProps) {
  const globalPodcast = useGlobalPodcast();
  const [searchTerm, setSearchTerm] = useState("");

  const term = searchTerm.trim().toLowerCase();
  const visibleEpisodes = term
    ? allEpisodes.filter(
      (ep) =>
        ep.title.toLowerCase().includes(term) ||
        ep.description.toLowerCase().includes(term) ||
        ep.categoryLabel.toLowerCase().includes(term),
    )
    : episodes;

  if (episodes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      {/* ─── Campo de Busca de Episódios ─── */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar episódio por profissão ou tema..."
          aria-label="Buscar episódio do podcast"
          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Lista Editorial em 1 Coluna (Estilo G1 Podcasts) ─── */}
      {visibleEpisodes.length > 0 && (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {visibleEpisodes.map((ep) => {
            const isCurrent = ep.slug === globalPodcast?.activeEpisode?.slug;
            const isCurrentPlaying = isCurrent && globalPodcast?.isPlaying;
            const guideHref = `/blog/${ep.slug}`;
            const podcastHref = `${guideHref}#podcast`;
            const formattedDate = formatEditorialDate(ep.publishedAt);

            return (
              <article
                key={ep.slug}
                id={ep.slug}
                className={`group flex flex-col sm:flex-row items-start gap-5 p-5 sm:p-6 transition-colors ${
                  isCurrent ? "bg-red-50/35" : "hover:bg-slate-50/70"
                }`}
              >
                <Link
                  href={podcastHref}
                  aria-label={ep.title}
                  className="relative block aspect-video w-full sm:w-64 shrink-0 overflow-hidden rounded-xl bg-[#0A2540] focus-visible:ring-4 focus-visible:ring-[#BA2221]"
                >
                  <Image
                    src={ep.coverImage}
                    alt={ep.title}
                    fill
                    sizes="(min-width: 640px) 256px, 100vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                  <span className="absolute bottom-2 left-2 rounded-md bg-black/75 px-2 py-1 text-sm font-semibold text-white">
                    {ep.durationLabel}
                  </span>
                </Link>

                {/* Conteúdo Editorial Amplo */}
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                      <span>{ep.episodeNumber}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        •
                      </span>
                      <span className="text-slate-600">{ep.categoryLabel}</span>
                      {formattedDate && (
                        <time dateTime={ep.publishedAt} className="text-sm font-semibold text-slate-700">
                          {formattedDate}
                        </time>
                      )}
                    </div>

                    <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-bold leading-snug text-[#0A2540]">
                      <Link
                        href={podcastHref}
                        className="hover:text-[#BA2221] hover:underline transition-colors"
                      >
                        {ep.title}
                      </Link>
                    </h2>

                    <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {ep.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    {ep.audioUrl && (
                      <button
                        type="button"
                        onClick={() => globalPodcast?.playEpisode(ep)}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-xl px-4 py-2 text-sm font-bold transition cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] ${
                          isCurrentPlaying
                            ? "bg-[#BA2221] text-white hover:bg-[#9d1a19]"
                            : "bg-[#0A2540] text-white hover:bg-[#0f3459]"
                        }`}
                      >
                        {isCurrentPlaying ? (
                          <Pause className="size-4 fill-current" aria-hidden="true" />
                        ) : (
                          <Play className="size-4 fill-current" aria-hidden="true" />
                        )}
                        {isCurrentPlaying ? "Pausar episódio" : "Ouvir episódio"}
                      </button>
                    )}

                    <Link
                      href={guideHref}
                      className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-[#BA2221] hover:underline transition-colors"
                    >
                      <span>Ler guia completo</span>
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {!term && (
        <BlogPaginationNav
          basePath="/podcasts"
          currentPage={currentPage}
          totalPages={totalPages}
          pageParam="page"
          ariaLabel="Paginação de episódios"
        />
      )}

      {visibleEpisodes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum episódio encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
