import Image from "next/image";
import Link from "next/link";
import type { BlogLocale, BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl, getPublishedBlogPosts } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { getPostKicker } from "@/lib/editorial/taxonomy";

// Slugs mais acessados segundo dados consolidados do Google Search Console
export const TOP_EVERGREEN_SLUGS = [
  "curriculo-para-profissionais-acima-de-50-anos",
  "como-enviar-curriculo-pelo-whatsapp",
  "como-colocar-trabalho-autonomo-no-curriculo",
  "curriculo-para-servicos-gerais",
  "como-passar-na-gupy-dicas-curriculo",
  "como-colocar-cnh-no-curriculo",
  "como-colocar-trabalho-informal-no-curriculo",
  "curriculo-com-ia",
  "curriculo-para-voltar-ao-mercado-de-trabalho",
  "curriculo-para-motorista",
] as const;

export interface MostReadArticlesSectionProps {
  currentSlug?: string;
  locale?: BlogLocale;
  articles?: readonly BlogPost[];
  mostReadSlugs?: readonly string[];
  heading?: string;
  className?: string;
}

export function resolveMostReadArticles(
  currentSlug?: string,
  locale: BlogLocale = "pt-BR",
  customArticles?: readonly BlogPost[],
  mostReadSlugs?: readonly string[]
): BlogPost[] {
  // Se for explicitamente passada uma lista vazia, retorna vazio
  if (customArticles !== undefined && customArticles.length === 0) {
    return [];
  }

  // Se foi passada uma lista restrita (<= 5 itens) sem especificação de slugs, honra a lista customizada (ex: testes)
  if (customArticles !== undefined && customArticles.length <= 5 && !mostReadSlugs) {
    return customArticles
      .filter((post) => post.slug !== currentSlug)
      .slice(0, 5);
  }

  const pool = customArticles !== undefined && customArticles.length > 0
    ? customArticles
    : getPublishedBlogPosts(locale);
  const bySlug = new Map(pool.map((p) => [p.slug, p]));

  const selected: BlogPost[] = [];
  const selectedSlugs = new Set<string>();

  if (currentSlug) {
    selectedSlugs.add(currentSlug);
  }

  // 1. Prioriza os slugs do ranking real do GSC/DynamoDB (se disponíveis)
  const candidateSlugs = (mostReadSlugs && mostReadSlugs.length > 0)
    ? mostReadSlugs
    : TOP_EVERGREEN_SLUGS;

  for (const slug of candidateSlugs) {
    const post = bySlug.get(slug);
    if (post && !selectedSlugs.has(post.slug)) {
      selected.push(post);
      selectedSlugs.add(post.slug);
      if (selected.length === 5) break;
    }
  }

  // 2. Se a lista dinâmica tiver menos de 5, recorre aos TOP_EVERGREEN_SLUGS como salvaguarda
  if (selected.length < 5 && candidateSlugs !== TOP_EVERGREEN_SLUGS) {
    for (const slug of TOP_EVERGREEN_SLUGS) {
      const post = bySlug.get(slug);
      if (post && !selectedSlugs.has(post.slug)) {
        selected.push(post);
        selectedSlugs.add(post.slug);
        if (selected.length === 5) break;
      }
    }
  }

  // 3. Preenche com os mais recentes do pool caso falte algum
  if (selected.length < 5) {
    for (const post of pool) {
      if (!selectedSlugs.has(post.slug)) {
        selected.push(post);
        selectedSlugs.add(post.slug);
        if (selected.length === 5) break;
      }
    }
  }

  return selected.slice(0, 5);
}

export default function MostReadArticlesSection({
  currentSlug,
  locale = "pt-BR",
  articles: customArticles,
  mostReadSlugs,
  heading = "Mais lidos no Applin",
  className = "",
}: MostReadArticlesSectionProps) {
  const posts = resolveMostReadArticles(currentSlug, locale, customArticles, mostReadSlugs);

  if (posts.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="most-read-heading"
      className={`border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10 ${className}`}
    >
      <div className="mb-6 space-y-1.5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 dark:bg-emerald-950/70 px-2.5 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
            <span aria-hidden="true">🏆</span>
            <span>Em alta</span>
          </span>
        </div>
        <h2
          id="most-read-heading"
          className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50"
        >
          {heading}
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          Os guias e tutoriais mais acessados por profissionais e candidatos esta semana.
        </p>
      </div>

      <ol className="divide-y divide-zinc-100 dark:divide-zinc-800/40">
        {posts.map((post, idx) => {
          const coverImage = post.media?.coverHorizontal || post.media?.coverSquare;
          const altText =
            post.media?.coverAlt ||
            (post.title ? `Ilustração do guia: ${post.title}` : "Ilustração do guia");

          return (
            <li key={post.slug} className="py-4 sm:py-5 first:pt-1 last:pb-1">
              <article className="flex items-center gap-3 sm:gap-4 md:gap-5">
                {/* Número tipográfico grande (Benchmark G1) */}
                <span
                  aria-hidden="true"
                  className="select-none font-bold text-2xl sm:text-3xl text-zinc-500 dark:text-zinc-400 shrink-0 w-8 sm:w-10 text-right tabular-nums"
                >
                  {String(idx + 1).padStart(2, "0")}
                </span>

                {/* Informações e título do artigo (meio) */}
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
                    <span>{getPostKicker(post)}</span>
                    {post.readingTime && (
                      <>
                        <span aria-hidden="true" className="text-zinc-500 dark:text-zinc-400">·</span>
                        <span className="text-zinc-500 dark:text-zinc-400 normal-case tracking-normal">
                          {post.readingTime} de leitura
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="text-base sm:text-lg font-bold leading-snug text-zinc-900 dark:text-zinc-100">
                    <Link
                      href={getBlogPostUrl(post)}
                      className="hover:underline hover:text-emerald-800 dark:hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 transition-colors"
                    >
                      {post.title}
                    </Link>
                  </h3>
                </div>

                {/* Thumbnail à direita (Benchmark G1) */}
                {coverImage && (
                  <Link
                    href={getBlogPostUrl(post)}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="group/thumb relative shrink-0 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 w-24 sm:w-32 md:w-36 aspect-[16/10] bg-zinc-100 dark:bg-zinc-800 shadow-2xs"
                  >
                    <Image
                      src={coverImage}
                      alt={altText}
                      width={320}
                      height={200}
                      sizes="(min-width: 640px) 144px, 96px"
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
        })}
      </ol>
    </section>
  );
}
