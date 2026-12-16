import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBlogPostUrl, type BlogPost } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { EDITORIAL_SECTION_BY_SLUG, resolvePostSections } from "@/lib/editorial/taxonomy";

interface ArticleContinueReadingCardProps {
  currentPost: BlogPost;
  livePosts?: readonly BlogPost[];
}

export function resolveNextArticleInSection(
  currentPost: BlogPost,
  livePosts?: readonly BlogPost[],
): BlogPost | null {
  const catalog = (
    livePosts && livePosts.length > 0 ? livePosts : (blogPostsFromRegistry as readonly BlogPost[])
  ).filter(
    (p) =>
      p.status === "published" &&
      p.locale === currentPost.locale &&
      p.slug !== currentPost.slug &&
      (currentPost.type === "news" ? p.type === "news" : p.type !== "news"),
  );

  if (catalog.length === 0) return null;

  const { section: currentSection } = resolvePostSections(currentPost);
  const sortByRecent = (a: BlogPost, b: BlogPost) =>
    (Date.parse(b.updatedAt || b.publishedAt || "") || 0) -
    (Date.parse(a.updatedAt || a.publishedAt || "") || 0);

  const sameSection = currentSection
    ? catalog
        .filter((p) => resolvePostSections(p).section === currentSection)
        .toSorted(sortByRecent)
    : [];

  return sameSection[0] ?? catalog.toSorted(sortByRecent)[0] ?? null;
}

/**
 * Bloco enxuto de recirculação imediata ao final do texto do artigo (antes da FAQ/rodapé).
 * Server Component puro, sem JS no cliente e sem alterar a hierarquia de headings (H2/H3).
 */
export default function ArticleContinueReadingCard({
  currentPost,
  livePosts,
}: ArticleContinueReadingCardProps) {
  const nextPost = resolveNextArticleInSection(currentPost, livePosts);
  if (!nextPost) return null;

  const { section } = resolvePostSections(nextPost);
  const sectionLabel = section ? EDITORIAL_SECTION_BY_SLUG[section].label : "Carreira";
  const href = getBlogPostUrl(nextPost);

  return (
    <aside
      aria-label="Continue lendo"
      className="not-prose border-t border-zinc-200 dark:border-zinc-800 pt-5 pb-1"
    >
      <p className="text-[11px] font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
        Continue lendo em {sectionLabel}
      </p>
      <Link
        href={href}
        className="group mt-1.5 flex min-h-[48px] items-center justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540]"
      >
        <div className="min-w-0">
          <p className="font-heading text-lg sm:text-xl font-bold leading-snug text-[#0A2540] dark:text-zinc-50 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
            {nextPost.title}
          </p>
          {nextPost.readingTime && (
            <p className="mt-1 text-xs sm:text-sm font-medium text-zinc-500 dark:text-zinc-400">
              {nextPost.readingTime} de leitura
            </p>
          )}
        </div>
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-[#0A2540] dark:text-zinc-100 transition-colors group-hover:border-[#BA2221] group-hover:bg-[#BA2221] group-hover:text-white">
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </Link>
    </aside>
  );
}
