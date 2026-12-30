import Image from "next/image";
import Link from "next/link";
import type { BlogLocale, BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl, getPublishedBlogPosts } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import LoadMoreArticleList from "@/components/editorial/LoadMoreArticleList";
import { getPostKicker } from "@/lib/editorial/taxonomy";

export function parseArticleDate(article: Pick<BlogPost, "publishedAt" | "updatedAt">): number {
  return Date.parse(article.publishedAt || article.updatedAt || "") || 0;
}

export interface MostRecentArticlesSectionProps {
  currentSlug?: string;
  excludeSlugs?: readonly string[];
  locale?: BlogLocale;
  articles?: readonly BlogPost[];
  filterType?: "article" | "news";
  limit?: number;
  initialVisible?: number;
  pageSize?: number;
  badgeLabel?: string;
  heading?: string;
  description?: string;
  showAllLink?: boolean;
  allHref?: string;
  allLabel?: string;
  className?: string;
  compact?: boolean;
}

export function resolveMostRecentArticles(
  currentSlug?: string,
  locale: BlogLocale = "pt-BR",
  customArticles?: readonly BlogPost[],
  limit: number = 5,
  excludeSlugs?: readonly string[],
  filterType?: "article" | "news"
): BlogPost[] {
  const excluded = new Set<string>();
  if (currentSlug) excluded.add(currentSlug);
  if (excludeSlugs) {
    for (const slug of excludeSlugs) {
      excluded.add(slug);
    }
  }

  const source = customArticles !== undefined ? customArticles : getPublishedBlogPosts(locale);

  return [...source]
    .filter((post) => {
      if (excluded.has(post.slug)) return false;
      if (post.status !== undefined && post.status !== "published") return false;
      if (filterType === "news") return post.type === "news";
      if (filterType === "article") return post.type !== "news";
      return true;
    })
    .sort((a, b) => parseArticleDate(b) - parseArticleDate(a))
    .slice(0, limit);
}

export default function MostRecentArticlesSection({
  currentSlug,
  excludeSlugs,
  locale = "pt-BR",
  articles: customArticles,
  filterType,
  limit = 5,
  initialVisible,
  pageSize = 5,
  badgeLabel = "Recém-publicados",
  heading = "Mais recentes no Applin Carreiras",
  description = "Acompanhe em ordem cronológica os últimos guias práticos, análises salariais e tutoriais de carreira.",
  showAllLink = false,
  allHref = "/blog/recentes",
  allLabel = "Ver arquivo completo →",
  className = "",
  compact = false,
}: MostRecentArticlesSectionProps) {
  const posts = resolveMostRecentArticles(currentSlug, locale, customArticles, limit, excludeSlugs, filterType);

  if (posts.length === 0) {
    return null;
  }

  const listItems = posts.map((post, idx) => {
    const coverImage = post.media?.coverHorizontal || post.media?.coverSquare;
    const altText =
      post.media?.coverAlt ||
      (post.title ? `Ilustração do guia: ${post.title}` : "Ilustração do guia");
    const formattedDate = formatEditorialDate(post.publishedAt || post.updatedAt, "short");

    return (
      <li key={post.slug} className={compact ? "py-3 first:pt-1 last:pb-1" : "py-4 sm:py-5 first:pt-1 last:pb-1"}>
        <article className={`flex items-center ${compact ? "gap-3" : "gap-3 sm:gap-4 md:gap-5"}`}>
          {/* Número tipográfico grande (oculto no modo compacto) */}
          {!compact && (
            <span
              aria-hidden="true"
              className="select-none font-bold text-2xl sm:text-3xl text-zinc-500 dark:text-zinc-400 shrink-0 w-8 sm:w-10 text-right tabular-nums"
            >
              {String(idx + 1).padStart(2, "0")}
            </span>
          )}

          {/* Informações e título do artigo (meio) */}
          <div className="min-w-0 flex-1">
            <div className={`flex flex-wrap items-center gap-2 text-[11px] font-semibold uppercase tracking-wider mb-0.5 ${compact ? "text-zinc-500 dark:text-zinc-400" : "text-xs text-emerald-800 dark:text-emerald-300 mb-1"}`}>
              <span>{getPostKicker(post)}</span>
              {formattedDate && (
                <>
                  <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">·</span>
                  <time
                    dateTime={post.publishedAt || post.updatedAt}
                    className="text-zinc-500 dark:text-zinc-400 normal-case tracking-normal"
                  >
                    {formattedDate}
                  </time>
                </>
              )}
              {post.readingTime && (
                <>
                  <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">·</span>
                  <span className="text-zinc-500 dark:text-zinc-400 normal-case tracking-normal">
                    {post.readingTime} de leitura
                  </span>
                </>
              )}
            </div>

            <h3 className={compact ? "text-sm sm:text-[15px] font-semibold leading-snug text-zinc-800 dark:text-zinc-200" : "text-base sm:text-lg font-bold leading-snug text-zinc-900 dark:text-zinc-100"}>
              <Link
                href={getBlogPostUrl(post)}
                className="hover:underline hover:text-emerald-800 dark:hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 transition-colors"
              >
                {post.title}
              </Link>
            </h3>
          </div>

          {/* Thumbnail à direita */}
          {coverImage && (
            <Link
              href={getBlogPostUrl(post)}
              tabIndex={-1}
              aria-hidden="true"
              className={`group/thumb relative shrink-0 overflow-hidden border border-zinc-200 dark:border-zinc-800 aspect-[16/10] bg-zinc-100 dark:bg-zinc-800 ${
                compact
                  ? "rounded-lg w-20 sm:w-24"
                  : "rounded-xl w-24 sm:w-32 md:w-36 shadow-2xs in-[.blog-layout]:rounded-lg in-[.blog-layout]:border-0 in-[.blog-layout]:shadow-none"
              }`}
            >
              <Image
                src={coverImage}
                alt={altText}
                width={320}
                height={200}
                sizes={compact ? "96px" : "(min-width: 640px) 144px, 96px"}
                loading="lazy"
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(post.media?.blurDataURL)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
              />
            </Link>
          )}
        </article>
      </li>
    );
  });

  const listClassName = "divide-y divide-zinc-100 dark:divide-zinc-800/40 in-[.blog-layout]:divide-article-divider dark:in-[.blog-layout]:divide-article-divider";

  return (
    <section
      aria-labelledby="most-recent-heading"
      className={`border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10 ${className}`}
    >
      <div className={compact ? "mb-4 space-y-1" : "mb-6 space-y-1.5"}>
        {!compact && (
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              <span aria-hidden="true">⏱️</span>
              <span>{badgeLabel}</span>
            </span>
          </div>
        )}
        <h2
          id="most-recent-heading"
          className={compact ? "font-heading text-lg sm:text-xl font-bold tracking-tight text-zinc-800 dark:text-zinc-200" : "text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"}
        >
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          {description}
        </p>
        {showAllLink && (
          <div className="pt-1">
            <Link
              href={allHref}
              className="inline-flex min-h-[44px] items-center text-sm font-bold text-emerald-800 dark:text-emerald-400 hover:underline"
            >
              {allLabel}
            </Link>
          </div>
        )}
      </div>

      {initialVisible !== undefined && posts.length > initialVisible ? (
        <LoadMoreArticleList
          items={listItems}
          initialVisible={initialVisible}
          pageSize={pageSize}
          listTag="ol"
          listClassName={listClassName}
        />
      ) : (
        <ol className={listClassName}>{listItems}</ol>
      )}
    </section>
  );
}
