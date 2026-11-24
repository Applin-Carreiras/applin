import Image from "next/image";
import Link from "next/link";
import { TrendingUp, Clock } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import ApplinLeAudioCard from "@/components/editorial/ApplinLeAudioCard";

interface HomeEditorialHeroProps {
  leadArticle: BlogRegistryPost;
  topReadArticles: readonly BlogRegistryPost[];
}

export default function HomeEditorialHero({
  leadArticle,
  topReadArticles,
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

  const sidebarArticles = topReadArticles.slice(0, 3);

  return (
    <section aria-label="Destaques editoriais de capa" className="mb-12 sm:mb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* COLUNA ESQUERDA: SUPER DESTAQUE DE CAPA (MANCHETE PRINCIPAL) */}
        <article className="lg:col-span-7 xl:col-span-8 group flex flex-col">
          {/* Imagem de Capa Grande 16:9 */}
          {leadArticle.media?.coverHorizontal && (
            <Link
              href={leadUrl}
              className="relative block w-full overflow-hidden rounded-2xl bg-zinc-100 dark:bg-zinc-800 aspect-[16/9] shadow-sm transition-transform duration-300 hover:shadow-md"
            >
              <Image
                src={leadArticle.media.coverHorizontal}
                alt={leadAlt}
                fill
                priority
                sizes="(min-width: 1280px) 56vw, (min-width: 1024px) 58vw, 100vw"
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(leadArticle.media.blurDataURL)}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
            </Link>
          )}

          {/* Conteúdo Editorial da Matéria de Capa */}
          <div className="mt-5">
            {/* Kicker Editorial com Assinatura Carmim */}
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2.5">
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

            {/* Manchete Principal H1 */}
            <h1 className="font-serif text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.15]">
              <Link
                href={leadUrl}
                className="transition-colors hover:text-[#BA2221] dark:hover:text-[#BA2221]"
              >
                {leadArticle.title}
              </Link>
            </h1>

            {/* Resumo / Lide Informativo */}
            {leadArticle.excerpt && (
              <p className="mt-3 text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl line-clamp-3">
                {leadArticle.excerpt}
              </p>
            )}
          </div>
        </article>

        {/* COLUNA DIREITA: EM ALTA ESTA SEMANA (LISTA COMPACTA E ELEGANTE) */}
        <aside
          aria-label="Mais lidos e em alta"
          className="lg:col-span-5 xl:col-span-4 flex flex-col justify-between rounded-2xl bg-zinc-50/70 dark:bg-zinc-900/50 border border-zinc-200/60 dark:border-zinc-800/60 p-5 sm:p-6"
        >
          <div>
            {/* Cabeçalho do Bloco Lateral */}
            <div className="flex items-center justify-between pb-3.5 mb-2 border-b border-zinc-200/70 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-[#BA2221]" aria-hidden="true" />
                <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Mais Lidos da Semana
                </h2>
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                Em alta
              </span>
            </div>

            {/* Lista dos Mais Lidos */}
            <ol className="divide-y divide-zinc-200/50 dark:divide-zinc-800/40">
              {sidebarArticles.map((article, idx) => {
                const articleUrl = getBlogPostUrl(article);
                const rankNumber = String(idx + 1).padStart(2, "0");
                const coverThumb = article.media?.coverHorizontal || article.media?.coverSquare;
                const thumbAlt = article.media?.coverAlt || article.title;

                return (
                  <li key={article.slug || article.articleId} className="py-3.5 first:pt-1 last:pb-1">
                    <Link
                      href={articleUrl}
                      className="group flex items-start gap-3.5 sm:gap-4 transition-colors"
                    >
                      {/* Número do Ranking */}
                      <span
                        aria-hidden="true"
                        className="select-none font-bold text-xl sm:text-2xl text-zinc-500 dark:text-zinc-400 group-hover:text-[#BA2221] transition-colors tabular-nums shrink-0 pt-0.5"
                      >
                        {rankNumber}
                      </span>

                      {/* Informações da Notícia */}
                      <div className="flex-1 min-w-0">
                        {article.category && (
                          <span className="block text-[11px] font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300 mb-1">
                            {article.category}
                          </span>
                        )}
                        <h3 className="font-sans text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
                          {article.title}
                        </h3>
                        {article.readingTime && (
                          <span className="mt-1 block text-xs text-zinc-600 dark:text-zinc-300">
                            {article.readingTime}
                          </span>
                        )}
                      </div>

                      {/* Miniatura Compacta */}
                      {coverThumb && (
                        <div className="relative shrink-0 w-16 h-16 sm:w-18 sm:h-18 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                          <Image
                            src={coverThumb}
                            alt={thumbAlt}
                            fill
                            sizes="72px"
                            className="object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ol>

            {/* BLOCO MULTIMÍDIA DE RETENÇÃO: APPLIN LÊ (EDIÇÃO NARRADA) */}
            <div className="mt-5 pt-4 border-t border-zinc-200/70 dark:border-zinc-800">
              <ApplinLeAudioCard />
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
