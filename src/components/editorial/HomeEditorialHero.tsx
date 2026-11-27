import Image from "next/image";
import Link from "next/link";
import { Clock } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import ApplinLeAudioCard from "@/components/editorial/ApplinLeAudioCard";

interface HomeEditorialHeroProps {
  leadArticle: BlogRegistryPost;
  topReadArticles?: readonly BlogRegistryPost[];
  bulletArticles?: readonly BlogRegistryPost[];
}

export default function HomeEditorialHero({
  leadArticle,
  topReadArticles = [],
  bulletArticles = [],
}: HomeEditorialHeroProps) {
  if (!leadArticle) return null;

  const leadUrl = getBlogPostUrl(leadArticle);
  const leadDate = formatEditorialDate(
    leadArticle.updatedAt || leadArticle.publishedAt,
    "short"
  );
  const leadAlt =
    leadArticle.media?.coverAlt ||
    (leadArticle.title ? `Guia principal: ${leadArticle.title}` : "Capa do guia principal");

  const feedArticles = topReadArticles.slice(0, 5);
  const bullets = bulletArticles.length > 0
    ? bulletArticles.slice(0, 2)
    : topReadArticles.slice(5, 7);

  return (
    <section aria-label="Destaques editoriais de capa" className="mb-10 sm:mb-14">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 xl:gap-8 items-stretch">
        {/* COLUNA 1: MANCHETE LÍDER COM BULLETS NO RODAPÉ (BENCHMARK ADMINISTRADORES) */}
        <article className="lg:col-span-5 xl:col-span-5 flex flex-col justify-between">
          <div>
            {/* Imagem de Capa 16:9 com reserva estrita de espaço para CLS = 0 */}
            {leadArticle.media?.coverHorizontal && (
              <Link
                href={leadUrl}
                style={{ aspectRatio: "16 / 9" }}
                className="relative block w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800 aspect-video shadow-xs transition-transform duration-300 hover:shadow-md"
              >
                <Image
                  src={leadArticle.media.coverHorizontal}
                  alt={leadAlt}
                  fill
                  priority
                  fetchPriority="high"
                  sizes="(min-width: 1280px) 42vw, (min-width: 1024px) 45vw, 100vw"
                  placeholder="blur"
                  blurDataURL={getBlurPlaceholder(leadArticle.media.blurDataURL)}
                  className="object-cover transition-transform duration-500 ease-out hover:scale-102"
                />
              </Link>
            )}

            {/* Metadados e Título da Manchete Líder */}
            <div className="mt-4">
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
                <span className="inline-block h-3 w-1.5 rounded-xs bg-[#BA2221]" aria-hidden="true" />
                <span className="text-[#BA2221] dark:text-red-400">
                  {leadArticle.category || "Destaque da Redação"}
                </span>
                {leadDate && (
                  <>
                    <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                    <time dateTime={leadArticle.updatedAt || leadArticle.publishedAt} className="normal-case font-medium">
                      {leadDate}
                    </time>
                  </>
                )}
                {leadArticle.readingTime && (
                  <>
                    <span aria-hidden="true" className="text-zinc-300 dark:text-zinc-700">·</span>
                    <span className="normal-case font-medium flex items-center gap-1">
                      <Clock className="h-3 w-3 inline" aria-hidden="true" />
                      {leadArticle.readingTime}
                    </span>
                  </>
                )}
              </div>

              {/* Manchete H1 */}
              <h1 className="font-serif text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-tight">
                <Link
                  href={leadUrl}
                  className="transition-colors hover:text-[#BA2221] dark:hover:text-[#BA2221]"
                >
                  {leadArticle.title}
                </Link>
              </h1>

              {/* Lide Informativo */}
              {leadArticle.excerpt && (
                <p className="mt-2 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed line-clamp-2">
                  {leadArticle.excerpt}
                </p>
              )}
            </div>
          </div>

          {/* Rodapé da Manchete: Links Rápidos de Apoio em Bullets */}
          {bullets.length > 0 && (
            <ul className="mt-4 pt-3.5 border-t border-zinc-200/70 dark:border-zinc-800 space-y-2">
              {bullets.map((art) => (
                <li key={art.slug} className="flex items-start gap-2">
                  <span className="text-[#BA2221] font-bold text-base leading-none pt-0.5" aria-hidden="true">•</span>
                  <Link
                    href={`/blog/${art.slug}`}
                    className="py-1 text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#BA2221] dark:hover:text-[#BA2221] transition-colors leading-snug line-clamp-2 sm:line-clamp-1"
                  >
                    {art.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        {/* COLUNA 2: FEED CENTRAL EM ALTA / MAIS LIDOS DA SEMANA */}
        <aside
          aria-label="Artigos em alta e mais lidos"
          className="lg:col-span-3 xl:col-span-3 flex flex-col justify-between pt-5 mt-2 lg:mt-0 lg:py-1 border-t lg:border-t-0 lg:border-l lg:border-r border-zinc-200 dark:border-zinc-800 lg:px-4 xl:px-5"
        >
          <div>
            <div className="flex items-center justify-between pb-2.5 mb-1 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xs font-black uppercase tracking-wider text-zinc-900 dark:text-zinc-100">
                Mais Lidos da Semana
              </h2>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Em alta
              </span>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {feedArticles.map((art) => {
                const coverImage = art.media?.coverHorizontal || art.media?.coverSquare;
                const altText =
                  art.media?.coverAlt ||
                  (art.title ? `Capa do guia: ${art.title}` : "Capa do guia");
                const artUrl = getBlogPostUrl(art);

                return (
                  <article key={art.slug} className="py-3.5 first:pt-2.5 last:pb-1">
                    <div className="flex items-start justify-between gap-3.5">
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-black uppercase tracking-wider text-[#BA2221] dark:text-red-400 mb-1">
                          {art.category || "Carreira"}
                        </span>
                        <h3 className="font-sans text-sm font-bold text-zinc-900 dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors leading-snug line-clamp-2">
                          <Link href={artUrl}>
                            {art.title}
                          </Link>
                        </h3>
                        {art.readingTime && (
                          <span className="mt-1.5 block text-xs text-zinc-500 dark:text-zinc-400">
                            {art.readingTime} de leitura
                          </span>
                        )}
                      </div>

                      {coverImage && (
                        <Link
                          href={artUrl}
                          tabIndex={-1}
                          aria-hidden="true"
                          className="group/thumb relative shrink-0 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 w-24 lg:w-20 aspect-[16/10] bg-zinc-100 dark:bg-zinc-800"
                        >
                          <Image
                            src={coverImage}
                            alt={altText}
                            width={192}
                            height={120}
                            sizes="(min-width: 1024px) 80px, 96px"
                            loading="lazy"
                            placeholder="blur"
                            blurDataURL={getBlurPlaceholder(art.media?.blurDataURL)}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
                          />
                        </Link>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </aside>

        {/* COLUNA 3: PODCAST APPLIN LÊ (MULTIMÍDIA DE ALTO IMPACTO) */}
        <div className="lg:col-span-4 xl:col-span-4 flex">
          <ApplinLeAudioCard className="w-full h-full" />
        </div>
      </div>
    </section>
  );
}
