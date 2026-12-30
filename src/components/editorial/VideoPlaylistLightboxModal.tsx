"use client";

import { useEffect } from "react";
import Link from "next/link";
import { X, BookOpen, ExternalLink } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";

interface VideoPlaylistLightboxModalProps {
  videos: readonly EditorialVideoItem[];
  activeVideoId: string | null;
  onClose: () => void;
  onSelectVideo: (videoId: string) => void;
}

export default function VideoPlaylistLightboxModal({
  videos,
  activeVideoId,
  onClose,
  onSelectVideo,
}: VideoPlaylistLightboxModalProps) {
  const activeIndex = activeVideoId
    ? videos.findIndex((v) => v.youtubeId === activeVideoId)
    : -1;
  const activeVideo = activeIndex >= 0 ? videos[activeIndex] : null;

  useEffect(() => {
    if (!activeVideo) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && activeIndex > 0) {
        onSelectVideo(videos[activeIndex - 1].youtubeId);
      } else if (e.key === "ArrowRight" && activeIndex < videos.length - 1) {
        onSelectVideo(videos[activeIndex + 1].youtubeId);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeVideo, activeIndex, videos, onClose, onSelectVideo]);

  if (!activeVideo) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeVideo.title}
      className="fixed inset-0 z-50 flex flex-col justify-center overflow-y-auto bg-black px-4 py-6"
    >
      <div className="mx-auto w-full max-w-6xl space-y-4">
        {/* Cabeçalho com Título + Botão Fechar */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="inline-block rounded bg-[#BA2221] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
              {activeVideo.audioPersona}
            </span>
            <h2 className="mt-2 font-heading text-lg sm:text-2xl font-bold leading-snug text-white line-clamp-2">
              {activeVideo.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar player de vídeo"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Palco Principal: Player 16:9 + Fila Lateral */}
        <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#061526]">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            {/* Player 16:9 à esquerda */}
            <div className="lg:col-span-8 relative aspect-video w-full bg-black">
              {activeVideo.embeddable === false ? (
                <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
                  <p className="text-sm text-slate-300">
                    Este vídeo está configurado para abrir diretamente no
                    YouTube.
                  </p>
                  <a
                    href={activeVideo.youtubeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[#BA2221] px-4 py-2.5 text-sm font-bold text-white"
                  >
                    Assistir no YouTube
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <iframe
                  key={activeVideo.youtubeId}
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                  title={activeVideo.title}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              )}
            </div>

            {/* Outros Vídeos ao Lado */}
            <div className="lg:col-span-4 flex flex-col border-t lg:border-t-0 lg:border-l border-white/10 bg-[#0A2540] max-h-[420px]">
              <div className="border-b border-white/10 px-4 py-3">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                  Na sequência ({videos.length})
                </span>
              </div>
              <div className="flex-1 overflow-y-auto divide-y divide-white/10">
                {videos.map((video) => {
                  const isCurrent = video.youtubeId === activeVideo.youtubeId;
                  return (
                    <button
                      key={video.youtubeId}
                      type="button"
                      onClick={() => onSelectVideo(video.youtubeId)}
                      className={`flex w-full items-center gap-3 p-3 text-left transition-colors ${
                        isCurrent
                          ? "bg-white/12 border-l-4 border-l-[#BA2221]"
                          : "hover:bg-white/5"
                      }`}
                    >
                      <div className="relative aspect-video w-28 shrink-0 overflow-hidden rounded-md bg-black">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={video.thumbnailUrl}
                          alt={video.title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                        {isCurrent && (
                          <span className="absolute inset-0 flex items-center justify-center bg-black/60 text-[10px] font-bold uppercase tracking-wider text-white">
                            Assistindo
                          </span>
                        )}
                        <span className="absolute bottom-1 right-1 rounded bg-black/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          {video.durationLabel}
                        </span>
                      </div>
                      <p className="font-sans text-xs sm:text-sm font-semibold leading-snug text-slate-100 line-clamp-3">
                        {video.title}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Rodapé com descrição + CTAs */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10 px-5 py-4 bg-[#061526]">
            <p className="text-xs sm:text-sm text-slate-300 line-clamp-2">
              {activeVideo.description}
            </p>
            <div className="flex shrink-0 flex-wrap items-center gap-2.5">
              {activeVideo.articleSlug && (
                <Link
                  href={`/blog/${activeVideo.articleSlug}`}
                  onClick={onClose}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#BA2221] px-3.5 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-[#991b1b]"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Ler guia completo
                </Link>
              )}
              <a
                href={activeVideo.youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/20 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Abrir no YouTube
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
