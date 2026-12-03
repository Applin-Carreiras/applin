import Link from "next/link";
import { ArrowRight, Layers } from "lucide-react";
import type { WebStoryRecord } from "@/lib/editorial/webStories";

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
  maxItems = 6,
}: WebStoriesStripSectionProps) {
  const visible = stories.slice(0, maxItems);
  if (visible.length === 0) return null;

  return (
    <section
      aria-label={heading}
      className="my-10 sm:my-12 rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/60 p-5 sm:p-7 shadow-2xs"
    >
      <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
            <Layers className="h-3.5 w-3.5" aria-hidden="true" />
            Leitura Rápida AMP
          </span>
          <h2 className="mt-1 font-serif text-xl sm:text-2xl font-bold tracking-tight text-slate-900 dark:text-zinc-50">
            {heading}
          </h2>
          {description && (
            <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
              {description}
            </p>
          )}
        </div>
        <Link
          href="/web-stories"
          className="inline-flex items-center gap-1 text-sm font-bold text-[#0A2540] dark:text-sky-300 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors self-start sm:self-auto"
        >
          <span>Ver todos os Web Stories</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-6">
        {visible.map((story) => (
          <a
            key={story.slug}
            href={`/web-stories/${story.slug}`}
            className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#0A2540] shadow-2xs transition-transform hover:-translate-y-0.5"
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
              className="absolute inset-0 bg-gradient-to-t from-[#061526]/95 via-[#0A2540]/45 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-3">
              <span className="inline-block rounded bg-[#BA2221] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                {story.category || "Carreira"}
              </span>
              <h3 className="mt-1.5 line-clamp-3 font-serif text-xs sm:text-sm font-bold leading-snug text-white group-hover:underline">
                {story.title}
              </h3>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
