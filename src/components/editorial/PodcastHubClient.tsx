"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Play, Pause, ArrowRight } from "lucide-react";
import { useGlobalPodcast } from "@/components/editorial/GlobalPodcastProvider";

export interface PodcastHubEpisodeItem {
  slug: string;
  title: string;
  description: string;
  spotifyUrl: string;
  amazonMusicUrl: string;
  rssContentUrl: string;
  audioUrl?: string;
  durationLabel: string;
  durationIso: string;
  totalSeconds: number;
  publishedAt: string;
  audioPersona: string;
  episodeNumber: string;
  coverImage: string;
  categoryLabel: string;
}

interface PodcastHubClientProps {
  episodes: readonly PodcastHubEpisodeItem[];
}

const INITIAL_VISIBLE_EPISODES = 8;

export default function PodcastHubClient({ episodes }: PodcastHubClientProps) {
  const globalPodcast = useGlobalPodcast();
  const [localSlug, setLocalSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");
  const [showAll, setShowAll] = useState(false);

  const activeSlug =
    globalPodcast?.activeEpisode &&
    episodes.some((e) => e.slug === globalPodcast.activeEpisode?.slug)
      ? globalPodcast.activeEpisode.slug
      : localSlug;

  const isGlobalPlaying = Boolean(globalPodcast?.isPlaying);

  const filteredEpisodes = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return episodes;
    return episodes.filter(
      (ep) =>
        ep.title.toLowerCase().includes(term) ||
        ep.description.toLowerCase().includes(term) ||
        ep.categoryLabel.toLowerCase().includes(term),
    );
  }, [searchTerm, episodes]);

  if (episodes.length === 0) {
    return null;
  }

  const handleSelectEpisode = (slug: string) => {
    const target = episodes.find((e) => e.slug === slug);
    if (!target) return;

    setLocalSlug(slug);
    if (globalPodcast) {
      globalPodcast.playEpisode(target);
    }
  };

  const visibleEpisodes =
    showAll || searchTerm.trim().length > 0
      ? filteredEpisodes
      : filteredEpisodes.slice(0, INITIAL_VISIBLE_EPISODES);
  const hasMore =
    searchTerm.trim().length === 0 &&
    filteredEpisodes.length > INITIAL_VISIBLE_EPISODES &&
    !showAll;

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
            const isCurrent = ep.slug === activeSlug;
            const isCurrentPlaying = isCurrent && isGlobalPlaying;

            return (
              <article
                key={ep.slug}
                className={`group flex flex-col sm:flex-row items-start gap-5 p-5 sm:p-6 transition-colors ${
                  isCurrent ? "bg-red-50/35" : "hover:bg-slate-50/70"
                }`}
              >
                {/* Capa 16:9 Limpa com Play no Canto Inferior Esquerdo + Minutagem */}
                <button
                  type="button"
                  onClick={() => handleSelectEpisode(ep.slug)}
                  aria-label={
                    isCurrentPlaying
                      ? `Pausar ${ep.title}`
                      : `Ouvir ${ep.title}`
                  }
                  className="relative aspect-video w-full sm:w-64 shrink-0 overflow-hidden rounded-xl bg-[#0A2540] text-left cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#BA2221]"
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
                  <div className="absolute bottom-2.5 left-2.5 flex items-center gap-2">
                    <span
                      className={`flex h-9 w-9 items-center justify-center rounded-full shadow-md transition-transform group-hover:scale-110 ${
                        isCurrentPlaying
                          ? "bg-[#BA2221] text-white"
                          : "bg-white text-[#BA2221]"
                      }`}
                    >
                      {isCurrentPlaying ? (
                        <Pause
                          className="h-4 w-4 fill-current"
                          aria-hidden="true"
                        />
                      ) : (
                        <Play
                          className="h-4 w-4 fill-current ml-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </span>
                    <span className="text-xs font-bold text-white drop-shadow">
                      {ep.durationLabel}
                    </span>
                  </div>
                </button>

                {/* Conteúdo Editorial Amplo */}
                <div className="flex flex-1 flex-col justify-between min-w-0">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                      <span>{ep.episodeNumber}</span>
                      <span aria-hidden="true" className="text-slate-300">
                        •
                      </span>
                      <span className="text-slate-600">{ep.categoryLabel}</span>
                    </div>

                    <h2 className="mt-1.5 font-serif text-lg sm:text-xl font-bold leading-snug text-[#0A2540]">
                      <button
                        type="button"
                        onClick={() => handleSelectEpisode(ep.slug)}
                        className="text-left hover:text-[#BA2221] transition-colors cursor-pointer"
                      >
                        {ep.title}
                      </button>
                    </h2>

                    <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
                      {ep.description}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => handleSelectEpisode(ep.slug)}
                      className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition cursor-pointer ${
                        isCurrentPlaying
                          ? "bg-[#BA2221] text-white hover:bg-[#9d1a19]"
                          : "bg-[#0A2540] text-white hover:bg-[#0f3459]"
                      }`}
                    >
                      {isCurrentPlaying
                        ? "Pausar episódio"
                        : isCurrent
                          ? "Continuar ouvindo"
                          : "Ouvir episódio"}
                    </button>

                    <Link
                      href={`/blog/${ep.slug}`}
                      className="inline-flex min-h-[40px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-700 hover:text-[#BA2221] transition-colors"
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

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-[#0A2540] shadow-2xs transition hover:bg-slate-50"
          >
            Ver mais episódios ({filteredEpisodes.length - INITIAL_VISIBLE_EPISODES})
          </button>
        </div>
      )}

      {filteredEpisodes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum episódio encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
