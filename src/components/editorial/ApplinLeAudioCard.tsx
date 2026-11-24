"use client";

import { useState, useRef } from "react";
import { Headphones, Play, Pause, ExternalLink, Radio } from "lucide-react";
import { APPLIN_LE_PODCASTS, type ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";

interface ApplinLeAudioCardProps {
  episode?: ApplinLePodcastEpisode;
  className?: string;
}

export default function ApplinLeAudioCard({
  episode = APPLIN_LE_PODCASTS["como-enviar-curriculo-pelo-whatsapp"],
  className = "",
}: ApplinLeAudioCardProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  if (!episode) return null;

  const togglePlay = () => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().then(() => {
        setIsPlaying(true);
      }).catch(() => {
        // Fallback caso reprodução automática seja restrita
        setIsPlaying(false);
      });
    }
  };

  const handleEnded = () => {
    setIsPlaying(false);
  };

  return (
    <div
      className={`rounded-2xl border border-zinc-200/80 bg-linear-to-b from-white to-zinc-50 p-5 shadow-xs dark:border-zinc-800 dark:from-zinc-900 dark:to-zinc-950 ${className}`}
      aria-label="Edição narrada Applin Lê"
    >
      {/* Cabeçalho do Card de Áudio */}
      <div className="flex items-center justify-between pb-3 border-b border-zinc-200/70 dark:border-zinc-800">
        <div className="flex items-center gap-2">
          <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#BA2221]/10 text-[#BA2221] dark:bg-red-950/40 dark:text-red-400">
            <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
          </span>
          <span className="text-xs font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
            Applin Lê • Podcast
          </span>
        </div>
        <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300">
          {episode.durationLabel}
        </span>
      </div>

      {/* Conteúdo do Episódio */}
      <div className="mt-3.5">
        <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
          Narração por <strong className="text-zinc-800 dark:text-zinc-200">{episode.audioPersona}</strong>
        </p>
        <h3 className="mt-1 font-serif text-base sm:text-lg font-bold text-zinc-950 dark:text-zinc-50 leading-snug line-clamp-2">
          {episode.title}
        </h3>
        <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
          {episode.description}
        </p>
      </div>

      {/* Player de Áudio Nativo & Controle */}
      <div className="mt-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        {/* Áudio oculto para streaming nativo se URL de mídia estiver presente */}
        <audio
          ref={audioRef}
          src={episode.rssContentUrl}
          onEnded={handleEnded}
          preload="none"
          className="hidden"
          aria-hidden="true"
        />

        <button
          type="button"
          onClick={togglePlay}
          aria-label={isPlaying ? `Pausar áudio: ${episode.title}` : `Ouvir áudio narrado: ${episode.title}`}
          className="group inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#07192c] active:scale-[0.98] dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Pausar</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4 fill-current" aria-hidden="true" />
              <span>Ouvir Guia Completo</span>
            </>
          )}
        </button>

        {/* Links de Plataformas Externas */}
        <div className="flex items-center gap-2">
          <a
            href={episode.spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ouvir Applin Lê no Spotify (abre em nova aba)"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Spotify"
          >
            <Headphones className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only sm:ml-1 text-[11px] font-bold">Spotify</span>
          </a>

          <a
            href={episode.amazonMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Ouvir Applin Lê no Amazon Music (abre em nova aba)"
            className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-zinc-200 bg-white p-2 text-xs font-medium text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50 hover:text-sky-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            title="Amazon Music"
          >
            <ExternalLink className="h-4 w-4 text-sky-600 dark:text-sky-400" aria-hidden="true" />
            <span className="sr-only sm:not-sr-only sm:ml-1 text-[11px] font-bold">Amazon</span>
          </a>
        </div>
      </div>
    </div>
  );
}
