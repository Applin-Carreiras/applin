import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import ArticleCard from "@/components/editorial/ArticleCard";
import BlogQueryPagination from "@/components/blog/BlogQueryPagination";
import ConversionBanner from "@/components/landing/ConversionBanner";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { paginateItems } from "@/lib/editorial/pagination";

export const HOME_POSTS_PER_PAGE = 9;

interface PostFeedGridProps {
  articles: readonly BlogRegistryPost[];
  currentPage?: number;
  activeCategory?: string;
  activeSort?: string;
  heroArticle?: BlogRegistryPost;
  topRankedArticles?: BlogRegistryPost[];
  showConversionBanner?: boolean;
}

export default function PostFeedGrid({
  articles,
  currentPage = 1,
  activeCategory = "todos",
  activeSort = "recentes",
  heroArticle,
  topRankedArticles = [],
  showConversionBanner = true,
}: PostFeedGridProps) {
  const { items: paginatedArticles, totalPages } = paginateItems(
    articles,
    currentPage,
    HOME_POSTS_PER_PAGE
  );

  const featured = heroArticle || articles[0];
  const ranked = topRankedArticles.length > 0 ? topRankedArticles : articles.slice(1, 4);

  return (
    <section
      id="feed-artigos"
      aria-label="Feed de artigos e modelos de currículo"
      className="w-full space-y-8"
    >
      {/* DESTAQUE MOBILE EXCLUSIVO: ⚡ MAIS LIDO DA SEMANA + LISTA RÁPIDA (01, 02, 03) */}
      {currentPage === 1 && (!activeCategory || activeCategory === "todos") && featured && (
        <div className="block md:hidden space-y-4">
          {/* Card Mais Lido da Semana Mobile */}
          <article className="overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-sm p-4">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-bold text-amber-600 dark:text-amber-400 border border-amber-500/20 mb-3">
              <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" aria-hidden="true" />
              <span>MAIS LIDO DA SEMANA</span>
            </div>

            <div className="flex gap-3 items-center">
              {featured.media?.coverHorizontal && (
                <div className="w-24 h-20 shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800">
                  <Image
                    src={featured.media.coverHorizontal}
                    alt={featured.title || "Guia em destaque"}
                    width={120}
                    height={90}
                    placeholder="blur"
                    blurDataURL={getBlurPlaceholder(featured.media.blurDataURL)}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-50 leading-snug line-clamp-2">
                  <Link href={getBlogPostUrl(featured)} className="hover:underline">
                    {featured.title}
                  </Link>
                </h2>
                {featured.excerpt && (
                  <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2">
                    {featured.excerpt}
                  </p>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800 pt-2.5 text-xs">
              <span className="text-zinc-500 dark:text-zinc-400">
                {formatEditorialDate(featured.updatedAt || featured.publishedAt, "short")}
                {featured.readingTime && ` • ${featured.readingTime}`}
              </span>
              <Link
                href={getBlogPostUrl(featured)}
                className="inline-flex items-center gap-1 font-bold text-blue-600 dark:text-blue-400"
              >
                <span>Ler</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Ranking Top 3 Mobile */}
          <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs">
            <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-2">
              Mais lidos da semana
            </h3>
            <ol className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {ranked.slice(0, 3).map((item, idx) => (
                <li key={item.articleId || item.slug}>
                  <Link
                    href={getBlogPostUrl(item)}
                    className="flex items-center gap-3 py-2.5 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    <span className="text-base font-black text-zinc-400 dark:text-zinc-600 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="line-clamp-1 leading-snug">{item.title}</span>
                  </Link>
                </li>
              ))}
            </ol>
          </div>
        </div>
      )}

      {/* GRADE DE ARTIGOS PADRÃO (1 col mobile, 3 col md/lg) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {paginatedArticles.map((article) => (
          <ArticleCard
            key={article.articleId || article.slug}
            article={article}
            headingLevel="h2"
          />
        ))}
      </div>

      {paginatedArticles.length === 0 && (
        <div className="rounded-2xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center">
          <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
            Nenhum guia encontrado para os filtros selecionados.
          </p>
        </div>
      )}

      {/* BANNER DE CONVERSÃO INTEGRADO ANTES DA PAGINAÇÃO */}
      {showConversionBanner && <ConversionBanner />}

      {/* PAGINAÇÃO LIMPA COM URLs AMIGÁVEIS BASEPATH="/" */}
      <BlogQueryPagination
        currentPage={currentPage}
        totalPages={totalPages}
        currentCategory={activeCategory}
        currentSort={activeSort}
        basePath="/"
        ariaLabel="Navegação da página inicial de artigos"
      />
    </section>
  );
}
