"use client";

import { useRef } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";

interface ShortsCarouselSectionProps {
  shorts: readonly EditorialVideoItem[];
  onOpenShort: (index: number) => void;
}

export default function ShortsCarouselSection({
  shorts,
  onOpenShort,
}: ShortsCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (shorts.length === 0) return null;

  const scrollBy = (direction: "prev" | "next") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "next" ? 340 : -340,
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label="Shorts: dicas rápidas"
      className="border-t border-slate-200 pt-8"
    >
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
          Shorts: dicas rápidas
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy("prev")}
            aria-label="Shorts anteriores"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy("next")}
            aria-label="Próximos Shorts"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-none"
      >
        {shorts.map((short, idx) => (
          <button
            key={short.youtubeId}
            type="button"
            onClick={() => onOpenShort(idx)}
            aria-label={`Abrir Short: ${short.title}`}
            className="group relative aspect-[9/16] w-[165px] sm:w-[190px] shrink-0 snap-start overflow-hidden rounded-xl bg-[#0A2540] text-left shadow-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-[#BA2221]"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={short.thumbnailUrl}
              alt={short.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30" />

            {/* Minutagem no topo esquerdo (estilo G1) */}
            <span className="absolute left-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 text-xs font-semibold text-white">
              {short.durationLabel}
            </span>

            {/* Play central sutil */}
            <span className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-transform group-hover:scale-110 group-hover:bg-[#BA2221]">
              <Play
                className="h-5 w-5 fill-current ml-0.5"
                aria-hidden="true"
              />
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
