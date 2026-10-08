import type { BlogLocale, BlogSource } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";

interface BlogArticleSourcesProps {
  sources?: readonly BlogSource[];
  locale: BlogLocale;
}

export default function BlogArticleSources({ sources, locale }: BlogArticleSourcesProps) {
  if (!sources || sources.length === 0) {
    return null;
  }
  const labels = BLOG_LOCALE_HUB_LABELS[locale];
  const validSources = sources.filter((s) => Boolean(s && (s.url || s.title || s.name)));

  if (validSources.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-border pt-8" aria-labelledby="blog-sources-title">
      <h2 id="blog-sources-title" className="text-2xl font-semibold text-foreground">
        {labels.sources}
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
        {validSources.map((source, idx) => {
          const displayTitle =
            source.title ||
            source.name ||
            source.publisher ||
            (source.url ? source.url.replace(/^https?:\/\/(www\.)?/, "") : "Fonte de referência");
          const displayPublisher =
            source.publisher ||
            (source.name && source.name !== displayTitle ? source.name : undefined);
          const href = source.url || "#";

          return (
            <li key={`${href}-${idx}`}>
              <a href={href} target="_blank" rel="noopener noreferrer" className="blog-link font-medium">
                {displayTitle}
              </a>
              {displayPublisher && <span> — {displayPublisher}</span>}
              {source.accessedAt && (
                <span>
                  {" "}(acesso em <time dateTime={source.accessedAt}>{source.accessedAt}</time>)
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
