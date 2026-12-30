"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface VideoPlaylistSectionProps {
  videos: readonly EditorialVideoItem[];
  onOpenVideo: (video: EditorialVideoItem) => void;
}

const INITIAL_VISIBLE_VIDEOS = 8;

export default function VideoPlaylistSection({
  videos,
  onOpenVideo,
}: VideoPlaylistSectionProps) {
  const [showAll, setShowAll] = useState(false);

  if (videos.length === 0) return null;

  const visibleVideos = showAll
    ? videos
    : videos.slice(0, INITIAL_VISIBLE_VIDEOS);
  const hasMore = videos.length > INITIAL_VISIBLE_VIDEOS && !showAll;

  return (
    <section
      aria-label="Vídeos longos do canal"
      className="space-y-6 border-t border-slate-200 pt-8"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
          Vídeos em destaque
        </h2>
        <span className="text-xs sm:text-sm font-medium text-slate-500">
          {videos.length} {videos.length === 1 ? "vídeo" : "vídeos"}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {visibleVideos.map((video) => {
          const formattedDate = formatEditorialDate(video.publishedAt, "short");

          return (
            <button
              key={video.youtubeId}
              type="button"
              onClick={() => onOpenVideo(video)}
              className="group flex flex-col text-left focus:outline-none"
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
              {formattedDate && (
                <time
                  dateTime={video.publishedAt}
                  className="mt-2.5 block text-xs font-semibold text-slate-500"
                >
                  {formattedDate}
                </time>
              )}
              <h3 className={`${formattedDate ? "mt-1" : "mt-2.5"} font-sans text-base font-bold leading-snug text-[#0A2540] line-clamp-3 group-hover:text-[#BA2221] transition-colors`}>
                {video.title}
              </h3>
            </button>
          );
        })}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-2">
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-[#0A2540] shadow-2xs transition hover:bg-slate-50"
          >
            Ver mais vídeos ({videos.length - INITIAL_VISIBLE_VIDEOS})
          </button>
        </div>
      )}
    </section>
  );
}
