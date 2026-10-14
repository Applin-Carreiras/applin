import Link from "next/link";
import { getTopicUrl } from "@/lib/editorial/topics";

export default function BlogTopicTags({ tags }: { tags: readonly string[] }) {
  if (tags.length === 0) return null;

  return (
    <section className="border-t border-border pt-8" aria-labelledby="blog-topics-title">
      <h2 id="blog-topics-title" className="text-sm font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        Tópicos relacionados
      </h2>
      <div className="mt-4 flex flex-wrap gap-2">
        {tags.map((tag) => {
          const url = getTopicUrl(tag);
          return (
            <Link
              key={tag}
              href={url}
              className="inline-flex items-center rounded-md border border-input bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              #{tag}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
