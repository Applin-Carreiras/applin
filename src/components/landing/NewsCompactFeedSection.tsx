import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";

interface NewsCompactFeedProps {
  articles?: readonly BlogRegistryPost[];
}

export default function NewsCompactFeedSection({ articles }: NewsCompactFeedProps) {
  const pool = (articles ?? (blogPostsFromRegistry as readonly BlogRegistryPost[])).filter(
    (post) => post.status === "published" && post.locale === "pt-BR"
  );

  // Pick news articles first, then recent analyses
  const newsPosts = pool.filter((p) => p.type === "news");
  const otherRecent = pool
    .filter((p) => p.type !== "news")
    .slice(0, 6);

  // Combine to have up to 4 to 6 items
  const combined = [...newsPosts, ...otherRecent].slice(0, 4);

  return (
    <section
      id="noticias-e-analises"
      aria-labelledby="noticias-analises-title"
      className="border-t border-zinc-200 bg-zinc-50/50 py-14 sm:py-20"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>Jornalismo & Análises</span>
            </div>
            <h2
              id="noticias-analises-title"
              className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl md:text-4xl"
            >
              Últimas notícias e análises de mercado
            </h2>
            <p className="mt-2 text-sm text-zinc-800 sm:text-base max-w-2xl leading-relaxed">
              Apurações sobre IA em processos seletivos, tendências salariais e transformações no recrutamento.
            </p>
          </div>

          <Link
            href="/blog/recentes"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-emerald-800 transition-colors hover:text-emerald-950 hover:underline"
          >
            Ver arquivo completo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {combined.map((article) => {
            const isNews = article.type === "news";
            const dateStr = formatEditorialDate(article.publishedAt || article.updatedAt, "short");
            const altText =
              article.media?.coverAlt ||
              (article.title ? `Capa de: ${article.title}` : "Capa do artigo");

            return (
              <article
                key={article.articleId}
                className="group flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs transition-all hover:border-emerald-600/50 hover:shadow-xs"
              >
                <div>
                  {/* Capa Obrigatória em Proporção 16:9 / 40:21 */}
                  {article.media?.coverHorizontal && (
                    <Link
                      href={getBlogPostUrl(article)}
                      tabIndex={-1}
                      aria-hidden="true"
                      className="block overflow-hidden bg-zinc-100"
                    >
                      <Image
                        src={article.media.coverHorizontal}
                        alt={altText}
                        width={640}
                        height={336}
                        placeholder="blur"
                        blurDataURL={getBlurPlaceholder(article.media.blurDataURL)}
                        className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                        sizes="(min-width: 768px) 50vw, 100vw"
                      />
                    </Link>
                  )}

                  <div className="p-6">
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                          isNews
                            ? "bg-amber-100 border border-amber-300 text-amber-950 font-bold"
                            : "bg-emerald-100 border border-emerald-300 text-emerald-950 font-bold"
                        }`}
                      >
                        {isNews ? "Notícia" : article.category || "Análise"}
                      </span>
                      {article.readingTime && (
                        <span className="text-xs font-medium text-zinc-700">
                          {article.readingTime} de leitura
                        </span>
                      )}
                      {dateStr && (
                        <span className="text-xs font-medium text-zinc-700">
                          • {dateStr}
                        </span>
                      )}
                    </div>

                    <h3 className="text-lg font-bold leading-snug tracking-tight text-zinc-950 group-hover:text-emerald-800 transition-colors sm:text-xl">
                      <Link
                        href={getBlogPostUrl(article)}
                        className="focus-visible:outline-none focus-visible:underline"
                      >
                        {article.title}
                      </Link>
                    </h3>

                    <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-zinc-800">
                      {article.excerpt}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-zinc-200 p-6 pt-4 text-xs text-zinc-700">
                  <span>
                    Por{" "}
                    <Link
                      href={getBlogAuthorUrl(article.authorName)}
                      className="font-medium text-zinc-950 hover:text-emerald-800 hover:underline"
                    >
                      {article.authorName}
                    </Link>
                  </span>
                  <Link
                    href={getBlogPostUrl(article)}
                    className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-emerald-800 hover:text-emerald-950 hover:underline"
                    aria-label={`Ler matéria: ${article.title}`}
                  >
                    Ler matéria
                    <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
