"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { Play, Pause, Volume2, VolumeX, Headphones, ArrowUpRight } from "lucide-react";
import { APPLIN_LE_PODCASTS } from "@/lib/editorial/applinLePodcasts";

interface PodcastItem {
  slug: string;
  title: string;
  description: string;
  spotifyUrl: string;
  amazonMusicUrl: string;
  audioUrl?: string;
  durationLabel: string;
  durationIso: string;
  audioPersona: string;
  episodeNumber: string;
  coverImage: string;
  totalSeconds: number;
}

const EPISODES: readonly PodcastItem[] = [
  {
    ...APPLIN_LE_PODCASTS["como-enviar-curriculo-pelo-whatsapp"],
    episodeNumber: "#01",
    coverImage: "https://cdn.applin.com.br/blog/articles/como-enviar-curriculo-pelo-whatsapp/cover-horizontal.webp",
    totalSeconds: 549, // 9:09
  },
  {
    ...APPLIN_LE_PODCASTS["curriculo-para-profissionais-acima-de-50-anos"],
    episodeNumber: "#02",
    coverImage: "https://cdn.applin.com.br/blog/articles/curriculo-para-profissionais-acima-de-50-anos/cover-horizontal.webp",
    totalSeconds: 476, // 7:56
  },
  {
    ...APPLIN_LE_PODCASTS["como-colocar-trabalho-autonomo-no-curriculo"],
    episodeNumber: "#03",
    coverImage: "https://cdn.applin.com.br/blog/articles/como-colocar-trabalho-autonomo-no-curriculo/cover-horizontal.webp",
    totalSeconds: 376, // 6:16
  },
];

interface ApplinLeAudioCardProps {
  className?: string;
}

export default function ApplinLeAudioCard({ className = "" }: ApplinLeAudioCardProps) {
  const [activeSlug, setActiveSlug] = useState<string>(EPISODES[0].slug);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const activeEpisode = EPISODES.find((e) => e.slug === activeSlug) || EPISODES[0];
  const otherEpisodes = EPISODES.filter((e) => e.slug !== activeSlug);

  const togglePlay = () => {
    if (!hasStarted) {
      setHasStarted(true);
      setTimeout(() => {
        if (audioRef.current) {
          audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
        }
      }, 50);
      return;
    }
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current
        .play()
        .then(() => {
          setIsPlaying(true);
        })
        .catch(() => {
          setIsPlaying(false);
        });
    }
  };

  const selectEpisode = (slug: string) => {
    setActiveSlug(slug);
    setCurrentTime(0);
    setHasStarted(true);
    setTimeout(() => {
      if (audioRef.current) {
        audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
      }
    }, 50);
  };

  const toggleMute = () => {
    if (!audioRef.current) return;
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  const handleTimeUpdate = () => {
    if (!audioRef.current) return;
    setCurrentTime(audioRef.current.currentTime);
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    setCurrentTime(time);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };

  return (
    <aside
      aria-label="Podcast Applin Lê com episódios narrados"
      className={`rounded-2xl bg-[#0A2540] text-white p-5 sm:p-6 shadow-md border border-zinc-800 flex flex-col justify-between ${className}`}
    >
      <div>
        {/* Kicker do Topo */}
        <div className="flex items-center justify-between pb-3">
          <h2 className="sr-only">Edição Narrada — Podcast Applin Lê</h2>
          <span className="text-xs font-black uppercase tracking-widest text-white bg-[#BA2221] px-2.5 py-1 rounded-sm shadow-xs">
            APPLIN LÊ {activeEpisode.episodeNumber}
          </span>
          <span className="text-[11px] font-semibold text-zinc-300">
            {activeEpisode.durationLabel}
          </span>
        </div>

        {/* Capa do Episódio 16:9 com reserva estrita de espaço para CLS = 0 */}
        <div
          style={{ aspectRatio: "16 / 9" }}
          className="relative mt-2 aspect-video w-full overflow-hidden rounded-xl bg-zinc-900 group"
        >
          <Image
            src={activeEpisode.coverImage}
            alt={activeEpisode.title}
            fill
            sizes="(min-width: 1024px) 33vw, 100vw"
            loading="lazy"
            className="object-cover transition-transform duration-300 group-hover:scale-102"
          />
          {/* Overlay com botão play flutuante rápido sobre a foto */}
          <button
            type="button"
            onClick={togglePlay}
            aria-label={isPlaying ? "Pausar reprodução" : "Tocar este episódio"}
            className="absolute inset-0 flex items-center justify-center bg-black/25 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#BA2221] text-white shadow-lg">
              {isPlaying ? (
                <Pause className="h-6 w-6 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-6 w-6 fill-current ml-0.5" aria-hidden="true" />
              )}
            </div>
          </button>
        </div>

        {/* Título do Episódio */}
        <h3 className="mt-4 font-serif text-base sm:text-lg font-bold leading-snug text-white">
          <Link
            href={`/blog/${activeEpisode.slug}`}
            className="transition-colors hover:text-red-300"
          >
            {activeEpisode.title} | Applin Lê {activeEpisode.episodeNumber}
          </Link>
        </h3>

        {/* Crédito de Narração */}
        <p className="mt-2 text-xs text-zinc-300">
          Narração por <strong className="text-white">{activeEpisode.audioPersona}</strong>
        </p>

        {/* Player de Áudio com Stream Direto Sob Demanda (Zero Carga Inicial) */}
        <div className="mt-4 pt-3 border-t border-white/10">
          <audio
            ref={audioRef}
            key={activeEpisode.audioUrl}
            src={hasStarted ? activeEpisode.audioUrl : undefined}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() => {
              if (audioRef.current && isPlaying) {
                audioRef.current.play().catch(() => setIsPlaying(false));
              }
            }}
            onEnded={() => setIsPlaying(false)}
            preload="none"
          />

          <div className="flex items-center gap-3">
            {/* Botão Play / Pause */}
            <button
              type="button"
              onClick={togglePlay}
              aria-label={isPlaying ? "Pausar episódio" : "Ouvir episódio completo"}
              className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white text-zinc-950 transition-transform hover:scale-105 active:scale-95"
            >
              {isPlaying ? (
                <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="h-4 w-4 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            {/* Barra de Progresso */}
            <div className="flex-1 flex flex-col gap-1">
              <input
                type="range"
                min={0}
                max={activeEpisode.totalSeconds}
                value={currentTime}
                onChange={handleSeek}
                aria-label="Progresso do áudio"
                className="w-full h-1.5 bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-[#BA2221]"
              />
              <div className="flex justify-between text-[10px] text-zinc-300 tabular-nums">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(activeEpisode.totalSeconds)}</span>
              </div>
            </div>

            {/* Mudo / Volume */}
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? "Ativar som" : "Desativar som"}
              className="p-1.5 text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
              ) : (
                <Volume2 className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Seção ESCUTE TAMBÉM (Troca de Episódio com 1 Clique) */}
        <div className="mt-6 pt-4 border-t border-white/10">
          <span className="block text-[11px] font-bold uppercase tracking-widest text-zinc-300 mb-3">
            ESCUTE TAMBÉM
          </span>

          <ul className="space-y-3">
            {otherEpisodes.map((ep) => (
              <li key={ep.slug} className="group flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => selectEpisode(ep.slug)}
                  className="flex items-start gap-2.5 text-left transition-colors cursor-pointer flex-1 min-w-0"
                  aria-label={`Ouvir agora: ${ep.title}`}
                >
                  <Headphones className="h-4 w-4 text-zinc-300 group-hover:text-red-400 shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-semibold text-zinc-100 group-hover:text-red-300 leading-snug line-clamp-2">
                      {ep.title} | Applin Lê {ep.episodeNumber}
                    </p>
                    <span className="block text-[11px] text-zinc-300 mt-0.5">
                      {ep.audioPersona} · {ep.durationLabel}
                    </span>
                  </div>
                </button>
                <Link
                  href={`/blog/${ep.slug}`}
                  title="Ler artigo completo"
                  className="text-zinc-400 hover:text-white shrink-0 p-1"
                >
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Link de Rodapé */}
      <div className="mt-5 pt-3 border-t border-white/10 flex items-center justify-between">
        <a
          href={activeEpisode.spotifyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-200 hover:text-white transition-colors"
        >
          <span>Ouvir todos os podcasts</span>
          <ArrowUpRight className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
        </a>
        <span className="text-[10px] text-zinc-400 font-medium">Spotify &amp; Amazon</span>
      </div>
    </aside>
  );
}
