import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { getPostKicker } from "@/lib/editorial/taxonomy";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface HomeEmAltaPodcastBandProps {
  articles: readonly BlogRegistryPost[];
  /** @deprecated Sidebar de podcast removida da Home para reduzir ruído de interface. */
  episodes?: readonly ApplinLePodcastEpisode[];
}

/**
 * Faixa editorial "Em alta" em largura total na Home (4 cards em desktop).
 */
export default function HomeEmAltaPodcastBand({
  articles,
}: HomeEmAltaPodcastBandProps) {
  const emAlta = articles.slice(0, 4);

  if (emAlta.length === 0) return null;

  return (
    <section
      aria-label="Em alta"
      className="my-8 sm:my-10 pt-8 border-t border-zinc-200 dark:border-zinc-800"
    >
      <div>
        <div className="flex items-center gap-2 mb-4">
          <span className="inline-block h-5 w-1 bg-[#BA2221] rounded-xs" aria-hidden="true" />
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white">
            Em alta
          </h2>
        </div>

        <div className={`grid gap-5 sm:grid-cols-2 ${emAlta.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
            {emAlta.map((article) => {
              const href = getBlogPostUrl(article);
              const cover = article.media?.coverHorizontal || article.media?.coverSquare;
              const alt = article.media?.coverAlt || article.title;
              const dateIso = article.updatedAt || article.publishedAt;
              const formattedDate = formatEditorialDate(dateIso, "short");

              return (
                <article key={article.slug} className="group flex flex-col">
                  <Link href={href} className="block">
                    {cover && (
                      <div
                        style={{ aspectRatio: "16 / 9" }}
                        className="relative w-full overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-800 aspect-video"
                      >
                        <Image
                          src={cover}
                          alt={alt}
                          fill
                          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 32vw, 100vw"
                          loading="lazy"
                          placeholder="blur"
                          blurDataURL={getBlurPlaceholder(article.media?.blurDataURL)}
                          className="object-cover transition-transform duration-300 group-hover:scale-103"
                        />
                      </div>
                    )}
                    <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                      <span>{getPostKicker(article) || "Carreira"}</span>
                      {formattedDate && (
                        <>
                          <span aria-hidden="true" className="text-zinc-400">·</span>
                          <time dateTime={dateIso} className="font-semibold normal-case tracking-normal text-zinc-500 dark:text-zinc-400">
                            {formattedDate}
                          </time>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 font-heading text-base font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-3">
                      {article.title}
                    </h3>
                  </Link>
                </article>
              );
            })}
        </div>
      </div>
    </section>
  );
}
