"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { motion } from "framer-motion";
import type { BlogContentType, BlogLocale } from "@/lib/seo/blog";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

export interface CarouselArticle {
  slug: string;
  title: string;
  locale?: BlogLocale;
  type?: BlogContentType;
  excerpt?: string;
  description?: string;
  category?: string;
  readingTime?: string;
  authorName?: string;
  publishedAt?: string;
  updatedAt?: string;
  media?: {
    coverHorizontal?: string;
    coverSquare?: string;
    coverAlt?: string;
    blurDataURL?: string;
  };
}

export interface MinimalistArticleCarouselProps {
  articles: readonly CarouselArticle[];
  title?: string;
  titleId?: string;
  subtitle?: string;
  badge?: string;
  ariaLabel?: string;
  itemWidthClass?: string;
  className?: string;
  headingLevel?: "h2" | "h3";
}

export default function MinimalistArticleCarousel({
  articles,
  title,
  titleId,
  subtitle,
  badge,
  ariaLabel = "Carrossel de artigos",
  itemWidthClass = "w-[280px] sm:w-[320px] md:w-[350px]",
  className = "",
  headingLevel = "h3",
}: MinimalistArticleCarouselProps) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const { scrollLeft, scrollWidth, clientWidth } = el;
    setCanScrollLeft(scrollLeft > 4);
    setCanScrollRight(scrollLeft + clientWidth < scrollWidth - 4);
  }, []);

  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    checkScroll();

    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);

    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, [checkScroll, articles]);

  const scrollByAmount = (direction: "left" | "right") => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const scrollAmount = Math.max(280, el.clientWidth * 0.75);
    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };

  if (!articles || articles.length === 0) {
    return null;
  }

  const HeadingTag = headingLevel;

  return (
    <div className={`relative w-full ${className}`} role="region" aria-label={ariaLabel}>
      {/* Header com Título & Controles Ergonômicos (alvos >= 44px) */}
      {(title || subtitle || badge || articles.length > 1) && (
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            {badge && (
              <span className="mb-2 inline-block text-xs font-bold uppercase tracking-widest text-emerald-800 dark:text-emerald-300">
                {badge}
              </span>
            )}
            {title && (
              <HeadingTag
                id={titleId}
                className="text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl md:text-3xl"
              >
                {title}
              </HeadingTag>
            )}
            {subtitle && (
              <p className="mt-1 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                {subtitle}
              </p>
            )}
          </div>

          {/* Botões de Navegação com alvo de toque de 44px para idosos */}
          <div className="flex items-center gap-2.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => scrollByAmount("left")}
              disabled={!canScrollLeft}
              suppressHydrationWarning
              aria-label="Ver artigos anteriores"
              className="inline-flex min-h-[44px] min-w-[44px] size-11 items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs transition-all duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByAmount("right")}
              disabled={!canScrollRight}
              suppressHydrationWarning
              aria-label="Ver próximos artigos"
              className="inline-flex min-h-[44px] min-w-[44px] size-11 items-center justify-center rounded-full border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-xs transition-all duration-150 hover:bg-zinc-100 dark:hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-white dark:disabled:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* Container de Rolagem Horizontal Fluida com Scroll-Snap */}
      <div
        ref={scrollContainerRef}
        className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]"
      >
        {articles.map((article) => {
          const coverUrl = article.media?.coverHorizontal;
          const altText =
            article.media?.coverAlt ||
            (article.title ? `Capa de: ${article.title}` : "Capa do artigo");
          const dateStr = formatEditorialDate(
            article.updatedAt || article.publishedAt,
            "short"
          );
          const articleUrl = getBlogPostUrl({
            slug: article.slug,
            locale: article.locale ?? "pt-BR",
            type: article.type,
          });

          return (
            <motion.div
              key={article.slug}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className={`shrink-0 snap-start ${itemWidthClass}`}
            >
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs transition-all duration-200 hover:border-zinc-400 dark:hover:border-zinc-700 hover:shadow-sm">
                <div>
                  {/* Capa Obrigatória em Proporção 16:9 / 40:21 */}
                  <Link
                    href={articleUrl}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="block overflow-hidden bg-zinc-100 dark:bg-zinc-800"
                  >
                    {coverUrl ? (
                      <Image
                        src={coverUrl}
                        alt={altText}
                        width={640}
                        height={336}
                        placeholder="blur"
                        blurDataURL={getBlurPlaceholder(article.media?.blurDataURL)}
                        className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        sizes="(min-width: 1024px) 350px, (min-width: 640px) 320px, 280px"
                      />
                    ) : (
                      /* Fallback editorial elegante caso a mídia esteja ausente */
                      <div className="flex aspect-[40/21] w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800 p-4 text-center">
                        <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                          {article.category || "Applin Editorial"}
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="p-5">
                    {/* Badge & Metadados */}
                    <div className="mb-2.5 flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                        {article.category || "Guia"}
                      </span>
                      {article.readingTime && (
                        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                          • {article.readingTime}
                        </span>
                      )}
                    </div>

                    {/* Título do Artigo */}
                    <h3 className="line-clamp-2 text-base sm:text-lg font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-100 transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400">
                      <Link href={articleUrl} className="focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white hover:underline">
                        {article.title}
                      </Link>
                    </h3>

                    {/* Resumo */}
                    <p className="mt-2.5 line-clamp-2 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {article.excerpt || article.description}
                    </p>
                  </div>
                </div>

                {/* Rodapé do Card com Autor e Data */}
                <div className="border-t border-zinc-100 dark:border-zinc-800 p-5 pt-3.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                  <div className="flex items-center justify-between">
                    <span>
                      Por{" "}
                      <Link
                        href={getBlogAuthorUrl(article.authorName || "Redação Applin")}
                        className="font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:text-emerald-800 dark:hover:text-emerald-400 hover:underline"
                      >
                        {article.authorName || "Redação Applin"}
                      </Link>
                    </span>
                    {dateStr && <time dateTime={article.updatedAt || article.publishedAt}>{dateStr}</time>}
                  </div>
                </div>
              </article>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
