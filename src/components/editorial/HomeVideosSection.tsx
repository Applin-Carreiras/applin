"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

const VideoPlaylistLightboxModal = dynamic(() => import("./VideoPlaylistLightboxModal"), {
  ssr: false,
});

interface HomeVideosSectionProps {
  videos: readonly EditorialVideoItem[];
}

export default function HomeVideosSection({ videos }: HomeVideosSectionProps) {
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  const longVideos = videos.filter((v) => !v.isShort);
  const featured = longVideos.slice(0, 4);

  if (featured.length === 0) return null;

  return (
    <section
      aria-label="Vídeos em destaque do canal Applin Carreiras"
      className="my-10 sm:my-14 border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
            Vídeos em Destaque
          </h2>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Guias narrados e orientações práticas do canal Applin Carreiras no YouTube.
          </p>
        </div>
        <Link
          href="/videos"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-bold text-[#0A2540] dark:text-white hover:text-[#BA2221] transition-colors"
        >
          <span>Ver todos</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {featured.map((video) => {
          const formattedDate = formatEditorialDate(video.publishedAt, "short");

          return (
            <button
              key={video.youtubeId}
              type="button"
              onClick={() => setActiveVideoId(video.youtubeId)}
              className="group flex flex-col text-left focus:outline-none cursor-pointer"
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
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#BA2221] shadow-md transition-transform group-hover:scale-110">
                    <Play
                      className="h-4 w-4 fill-current ml-0.5"
                      aria-hidden="true"
                    />
                  </span>
                  <span className="text-xs font-bold text-white drop-shadow">
                    {video.durationLabel}
                  </span>
                </div>
              </div>
              {formattedDate && (
                <time
                  dateTime={video.publishedAt}
                  className="mt-2.5 block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400"
                >
                  {formattedDate}
                </time>
              )}
              <h3 className={`${formattedDate ? "mt-1" : "mt-2.5"} font-sans text-base font-bold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-3 group-hover:text-[#BA2221] transition-colors`}>
                {video.title}
              </h3>
            </button>
          );
        })}
      </div>

      {activeVideoId !== null && (
        <VideoPlaylistLightboxModal
          videos={longVideos}
          activeVideoId={activeVideoId}
          onClose={() => setActiveVideoId(null)}
          onSelectVideo={(id) => setActiveVideoId(id)}
        />
      )}
    </section>
  );
}
