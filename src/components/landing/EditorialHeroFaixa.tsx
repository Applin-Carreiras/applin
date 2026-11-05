import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface EditorialHeroFaixaProps {
  featured: BlogRegistryPost | null;
  secondary: BlogRegistryPost[];
}

export default function EditorialHeroFaixa({
  featured,
  secondary,
}: EditorialHeroFaixaProps) {
  if (!featured) return null;

  const featuredDate = formatEditorialDate(
    featured.updatedAt || featured.publishedAt,
    "long"
  );

  return (
    <section
      id="destaques"
      aria-labelledby="home-main-title"
      className="py-8 sm:py-12"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        {/* Portal Single H1 Headline */}
        <div className="mb-8 border-b border-zinc-200 pb-6 sm:mb-10">
          <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span>Portal Editorial de Carreira e Ofícios</span>
          </div>
          <h1
            id="home-main-title"
            className="text-3xl font-extrabold tracking-tight text-zinc-950 sm:text-4xl lg:text-5xl"
          >
            Modelos práticos de currículo e mensagens prontas para quem faz o Brasil funcionar
          </h1>
          <p className="mt-3 max-w-3xl text-base text-zinc-800 sm:text-lg leading-relaxed">
            Orientações diretas, modelos simples de currículo e mensagens prontas para WhatsApp para trabalhadores maduros, autônomos e ofícios essenciais.
          </p>
        </div>

        {/* 1 Destaque Principal + 2 Secundárias com Capas Obrigatórias */}
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.8fr)_minmax(320px,1.2fr)]">
          {/* Matéria Principal */}
          <article className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs transition-all hover:border-emerald-600/50 hover:shadow-xs">
            {featured.media?.coverHorizontal && (
              <Link href={getBlogPostUrl(featured)} tabIndex={-1} aria-hidden="true">
                <Image
                  priority
                  loading="eager"
                  placeholder="blur"
                  blurDataURL={getBlurPlaceholder(featured.media.blurDataURL)}
                  src={featured.media.coverHorizontal}
                  alt={featured.media.coverAlt || featured.title}
                  width={1200}
                  height={630}
                  className="aspect-[40/21] w-full object-cover transition-transform duration-300 hover:scale-[1.01]"
                  sizes="(min-width: 1024px) 60vw, 100vw"
                />
              </Link>
            )}

            <div className="p-6 sm:p-8">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-950">
                  {featured.category}
                </span>
                <span className="rounded-full bg-zinc-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                  Destaque Principal
                </span>
                {featured.readingTime && (
                  <span className="text-xs font-medium text-zinc-700">
                    • {featured.readingTime} de leitura
                  </span>
                )}
              </div>

              <h2 className="text-2xl font-bold leading-tight tracking-tight text-zinc-950 sm:text-3xl hover:text-emerald-800 transition-colors">
                <Link href={getBlogPostUrl(featured)}>{featured.title}</Link>
              </h2>

              <p className="mt-4 text-base leading-relaxed text-zinc-800">
                {featured.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between border-t border-zinc-200 pt-4 text-xs text-zinc-700">
                <span>
                  Por{" "}
                  <Link
                    href={getBlogAuthorUrl(featured.authorName)}
                    className="font-semibold text-zinc-950 hover:text-emerald-800 hover:underline"
                  >
                    {featured.authorName}
                  </Link>
                  {featuredDate && ` · ${featuredDate}`}
                </span>

                <Link
                  href={getBlogPostUrl(featured)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-emerald-800 hover:text-emerald-950 hover:underline"
                >
                  Ler guia completo
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          {/* 2 Matérias Secundárias com Capa Obrigatória */}
          <div className="flex flex-col gap-6">
            <h2 className="text-xs font-bold uppercase tracking-widest text-zinc-700">
              Leituras Recomendadas
            </h2>
            {secondary.map((article) => {
              const secDate = formatEditorialDate(
                article.updatedAt || article.publishedAt,
                "short"
              );
              return (
                <article
                  key={article.articleId}
                  className="group flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs transition-all hover:border-emerald-600/50 hover:shadow-xs"
                >
                  <div>
                    {article.media?.coverHorizontal && (
                      <Link
                        href={getBlogPostUrl(article)}
                        tabIndex={-1}
                        aria-hidden="true"
                        className="block overflow-hidden"
                      >
                        <Image
                          src={article.media.coverHorizontal}
                          alt={article.media.coverAlt || article.title}
                          width={640}
                          height={336}
                          placeholder="blur"
                          blurDataURL={getBlurPlaceholder(article.media.blurDataURL)}
                          className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                          sizes="(min-width: 1024px) 30vw, 100vw"
                        />
                      </Link>
                    )}

                    <div className="p-5 sm:p-6">
                      <div className="mb-2 flex items-center gap-2">
                        <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-950">
                          {article.category}
                        </span>
                        {article.readingTime && (
                          <span className="text-xs font-medium text-zinc-700">
                            • {article.readingTime}
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold leading-snug tracking-tight text-zinc-950 group-hover:text-emerald-800 transition-colors">
                        <Link href={getBlogPostUrl(article)}>{article.title}</Link>
                      </h3>

                      <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-zinc-800">
                        {article.excerpt}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-zinc-200 p-5 pt-4 text-xs text-zinc-700 sm:px-6">
                    <span>
                      Por{" "}
                      <Link
                        href={getBlogAuthorUrl(article.authorName)}
                        className="font-medium text-zinc-950 hover:text-emerald-800 hover:underline"
                      >
                        {article.authorName}
                      </Link>
                      {secDate && ` · ${secDate}`}
                    </span>

                    <Link
                      href={getBlogPostUrl(article)}
                      className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950 hover:underline"
                      aria-label={`Ler artigo: ${article.title}`}
                    >
                      Ler artigo
                      <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
