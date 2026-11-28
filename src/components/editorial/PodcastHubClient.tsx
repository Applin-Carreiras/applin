"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Play,
  Pause,
  ArrowRight,
} from "lucide-react";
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

export default function PodcastHubClient({ episodes }: PodcastHubClientProps) {
  const globalPodcast = useGlobalPodcast();
  const [localSlug, setLocalSlug] = useState<string>("");
  const [searchTerm, setSearchTerm] = useState("");

  const activeSlug =
    globalPodcast?.activeEpisode && episodes.some((e) => e.slug === globalPodcast.activeEpisode?.slug)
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
        ep.categoryLabel.toLowerCase().includes(term)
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

      {/* ─── Grade de 4 Colunas Simétrica (Idêntica a /ferramentas) ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredEpisodes.map((ep) => {
          const isCurrent = ep.slug === activeSlug;
          const isCurrentPlaying = isCurrent && isGlobalPlaying;

          return (
            <article
              key={ep.slug}
              className={`group flex flex-col justify-between rounded-2xl border bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 ${
                isCurrent ? "border-[#BA2221] ring-1 ring-[#BA2221]/30" : "border-slate-200/90 hover:border-slate-300"
              }`}
            >
              <div>
                {/* Capa Compacta com Botão de Player Destacado */}
                <button
                  type="button"
                  onClick={() => handleSelectEpisode(ep.slug)}
                  aria-label={isCurrentPlaying ? `Pausar ${ep.title}` : `Ouvir ${ep.title}`}
                  className="relative block h-36 w-full overflow-hidden bg-slate-900 text-left cursor-pointer"
                >
                  <Image
                    src={ep.coverImage}
                    alt={ep.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/20 group-hover:bg-black/35 transition-colors">
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA2221] text-white shadow-lg transition-transform duration-200 group-hover:scale-105">
                      {isCurrentPlaying ? (
                        <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                      ) : (
                        <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
                      )}
                    </span>
                  </span>
                  <span className="absolute top-2.5 left-2.5 rounded-sm bg-[#0A2540]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {ep.episodeNumber}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {ep.durationLabel}
                  </span>
                </button>

                {/* Conteúdo */}
                <div className="p-5">
                  <div className="mb-2.5">
                    <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border bg-red-50 text-[#BA2221] border-red-200">
                      {ep.categoryLabel}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 leading-snug">
                    {ep.title}
                  </h3>

                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {ep.description}
                  </p>
                </div>
              </div>

              {/* Rodapé com Player Destacado + Ler Guia */}
              <div className="px-5 pb-5 pt-0 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectEpisode(ep.slug)}
                  aria-label={isCurrentPlaying ? `Pausar ${ep.title}` : `Ouvir ${ep.title}`}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold shadow-xs transition-all cursor-pointer ${
                    isCurrentPlaying
                      ? "bg-[#BA2221] text-white hover:bg-[#9d1a19]"
                      : "bg-[#0A2540] text-white hover:bg-[#0f3459]"
                  }`}
                >
                  <span
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                      isCurrentPlaying ? "bg-white text-[#BA2221]" : "bg-[#BA2221] text-white"
                    }`}
                  >
                    {isCurrentPlaying ? (
                      <Pause className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                    ) : (
                      <Play className="h-2.5 w-2.5 fill-current ml-0.5" aria-hidden="true" />
                    )}
                  </span>
                  <span>
                    {isCurrentPlaying
                      ? "Pausar"
                      : isCurrent
                        ? "Continuar"
                        : "Ouvir episódio"}
                  </span>
                </button>

                <Link
                  href={`/blog/${ep.slug}`}
                  className="inline-flex min-h-[40px] items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0A2540] transition-colors"
                >
                  <span>Ler guia</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>

      {filteredEpisodes.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum episódio encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
