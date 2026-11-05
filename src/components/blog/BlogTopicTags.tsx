import Link from "next/link";
import { getTopicUrl } from "@/lib/editorial/topics";

export default function BlogTopicTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-8" aria-labelledby="blog-topics-title">
      <h2 id="blog-topics-title" className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 flex items-center gap-2">
        <span aria-hidden="true">🏷️</span>
        <span>Tópicos relacionados</span>
      </h2>
      <div className="mt-4 flex flex-wrap gap-2.5">
        {tags.map((tag) => {
          const url = getTopicUrl(tag);
          return (
            <Link
              key={tag}
              href={url}
              className="inline-flex min-h-[40px] items-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white shadow-2xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
            >
              #{tag}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
