import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Flame } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { getPostKicker } from "@/lib/editorial/taxonomy";

interface BlogFeaturedSpotlightProps {
  heroArticle: BlogRegistryPost;
  rankedArticles: BlogRegistryPost[];
}

export default function BlogFeaturedSpotlight({
  heroArticle,
  rankedArticles,
}: BlogFeaturedSpotlightProps) {
  if (!heroArticle) return null;

  const heroDate = formatEditorialDate(
    heroArticle.updatedAt || heroArticle.publishedAt,
    "long"
  );
  const heroUrl = getBlogPostUrl(heroArticle);
  const heroAltText =
    heroArticle.media?.coverAlt ||
    (heroArticle.title ? `Ilustração: ${heroArticle.title}` : "Ilustração do artigo");

  return (
    <section
      aria-label="Artigos em destaque da semana"
      className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch"
    >
      {/* CARD PRINCIPAL: MAIS LIDO DA SEMANA (7 Colunas no Desktop) */}
      <article className="lg:col-span-7 flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#0A2540] text-white p-6 sm:p-8 shadow-md relative">
        {/* Glow sutil */}
        <div
          className="pointer-events-none absolute -right-12 -bottom-12 h-48 w-48 rounded-full bg-blue-500/20 blur-2xl"
          aria-hidden="true"
        />

        <div>
          {/* Badge de Destaque */}
          <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs sm:text-sm font-bold tracking-wide text-amber-300 border border-amber-400/30">
            <Flame className="h-4 w-4 text-amber-400" aria-hidden="true" />
            <span>MAIS LIDO DA SEMANA</span>
          </div>

          <div className="mt-4 grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
            <div className="sm:col-span-7">
              <h2 className="font-heading text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight">
                <Link
                  href={heroUrl}
                  className="hover:underline focus-visible:outline-2 focus-visible:outline-white"
                >
                  {heroArticle.title}
                </Link>
              </h2>
              {heroArticle.excerpt && (
                <p className="mt-2.5 text-sm sm:text-base text-blue-100/80 line-clamp-3 leading-relaxed">
                  {heroArticle.excerpt}
                </p>
              )}
            </div>

            {/* Imagem de Capa do Card Principal */}
            {heroArticle.media?.coverHorizontal && (
              <div className="sm:col-span-5 overflow-hidden rounded-xl bg-zinc-900/40 border border-white/10 shadow-inner">
                <Image
                  src={heroArticle.media.coverHorizontal}
                  alt={heroAltText}
                  width={400}
                  height={225}
                  placeholder="blur"
                  blurDataURL={getBlurPlaceholder(heroArticle.media.blurDataURL)}
                  className="aspect-[16/10] sm:aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-105"
                  sizes="(min-width: 1024px) 25vw, (min-width: 640px) 40vw, 100vw"
                />
              </div>
            )}
          </div>
        </div>

        {/* Rodapé com Metadados e CTA */}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10 text-xs sm:text-sm text-blue-200">
          <div className="flex items-center gap-2">
            {heroDate && <span>Atualizado em {heroDate}</span>}
            {heroArticle.readingTime && (
              <>
                <span className="text-white/40">•</span>
                <span>{heroArticle.readingTime}</span>
              </>
            )}
          </div>

          <Link
            href={heroUrl}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-4 py-2 text-sm font-bold text-white transition-colors cursor-pointer border border-white/15"
          >
            <span>Ler guia completo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </article>

      {/* WIDGET LATERAL: MAIS LIDOS DA SEMANA (5 Colunas no Desktop) */}
      <aside
        aria-label="Mais lidos da semana"
        className="lg:col-span-5 flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-sm"
      >
        <div>
          <div className="flex items-center justify-between pb-3 border-b border-zinc-200 dark:border-zinc-800">
            <h3 className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              Mais lidos da semana
            </h3>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
              Em alta
            </span>
          </div>

          <ol className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {rankedArticles.slice(0, 3).map((article, index) => {
              const articleUrl = getBlogPostUrl(article);
              const rankNumber = String(index + 1).padStart(2, "0");

              return (
                <li key={article.articleId || article.slug}>
                  <Link
                    href={articleUrl}
                    className="group flex items-start gap-4 py-3.5 sm:py-4 transition-colors hover:text-blue-700 dark:hover:text-blue-400 focus-visible:outline-2 focus-visible:outline-zinc-900"
                  >
                    <span
                      aria-hidden="true"
                      className="shrink-0 text-xl sm:text-2xl font-black text-zinc-400 dark:text-zinc-600 group-hover:text-blue-600 transition-colors"
                    >
                      {rankNumber}
                    </span>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100 group-hover:underline leading-snug line-clamp-2">
                        {article.title}
                      </h4>
                      {getPostKicker(article) && (
                        <span className="inline-block mt-1 text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          {getPostKicker(article)}
                        </span>
                      )}
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800">
          <p className="text-xs text-zinc-700 dark:text-zinc-300">
            Guias atualizados com modelos prontos para copiar e preencher.
          </p>
        </div>
      </aside>
    </section>
  );
}
