"use client";

import { useState } from "react";
import { Play, Headphones } from "lucide-react";
import type { ApplinLeVideo } from "@/lib/editorial/applinLeVideos";

export interface ApplinLePlayerProps {
  video: ApplinLeVideo;
}

export default function ApplinLePlayer({ video }: ApplinLePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  return (
    <section
      aria-label={`Versão em áudio e vídeo narrada: ${video.title}`}
      className="w-full my-6"
    >
      {/* Chamada Externa de Alto Contraste (WCAG AAA) — Legibilidade Máxima */}
      <div className="flex items-center gap-2.5 mb-3 text-zinc-900 dark:text-zinc-100 text-base sm:text-lg font-medium">
        <Headphones className="size-5 text-[#BA2221] shrink-0" aria-hidden="true" />
        <span>
          Prefere ouvir enquanto lê? Aperte o play para ouvir a versão narrada ({video.durationLabel}).
        </span>
      </div>

      <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0A2540] text-white shadow-md border border-zinc-200 dark:border-zinc-800 group">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
            title={video.title}
            className="absolute inset-0 w-full h-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        ) : (
          <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6">
            {/* Background Thumbnail Oficial */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={video.thumbnailUrl}
              alt={video.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              loading="lazy"
            />
            {/* Overlay sutil para destacar o botão central sem cobrir a arte da thumbnail */}
            <div
              className="absolute inset-0 bg-[#061526]/40 transition-colors duration-300 group-hover:bg-[#061526]/50"
              aria-hidden="true"
            />

            {/* Top Badge: Identidade Applin Lê & Duração */}
            <div className="relative z-10 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2540]/90 border border-white/20 px-3 sm:px-3.5 py-1 text-xs sm:text-sm font-semibold tracking-wide text-white shadow-xs backdrop-blur-xs">
                <span>Applin Lê · Ensaio Narrado com {video.audioPersona}</span>
              </span>
              <span className="inline-block rounded-md bg-black/75 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                {video.durationLabel}
              </span>
            </div>

            {/* Center: Botão Play com Vermelho Carmim (#BA2221) e alta ergonomia */}
            <div className="relative z-10 flex items-center justify-center my-auto">
              <button
                type="button"
                onClick={() => setIsPlaying(true)}
                aria-label={`Aperte o play para ouvir a versão narrada: ${video.title} (${video.durationLabel})`}
                className="group/btn flex items-center justify-center size-16 sm:size-20 rounded-full bg-[#BA2221] hover:bg-[#9d1a19] text-white shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BA2221] cursor-pointer"
              >
                <Play
                  className="size-8 sm:size-9 fill-white text-white translate-x-0.5 transition-transform duration-200 group-hover/btn:scale-110"
                  aria-hidden="true"
                />
              </button>
            </div>

            {/* Espaço reservado inferior limpo (sem poluição sobre os textos da capa) */}
            <div className="relative z-10 h-2" aria-hidden="true" />
          </div>
        )}
      </div>
    </section>
  );
}
