import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface WebStoriesStripSectionProps {
  stories: readonly WebStoryRecord[];
  heading?: string;
  description?: string;
  maxItems?: number;
}

export default function WebStoriesStripSection({
  stories,
  heading = "Web Stories",
  description = "Resumos visuais rápidos para ler no celular em poucos toques.",
  maxItems = 5,
}: WebStoriesStripSectionProps) {
  const visible = stories.slice(0, maxItems);
  if (visible.length === 0) return null;

  const desktopColsClass = visible.length <= 4 ? "lg:grid-cols-4" : "lg:grid-cols-5";

  return (
    <section
      aria-label={heading}
      className="my-10 sm:my-14 border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10"
    >
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-5 w-1 rounded-xs bg-[#BA2221]" aria-hidden="true" />
            <h2 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
              {heading}
            </h2>
          </div>
          {description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
        <Link
          href="/web-stories"
          className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-bold text-[#0A2540] dark:text-white hover:text-[#BA2221] dark:hover:text-red-400 transition-colors self-start sm:self-auto"
        >
          <span>Ver todos</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div
        className={`flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 md:grid-cols-4 ${desktopColsClass} sm:gap-5 sm:overflow-visible sm:pb-0`}
      >
        {visible.map((story) => {
          const storyDateIso = story.publishedAt || story.updatedAt;
          const formattedDate = formatEditorialDate(storyDateIso, "short");

          return (
            <a
              key={story.slug}
              href={`/web-stories/${story.slug}`}
              className="group relative block w-[62vw] max-w-[220px] shrink-0 snap-start overflow-hidden rounded-xl bg-zinc-900 aspect-[3/4] sm:w-auto sm:max-w-none"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={story.posterPortraitUrl}
                alt={story.title}
                width={300}
                height={400}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent"
                aria-hidden="true"
              />
              <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4">
                {formattedDate && (
                  <time
                    dateTime={storyDateIso}
                    className="mb-1 block text-[11px] font-semibold text-white/80"
                  >
                    {formattedDate}
                  </time>
                )}
                <h3 className="font-sans text-sm sm:text-[15px] font-bold leading-snug text-white line-clamp-3 drop-shadow-xs">
                  {story.title}
                </h3>
              </div>
            </a>
          );
        })}
      </div>
    </section>
  );
}
