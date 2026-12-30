import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { getPostKicker } from "@/lib/editorial/taxonomy";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface EditorialSpotlightBandProps {
  title?: string;
  articles: readonly BlogRegistryPost[];
}

/**
 * Full-bleed soft-gray editorial band inspired by InfoMoney's "IM Business" section:
 * asymmetric 6 + 3 + 3 grid with crisp hairlines, zero card boxes, and optional
 * supporting headlines with a vertical pipe (|) under the two right-hand columns
 * so all three columns align evenly along the bottom edge.
 */
export default function EditorialSpotlightBand({
  title = "Mercado & Trabalho no Brasil",
  articles,
}: EditorialSpotlightBandProps) {
  if (!articles || articles.length < 3) return null;

  const [lead, second, third, ...rest] = articles.slice(0, 7);
  const supportSecond = rest.slice(0, 2);
  const supportThird = rest.slice(2, 4);

  const renderLeadCard = (article: BlogRegistryPost) => {
    const href = getBlogPostUrl(article);
    const cover = article.media?.coverHorizontal || article.media?.coverSquare;
    const alt = article.media?.coverAlt || article.title;
    const dateIso = article.updatedAt || article.publishedAt;
    const formattedDate = formatEditorialDate(dateIso, "short");
    const summary = article.description || article.heroAnswer;

    return (
      <article
        key={article.slug}
        className="lg:col-span-6 flex flex-col justify-between pb-4 border-b border-zinc-200/80 dark:border-zinc-800 h-full"
      >
        <Link href={href} className="group block">
          {cover && (
            <div
              style={{ aspectRatio: "16 / 9" }}
              className="relative w-full overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800 aspect-video"
            >
              <Image
                src={cover}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 48vw, 100vw"
                loading="lazy"
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(article.media?.blurDataURL)}
                className="object-cover transition-transform duration-300 group-hover:scale-103"
              />
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span>{getPostKicker(article) || "Mercado & Dados"}</span>
            {formattedDate && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={dateIso} className="font-semibold normal-case tracking-normal">
                  {formattedDate}
                </time>
              </>
            )}
          </div>
          <h3 className="mt-1 font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug">
            {article.title}
          </h3>
          {summary && (
            <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
              {summary}
            </p>
          )}
        </Link>
      </article>
    );
  };

  const renderSecondaryColumn = (
    article: BlogRegistryPost,
    supportArticles: readonly BlogRegistryPost[],
  ) => {
    const href = getBlogPostUrl(article);
    const cover = article.media?.coverHorizontal || article.media?.coverSquare;
    const alt = article.media?.coverAlt || article.title;
    const dateIso = article.updatedAt || article.publishedAt;
    const formattedDate = formatEditorialDate(dateIso, "short");
    const summary = article.description || article.heroAnswer;

    return (
      <article
        key={article.slug}
        className="lg:col-span-3 flex flex-col justify-between gap-4 pb-4 border-b border-zinc-200/80 dark:border-zinc-800 h-full"
      >
        <Link href={href} className="group block">
          {cover && (
            <div
              style={{ aspectRatio: "16 / 9" }}
              className="relative w-full overflow-hidden rounded-lg bg-zinc-200 dark:bg-zinc-800 aspect-video"
            >
              <Image
                src={cover}
                alt={alt}
                fill
                sizes="(min-width: 1024px) 24vw, 100vw"
                loading="lazy"
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(article.media?.blurDataURL)}
                className="object-cover transition-transform duration-300 group-hover:scale-103"
              />
            </div>
          )}
          <div className="mt-3 flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            <span>{getPostKicker(article) || "Mercado & Dados"}</span>
            {formattedDate && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={dateIso} className="font-semibold normal-case tracking-normal">
                  {formattedDate}
                </time>
              </>
            )}
          </div>
          <h3 className="mt-1 font-heading text-base sm:text-[17px] font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-3">
            {article.title}
          </h3>
          {summary && (
            <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-zinc-600 dark:text-zinc-400 line-clamp-2">
              {summary}
            </p>
          )}
        </Link>

        {supportArticles.length > 0 && (
          <div className="space-y-2.5 border-t border-zinc-200/70 dark:border-zinc-800 pt-3">
            {supportArticles.map((supportArticle) => (
              <Link
                key={supportArticle.slug}
                href={getBlogPostUrl(supportArticle)}
                className="group/support block border-l-2 border-zinc-300 dark:border-zinc-700 pl-3 py-0.5 text-sm leading-snug text-zinc-700 dark:text-zinc-300 hover:border-[#BA2221] hover:text-[#BA2221] dark:hover:text-red-400 transition-colors"
              >
                <span className="line-clamp-2 font-medium">{supportArticle.title}</span>
              </Link>
            ))}
          </div>
        )}
      </article>
    );
  };

  return (
    <section
      aria-label={title}
      className="w-full bg-[#F7F8FA] dark:bg-zinc-900/70 border-y border-zinc-200/80 dark:border-zinc-800 py-10 sm:py-12 my-8 sm:my-10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-5 w-1 bg-[#BA2221] rounded-xs" aria-hidden="true" />
            <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white">
              {title}
            </h2>
          </div>
          <Link
            href="/indicadores"
            className="text-xs font-semibold text-zinc-600 dark:text-zinc-400 hover:text-[#BA2221] transition-colors"
          >
            Dados oficiais IBGE &amp; MTE →
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {renderLeadCard(lead)}
          {renderSecondaryColumn(second, supportSecond)}
          {renderSecondaryColumn(third, supportThird)}
        </div>
      </div>
    </section>
  );
}
