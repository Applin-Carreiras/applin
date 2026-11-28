"use client";

import { useEffect } from "react";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";

interface ShortsLightboxModalProps {
  shorts: readonly EditorialVideoItem[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (newIndex: number) => void;
}

export default function ShortsLightboxModal({
  shorts,
  activeIndex,
  onClose,
  onChangeIndex,
}: ShortsLightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      } else if (e.key === "ArrowLeft" && activeIndex > 0) {
        onChangeIndex(activeIndex - 1);
      } else if (
        e.key === "ArrowRight" &&
        activeIndex < shorts.length - 1
      ) {
        onChangeIndex(activeIndex + 1);
      }
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, shorts.length, onClose, onChangeIndex]);

  if (activeIndex === null) return null;
  const activeShort = shorts[activeIndex];
  if (!activeShort) return null;

  const prevShort = activeIndex > 0 ? shorts[activeIndex - 1] : null;
  const nextShort =
    activeIndex < shorts.length - 1 ? shorts[activeIndex + 1] : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activeShort.title}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black px-4 py-6"
    >
      {/* Cabeçalho com Título + Botão Fechar */}
      <div className="mb-4 flex w-full max-w-4xl items-start justify-between gap-4">
        <h2 className="font-serif text-base sm:text-xl font-bold leading-snug text-white line-clamp-2">
          {activeShort.title}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar player de Shorts"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Palco central estilo Stories do G1 */}
      <div className="relative flex w-full max-w-5xl items-center justify-center gap-6">
        {/* Prévia Anterior (Desktop) */}
        {prevShort ? (
          <button
            type="button"
            onClick={() => onChangeIndex(activeIndex - 1)}
            aria-label={`Short anterior: ${prevShort.title}`}
            className="hidden lg:block relative aspect-[9/16] w-36 shrink-0 overflow-hidden rounded-xl opacity-45 transition hover:opacity-80"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={prevShort.thumbnailUrl}
              alt={prevShort.title}
              className="h-full w-full object-cover"
            />
          </button>
        ) : (
          <div className="hidden lg:block w-36 shrink-0" />
        )}

        {/* Seta Anterior */}
        <button
          type="button"
          disabled={!prevShort}
          onClick={() => prevShort && onChangeIndex(activeIndex - 1)}
          aria-label="Short anterior"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Player Vertical 9:16 */}
        <div className="relative aspect-[9/16] h-[72vh] max-h-[680px] w-auto overflow-hidden rounded-2xl bg-black shadow-2xl border border-white/15">
          {activeShort.embeddable === false ? (
            <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-white">
              <p className="text-sm text-slate-300">
                Este Short está configurado para abrir diretamente no YouTube.
              </p>
              <a
                href={activeShort.youtubeUrl}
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
              key={activeShort.youtubeId}
              src={`https://www.youtube-nocookie.com/embed/${activeShort.youtubeId}?autoplay=1&rel=0`}
              title={activeShort.title}
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
        </div>

        {/* Seta Próximo */}
        <button
          type="button"
          disabled={!nextShort}
          onClick={() => nextShort && onChangeIndex(activeIndex + 1)}
          aria-label="Próximo Short"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Prévia Próximo (Desktop) */}
        {nextShort ? (
          <button
            type="button"
            onClick={() => onChangeIndex(activeIndex + 1)}
            aria-label={`Próximo Short: ${nextShort.title}`}
            className="hidden lg:block relative aspect-[9/16] w-36 shrink-0 overflow-hidden rounded-xl opacity-45 transition hover:opacity-80"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={nextShort.thumbnailUrl}
              alt={nextShort.title}
              className="h-full w-full object-cover"
            />
          </button>
        ) : (
          <div className="hidden lg:block w-36 shrink-0" />
        )}
      </div>

      {/* Rodapé discreto com CTA para guia completo / YouTube */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
        {activeShort.articleSlug && (
          <Link
            href={`/blog/${activeShort.articleSlug}`}
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#BA2221] px-4 py-2 text-xs sm:text-sm font-bold text-white transition hover:bg-[#991b1b]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Ler guia completo
          </Link>
        )}
        <a
          href={activeShort.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2 text-xs sm:text-sm font-semibold text-white transition hover:bg-white/10"
        >
          Abrir no YouTube
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
