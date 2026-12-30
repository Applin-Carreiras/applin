"use client";

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Play } from "lucide-react";
import {
  VIDEO_CLUSTER_BY_ID,
  classifyVideoCluster,
  cleanVideoDisplayTitle,
  type EditorialVideoItem,
} from "@/lib/editorial/videos";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

export interface ShortVideoCardProps {
  short: EditorialVideoItem;
  onOpen: () => void;
  showClusterLabel?: boolean;
  className?: string;
}

export function ShortVideoCard({
  short,
  onOpen,
  showClusterLabel = true,
  className = "",
}: ShortVideoCardProps) {
  const displayTitle = cleanVideoDisplayTitle(short.title);
  const clusterMeta = VIDEO_CLUSTER_BY_ID[classifyVideoCluster(short)];
  const hasDuration = Boolean(short.durationLabel?.trim());
  const formattedDate = formatEditorialDate(short.publishedAt, "short");
  const thumbnailSrc =
    short.thumbnailUrl?.trim() ||
    (short.youtubeId ? `https://i.ytimg.com/vi/${short.youtubeId}/hqdefault.jpg` : "");

  return (
    <button
      type="button"
      onClick={onOpen}
      className={`group flex flex-col text-left cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA2221] focus-visible:ring-offset-2 rounded-xl ${className}`}
    >
      <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-[#0A2540] shadow-sm">
        {thumbnailSrc && (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={thumbnailSrc}
              alt=""
              width={270}
              height={480}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-black/25" />

        {hasDuration && (
          <span className="absolute left-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 text-[11px] font-semibold text-white">
            {short.durationLabel}
          </span>
        )}

        <span className="absolute bottom-2.5 left-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#BA2221] shadow-md transition-transform group-hover:scale-110">
          <Play
            className="h-4 w-4 fill-current ml-0.5"
            aria-hidden="true"
          />
        </span>
      </div>

      <div className="mt-2.5 px-0.5">
        {(showClusterLabel || formattedDate) && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-tight">
            {showClusterLabel && (
              <span className="font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                {clusterMeta.shortLabel}
              </span>
            )}
            {showClusterLabel && formattedDate && (
              <span className="text-slate-400 dark:text-zinc-500" aria-hidden="true">
                ·
              </span>
            )}
            {formattedDate && (
              <time
                dateTime={short.publishedAt}
                className="font-medium text-slate-500 dark:text-zinc-400"
              >
                {formattedDate}
              </time>
            )}
          </div>
        )}
        <h3 className="mt-1 font-sans text-sm sm:text-[15px] font-semibold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-2 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
          {displayTitle}
        </h3>
      </div>
    </button>
  );
}

interface ShortsCarouselSectionProps {
  shorts: readonly EditorialVideoItem[];
  onOpenShort: (index: number) => void;
  title?: string;
  description?: string;
  showClusterLabel?: boolean;
  allHref?: string;
  allLabel?: string;
  compact?: boolean;
}

export default function ShortsCarouselSection({
  shorts,
  onOpenShort,
  title = "Shorts: dicas rápidas",
  description,
  showClusterLabel = true,
  allHref,
  allLabel = "Ver todos",
  compact = false,
}: ShortsCarouselSectionProps) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (shorts.length === 0) return null;

  const scrollBy = (direction: "prev" | "next") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "next" ? 360 : -360,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2
            className={
              compact
                ? "font-heading text-lg sm:text-xl font-bold text-[#0A2540] dark:text-zinc-50"
                : "font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-zinc-50"
            }
          >
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {allHref && (
            <Link
              href={allHref}
              className="mr-1 inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-[#0A2540] dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors"
            >
              <span>{allLabel}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          )}
          <button
            type="button"
            onClick={() => scrollBy("prev")}
            aria-label={`Vídeos anteriores de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy("next")}
            aria-label={`Próximos vídeos de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {shorts.map((short, idx) => (
          <ShortVideoCard
            key={short.youtubeId}
            short={short}
            onOpen={() => onOpenShort(idx)}
            showClusterLabel={showClusterLabel}
            className={
              compact
                ? "w-[148px] sm:w-[164px] shrink-0 snap-start"
                : "w-[164px] sm:w-[190px] shrink-0 snap-start"
            }
          />
        ))}
      </div>
    </section>
  );
}
