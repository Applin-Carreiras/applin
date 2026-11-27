"use client";

import { useState, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Search,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Headphones,
  ArrowRight,
  BookOpen,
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

function formatTime(secs: number): string {
  const safe = Number.isFinite(secs) && secs > 0 ? secs : 0;
  const mins = Math.floor(safe / 60);
  const remaining = Math.floor(safe % 60);
  return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export default function PodcastHubClient({ episodes }: PodcastHubClientProps) {
  const globalPodcast = useGlobalPodcast();
  const [localSlug, setLocalSlug] = useState<string>(episodes[0]?.slug ?? "");
  const [searchTerm, setSearchTerm] = useState("");
  const [localPlaying, setLocalPlaying] = useState(false);
  const [localMuted, setLocalMuted] = useState(false);
  const [localTime, setLocalTime] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playerSectionRef = useRef<HTMLElement | null>(null);

  const activeSlug =
    globalPodcast?.activeEpisode && episodes.some((e) => e.slug === globalPodcast.activeEpisode?.slug)
      ? globalPodcast.activeEpisode.slug
      : localSlug;

  const activeEpisode = useMemo(
    () => episodes.find((e) => e.slug === activeSlug) ?? episodes[0],
    [episodes, activeSlug]
  );

  const isGlobalSynced =
    Boolean(globalPodcast) && globalPodcast?.activeEpisode?.slug === activeEpisode?.slug;

  const isPlaying = isGlobalSynced ? Boolean(globalPodcast?.isPlaying) : localPlaying;
  const isMuted = globalPodcast ? globalPodcast.isMuted : localMuted;
  const currentTime = isGlobalSynced ? (globalPodcast?.currentTime ?? 0) : localTime;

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

  if (!activeEpisode) {
    return null;
  }

  const togglePlay = () => {
    if (globalPodcast) {
      if (isGlobalSynced) {
        globalPodcast.togglePlay();
      } else {
        globalPodcast.playEpisode(activeEpisode);
      }
      return;
    }

    if (!hasStarted) {
      setHasStarted(true);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().then(() => setLocalPlaying(true)).catch(() => setLocalPlaying(false));
        }
      }, 50);
      return;
    }
    if (!audioRef.current) return;
    if (localPlaying) {
      audioRef.current.pause();
      setLocalPlaying(false);
    } else {
      audioRef.current.play().then(() => setLocalPlaying(true)).catch(() => setLocalPlaying(false));
    }
  };

  const handleSelectEpisode = (slug: string) => {
    const target = episodes.find((e) => e.slug === slug);
    if (!target) return;

    if (globalPodcast) {
      setLocalSlug(slug);
      globalPodcast.playEpisode(target);
      playerSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      return;
    }

    if (slug === activeEpisode.slug && hasStarted) {
      togglePlay();
      return;
    }
    setLocalSlug(slug);
    setLocalTime(0);
    setHasStarted(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setLocalPlaying(true)).catch(() => setLocalPlaying(false));
      }
    }, 50);
    playerSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  };

  const toggleMute = () => {
    if (globalPodcast) {
      globalPodcast.toggleMute();
      return;
    }
    if (!audioRef.current) return;
    audioRef.current.muted = !localMuted;
    setLocalMuted(!localMuted);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (globalPodcast) {
      if (!isGlobalSynced) {
        globalPodcast.playEpisode(activeEpisode);
      }
      globalPodcast.seekTo(time);
      return;
    }
    setLocalTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  return (
    <div className="space-y-6">
      {/* ─── Player Principal Compacto (Streaming Direto da CDN, Zero Iframe) ─── */}
      <section
        ref={playerSectionRef}
        aria-label="Reprodutor de áudio do podcast Applin Lê"
        className="rounded-2xl bg-[#0A2540] text-white p-4 sm:p-5 shadow-sm border border-white/10"
      >
        {!globalPodcast && (
          <audio
            ref={audioRef}
            key={activeEpisode.audioUrl ?? activeEpisode.slug}
            src={hasStarted ? activeEpisode.audioUrl : undefined}
            onTimeUpdate={() => {
              if (audioRef.current) setLocalTime(audioRef.current.currentTime);
            }}
            onLoadedMetadata={() => {
              if (audioRef.current && localPlaying) {
                audioRef.current.play().catch(() => setLocalPlaying(false));
              }
            }}
            onEnded={() => setLocalPlaying(false)}
            preload="none"
          />
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 sm:gap-5 items-center">
          {/* Capa Compacta */}
          <div className="md:col-span-3">
            <div className="relative h-36 w-full overflow-hidden rounded-xl bg-zinc-900 border border-white/10">
              <Image
                src={activeEpisode.coverImage}
                alt={activeEpisode.title}
                fill
                sizes="(min-width: 768px) 25vw, 100vw"
                className="object-cover"
              />
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pausar episódio" : "Tocar episódio"}
                className="absolute inset-0 flex items-center justify-center bg-black/25 hover:bg-black/35 transition-colors cursor-pointer"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#BA2221] text-white shadow-lg">
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </span>
              </button>
            </div>
          </div>

          {/* Controles e Metadados */}
          <div className="md:col-span-9 flex flex-col justify-between space-y-2.5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-black uppercase tracking-widest text-white bg-[#BA2221] px-2 py-0.5 rounded-sm text-[10px]">
                  APPLIN LÊ {activeEpisode.episodeNumber}
                </span>
                <span className="text-slate-300 font-medium">
                  {activeEpisode.categoryLabel} · {activeEpisode.durationLabel} · {activeEpisode.audioPersona}
                </span>
              </div>

              <h2 className="mt-2 font-serif text-lg sm:text-xl font-bold text-white leading-snug">
                {activeEpisode.title}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-1">
                {activeEpisode.description}
              </p>
            </div>

            {/* Barra de Áudio */}
            <div className="pt-2 border-t border-white/10 space-y-2">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={togglePlay}
                  aria-label={isPlaying ? "Pausar episódio" : "Ouvir episódio agora"}
                  className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-zinc-950 transition-transform hover:scale-105 active:scale-95"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
                  ) : (
                    <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
                  )}
                </button>

                <div className="flex-1 flex flex-col gap-0.5">
                  <input
                    type="range"
                    min={0}
                    max={activeEpisode.totalSeconds || 360}
                    value={currentTime}
                    onChange={handleSeek}
                    aria-label="Progresso do episódio"
                    className="w-full h-1.5 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-[#BA2221]"
                  />
                  <div className="flex justify-between text-[11px] text-slate-300 tabular-nums">
                    <span>{formatTime(currentTime)}</span>
                    <span>{formatTime(activeEpisode.totalSeconds)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Ativar som" : "Desativar som"}
                  className="p-1.5 text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <Link
                  href={`/blog/${activeEpisode.slug}`}
                  className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-red-300 transition-colors"
                >
                  <BookOpen className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                  <span>Ler guia completo com modelos</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>

                <div className="flex flex-wrap items-center gap-2 text-slate-300">
                  <span>Assine:</span>
                  <a
                    href={activeEpisode.spotifyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white transition-colors"
                  >
                    Spotify ↗
                  </a>
                  <span>·</span>
                  <a
                    href={activeEpisode.amazonMusicUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white transition-colors"
                  >
                    Amazon Music ↗
                  </a>
                  <span>·</span>
                  <a
                    href="https://www.youtube.com/@ApplinCarreiras"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white transition-colors"
                  >
                    YouTube ↗
                  </a>
                  <span>·</span>
                  <a
                    href={activeEpisode.rssContentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-white transition-colors"
                  >
                    RSS ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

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
          const isCurrent = ep.slug === activeEpisode.slug;
          const isCurrentPlaying = isCurrent && isPlaying;

          return (
            <article
              key={ep.slug}
              className={`group flex flex-col justify-between rounded-2xl border bg-white overflow-hidden shadow-xs hover:shadow-lg transition-all duration-200 ${
                isCurrent ? "border-[#BA2221] ring-1 ring-[#BA2221]/30" : "border-slate-200/90 hover:border-slate-300"
              }`}
            >
              <div>
                {/* Capa Compacta (h-36 igual a /ferramentas) */}
                <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                  <Image
                    src={ep.coverImage}
                    alt={ep.title}
                    fill
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    loading="lazy"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <span className="absolute top-2.5 left-2.5 rounded-sm bg-[#0A2540]/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                    {ep.episodeNumber}
                  </span>
                  <span className="absolute bottom-2.5 right-2.5 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-white">
                    {ep.durationLabel}
                  </span>
                </div>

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

              {/* Rodapé Enxuto (Mesma proporção de /ferramentas) */}
              <div className="px-5 pb-5 pt-0 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectEpisode(ep.slug)}
                  className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    isCurrentPlaying
                      ? "text-[#BA2221]"
                      : "text-[#0A2540] hover:text-[#BA2221]"
                  }`}
                >
                  {isCurrentPlaying ? (
                    <>
                      <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                      <span>Pausar</span>
                    </>
                  ) : (
                    <>
                      <Headphones className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{isCurrent ? "Continuar" : "Ouvir aqui"}</span>
                    </>
                  )}
                </button>

                <Link
                  href={`/blog/${ep.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 hover:text-[#0A2540] transition-colors"
                >
                  <span>Ler guia</span>
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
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
