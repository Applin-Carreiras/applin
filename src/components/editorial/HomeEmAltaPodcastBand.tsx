import Image from "next/image";
import Link from "next/link";
import { Headphones, ArrowRight } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import {
  parseIsoDurationSeconds,
  type ApplinLePodcastEpisode,
} from "@/lib/editorial/applinLePodcasts";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { getPostKicker } from "@/lib/editorial/taxonomy";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import HomePodcastPlayButton from "@/components/editorial/HomePodcastPlayButton";

interface HomeEmAltaPodcastBandProps {
  articles: readonly BlogRegistryPost[];
  episodes: readonly ApplinLePodcastEpisode[];
}

/**
 * InfoMoney-style "Em alta" 3-card row paired with a compact Podcast Applin Lê sidebar.
 */
export default function HomeEmAltaPodcastBand({
  articles,
  episodes,
}: HomeEmAltaPodcastBandProps) {
  const emAlta = articles.slice(0, 3);
  const topEpisodes = episodes.slice(0, 3);

  if (emAlta.length === 0) return null;

  return (
    <section
      aria-label="Em alta e Podcast Applin Lê"
      className="my-8 sm:my-10 pt-8 border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Esquerda (9 cols): | Em alta */}
        <div className="lg:col-span-9">
          <div className="flex items-center gap-2 mb-4">
            <span className="inline-block h-5 w-1 bg-[#BA2221] rounded-xs" aria-hidden="true" />
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white">
              Em alta
            </h2>
          </div>

          <div className="grid gap-5 sm:grid-cols-3">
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
                    <h3 className="mt-1 font-serif text-base font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-3">
                      {article.title}
                    </h3>
                  </Link>
                </article>
              );
            })}
          </div>
        </div>

        {/* Direita (3 cols): Podcast Applin Lê (Compacto, estilo Colunistas do InfoMoney) */}
        <aside
          aria-label="Podcast Applin Lê"
          className="lg:col-span-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4"
        >
          <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex items-center gap-2">
              <Headphones className="h-4 w-4 text-[#BA2221]" aria-hidden="true" />
              <h2 className="font-serif text-base font-bold text-[#0A2540] dark:text-white">
                Podcast Applin Lê
              </h2>
            </div>
          </div>

          <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {topEpisodes.map((ep, idx) => {
              const epDate = formatEditorialDate(ep.publishedAt, "short");
              const episodeNumber = `#${String(episodes.length - idx).padStart(2, "0")}`;

              return (
                <div
                  key={ep.slug}
                  className="group flex items-start gap-2.5 py-2.5 first:pt-1.5"
                >
                  <HomePodcastPlayButton
                    episode={{
                      slug: ep.slug,
                      title: ep.title,
                      audioUrl: ep.audioUrl,
                      durationLabel: ep.durationLabel,
                      totalSeconds: parseIsoDurationSeconds(ep.durationIso),
                      audioPersona: ep.audioPersona,
                      episodeNumber,
                    }}
                  />
                  <Link
                    href={`/blog/${ep.slug}#podcast`}
                    className="min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540]"
                  >
                    <span className="block text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
                      {ep.audioPersona} · {ep.durationLabel}
                      {epDate && (
                        <>
                          {" · "}
                          <time dateTime={ep.publishedAt}>{epDate}</time>
                        </>
                      )}
                    </span>
                    <p className="text-xs font-bold text-[#0A2540] dark:text-zinc-100 group-hover:text-[#BA2221] transition-colors leading-snug line-clamp-2">
                      {ep.title}
                    </p>
                  </Link>
                </div>
              );
            })}
          </div>

          <Link
            href="/podcasts"
            className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 py-2 text-xs font-bold text-[#0A2540] dark:text-zinc-200 hover:border-[#0A2540] hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors min-h-[38px]"
          >
            <span>Ouvir todos os podcasts</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </aside>
      </div>
    </section>
  );
}
