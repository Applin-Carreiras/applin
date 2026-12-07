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
 * Full-bleed soft-gray editorial band inspired by InfoMoney's "Global" section:
 * asymmetric 6 + 3 + 3 grid with crisp hairlines and zero heavy card boxes.
 */
export default function EditorialSpotlightBand({
  title = "Mercado & Trabalho no Brasil",
  articles,
}: EditorialSpotlightBandProps) {
  if (!articles || articles.length < 3) return null;

  const [lead, second, third] = articles.slice(0, 3);

  const renderCard = (article: BlogRegistryPost, isLead: boolean) => {
    const href = getBlogPostUrl(article);
    const cover = article.media?.coverHorizontal || article.media?.coverSquare;
    const alt = article.media?.coverAlt || article.title;
    const dateIso = article.updatedAt || article.publishedAt;
    const formattedDate = formatEditorialDate(dateIso, "short");

    return (
      <article
        key={article.slug}
        className={`${isLead ? "lg:col-span-6" : "lg:col-span-3"} flex flex-col justify-between pb-4 border-b border-zinc-200/80 dark:border-zinc-800`}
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
                sizes={isLead ? "(min-width: 1024px) 48vw, 100vw" : "(min-width: 1024px) 24vw, 100vw"}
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
          <h3
            className={`mt-1 font-serif font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug ${
              isLead ? "text-xl sm:text-2xl" : "text-base sm:text-[17px]"
            }`}
          >
            {article.title}
          </h3>
        </Link>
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
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white">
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {renderCard(lead, true)}
          {renderCard(second, false)}
          {renderCard(third, false)}
        </div>
      </div>
    </section>
  );
}
