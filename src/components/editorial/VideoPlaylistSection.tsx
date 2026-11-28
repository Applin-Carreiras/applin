"use client";

import { useRef } from "react";
import { Play, ChevronLeft, ChevronRight } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";

interface VideoPlaylistSectionProps {
  videos: readonly EditorialVideoItem[];
  onOpenVideo: (video: EditorialVideoItem) => void;
}

export default function VideoPlaylistSection({
  videos,
  onOpenVideo,
}: VideoPlaylistSectionProps) {
  const carouselRef = useRef<HTMLDivElement | null>(null);

  if (videos.length === 0) return null;

  const scrollCarousel = (direction: "prev" | "next") => {
    if (!carouselRef.current) return;
    const offset = direction === "next" ? 360 : -360;
    carouselRef.current.scrollBy({ left: offset, behavior: "smooth" });
  };

  return (
    <section aria-label="Vídeos longos do canal">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-900">
          Vídeos em destaque
        </h2>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scrollCarousel("prev")}
            aria-label="Vídeos anteriores"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollCarousel("next")}
            aria-label="Próximos vídeos"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-100"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={carouselRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-none"
      >
        {videos.map((video) => (
          <button
            key={video.youtubeId}
            type="button"
            onClick={() => onOpenVideo(video)}
            className="group w-[280px] sm:w-[310px] shrink-0 snap-start text-left focus:outline-none"
          >
            <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0A2540]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#BA2221] shadow-md transition-transform group-hover:scale-110">
                  <Play
                    className="h-4 w-4 fill-current ml-0.5"
                    aria-hidden="true"
                  />
                </span>
                <span className="text-sm font-bold text-white drop-shadow">
                  {video.durationLabel}
                </span>
              </div>
            </div>
            <h3 className="mt-2.5 font-sans text-base font-bold leading-snug text-[#0A2540] line-clamp-3 group-hover:text-[#BA2221] transition-colors">
              {video.title}
            </h3>
          </button>
        ))}
      </div>
    </section>
  );
}
