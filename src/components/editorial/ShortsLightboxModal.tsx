"use client";

import { useEffect, useRef, type TouchEvent } from "react";
import Link from "next/link";
import {
  X,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import {
  cleanVideoDisplayTitle,
  type EditorialVideoItem,
} from "@/lib/editorial/videos";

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

  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (t) touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || activeIndex === null) return;
    const t = e.changedTouches[0];
    if (!t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
      if (dx < 0 && activeIndex < shorts.length - 1) onChangeIndex(activeIndex + 1);
      else if (dx > 0 && activeIndex > 0) onChangeIndex(activeIndex - 1);
    }
  };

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
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black p-0 sm:px-4 sm:py-6"
    >
      {/* Cabeçalho com Título + Botão Fechar (Overlay no mobile, topo no desktop) */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-20 flex w-full items-start justify-between gap-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent px-4 pt-3 pb-8 sm:pointer-events-auto sm:static sm:mb-4 sm:max-w-4xl sm:bg-none sm:p-0">
        <h2 className="font-sans sm:font-heading text-sm sm:text-xl font-bold leading-snug text-white line-clamp-2 drop-shadow-sm">
          {cleanVideoDisplayTitle(activeShort.title)}
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar player de Shorts"
          className="pointer-events-auto flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition hover:bg-white/25 sm:h-10 sm:w-10 sm:bg-white/15"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Palco central estilo Stories/Reels */}
      <div className="relative flex h-[100dvh] w-full items-center justify-center sm:h-auto sm:max-w-5xl sm:gap-6">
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

        {/* Seta Anterior (Overlay no mobile, lateral no desktop) */}
        <button
          type="button"
          disabled={!prevShort}
          onClick={() => prevShort && onChangeIndex(activeIndex - 1)}
          aria-label="Short anterior"
          className="absolute left-2 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none sm:static sm:translate-y-0 sm:h-10 sm:w-10 sm:bg-white/15"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Player Vertical 9:16 (Tela cheia no mobile) */}
        <div className="relative h-[100dvh] w-full max-w-[460px] overflow-hidden bg-black sm:aspect-[9/16] sm:h-[78vh] sm:max-h-[720px] sm:w-auto sm:rounded-2xl sm:border sm:border-white/15 sm:shadow-2xl">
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

        {/* Seta Próximo (Overlay no mobile, lateral no desktop) */}
        <button
          type="button"
          disabled={!nextShort}
          onClick={() => nextShort && onChangeIndex(activeIndex + 1)}
          aria-label="Próximo Short"
          className="absolute right-2 top-1/2 -translate-y-1/2 z-20 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-xs transition hover:bg-white/25 disabled:opacity-25 disabled:pointer-events-none sm:static sm:translate-y-0 sm:h-10 sm:w-10 sm:bg-white/15"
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
      <div className="absolute bottom-4 inset-x-4 z-20 flex flex-wrap items-center justify-center gap-2.5 sm:static sm:mt-4 sm:gap-3">
        {activeShort.articleSlug && (
          <Link
            href={`/blog/${activeShort.articleSlug}`}
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-[#BA2221] px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-md transition hover:bg-[#991b1b]"
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            Ler guia completo
          </Link>
        )}
        <a
          href={activeShort.youtubeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-white/30 bg-black/60 px-4 py-2 text-xs sm:text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/15 sm:bg-transparent"
        >
          Abrir no YouTube
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
