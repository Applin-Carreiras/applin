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
            <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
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
        className={`flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2 sm:grid sm:grid-cols-2 md:grid-cols-4 ${desktopColsClass} sm:gap-6 sm:overflow-visible sm:pb-0`}
      >
        {visible.map((story) => {
          const storyDateIso = story.publishedAt || story.updatedAt;
          const formattedDate = formatEditorialDate(storyDateIso, "short");

          return (
            <a
              key={story.slug}
              href={`/web-stories/${story.slug}`}
              className="group flex w-[62vw] max-w-[220px] shrink-0 snap-start flex-col sm:w-auto sm:max-w-none"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={story.posterPortraitUrl}
                  alt={story.title}
                  width={300}
                  height={400}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                />
                <div
                  className="pointer-events-none absolute inset-x-2.5 top-2.5 flex gap-1"
                  aria-hidden="true"
                >
                  <span className="h-0.5 flex-1 rounded-full bg-white/90 shadow-2xs" />
                  <span className="h-0.5 flex-1 rounded-full bg-white/45" />
                  <span className="h-0.5 flex-1 rounded-full bg-white/45" />
                </div>
              </div>
              <div className="mt-3 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <span>{story.category || "Carreira"}</span>
                  {formattedDate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <time dateTime={storyDateIso} className="font-semibold normal-case tracking-normal">
                        {formattedDate}
                      </time>
                    </>
                  )}
                </div>
                <h3 className="font-sans text-sm sm:text-base font-bold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-3 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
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
