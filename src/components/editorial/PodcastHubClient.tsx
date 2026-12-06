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
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-600"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar episódio por profissão ou tema..."
          aria-label="Buscar episódio do podcast"
          className="min-h-12 w-full rounded-xl border border-slate-300 bg-white py-3 pr-4 pl-11 text-base text-slate-900 placeholder:text-slate-600 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]"
        />
      </div>

      {/* ─── Lista Editorial em 1 Coluna (Estilo G1 Podcasts) ─── */}
      {visibleEpisodes.length > 0 && (
        <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white shadow-2xs">
          {visibleEpisodes.map((ep) => {
            const isCurrentPlaying = globalPodcast?.isPlaying && ep.slug === globalPodcast.activeEpisode?.slug;
            const guideHref = `/blog/${ep.slug}`;
            const podcastHref = `${guideHref}#podcast`;
            const formattedDate = formatEditorialDate(ep.publishedAt, "long");

            return (
              <article
                key={ep.slug}
                id={ep.slug}
                className={`group flex flex-col items-start gap-4 p-4 transition-colors first:rounded-t-2xl last:rounded-b-2xl sm:flex-row sm:gap-6 sm:p-6 ${
                  isCurrentPlaying ? "bg-red-50 ring-1 ring-inset ring-[#BA2221]/35" : "hover:bg-slate-50/70"
                }`}
              >
                <Link
                  href={podcastHref}
                  aria-label={ep.title}
                  className="relative block aspect-video w-full shrink-0 overflow-hidden rounded-xl bg-[#0A2540] focus-visible:ring-4 focus-visible:ring-[#BA2221] sm:w-2/5 sm:max-w-64"
                >
                  <Image
                    src={ep.coverImage}
                    alt=""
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
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-sm text-slate-700">
                      <span className="font-bold text-[#9d1a19]">{ep.episodeNumber}</span>
                      <span className="font-semibold">{ep.categoryLabel}</span>
                      {formattedDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <time dateTime={ep.publishedAt}>{formattedDate}</time>
                        </>
                      )}
                    </div>

                    <h2 className="mt-2 font-serif text-xl font-bold leading-snug text-[#0A2540] sm:text-2xl">
                      <Link
                        href={podcastHref}
                        className="hover:text-[#BA2221] hover:underline transition-colors"
                      >
                        {ep.title}
                      </Link>
                    </h2>

                    <p className="mt-2 line-clamp-3 text-base leading-relaxed text-slate-700">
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
