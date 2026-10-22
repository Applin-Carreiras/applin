import Link from "next/link";
import { ArrowRight, Newspaper } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";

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
      className="border-t border-border/70 bg-muted/20 py-14 sm:py-20"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-primary">
              <Newspaper className="h-4 w-4" aria-hidden="true" />
              <span>Jornalismo & Análises</span>
            </div>
            <h2
              id="noticias-analises-title"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl"
            >
              Últimas notícias e análises de mercado
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base">
              Apurações sobre IA em processos seletivos, tendências salariais e transformações no recrutamento.
            </p>
          </div>

          <Link
            href="/blog/recentes"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-primary transition-colors hover:text-primary/80 hover:underline"
          >
            Ver arquivo completo
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {combined.map((article) => {
            const isNews = article.type === "news";
            const dateStr = formatEditorialDate(article.publishedAt || article.updatedAt, "short");
            return (
              <article
                key={article.articleId}
                className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
              >
                <div>
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                        isNews
                          ? "bg-amber-500/15 text-amber-700 dark:text-amber-400"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {isNews ? "Notícia" : article.category || "Análise"}
                    </span>
                    {article.readingTime && (
                      <span className="text-xs text-muted-foreground">
                        {article.readingTime} de leitura
                      </span>
                    )}
                    {dateStr && (
                      <span className="text-xs text-muted-foreground">
                        • {dateStr}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors">
                    <Link
                      href={getBlogPostUrl(article)}
                      className="focus-visible:outline-none focus-visible:underline"
                    >
                      {article.title}
                    </Link>
                  </h3>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                    {article.excerpt}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-border/60 pt-4 text-xs text-muted-foreground">
                  <span>
                    Por{" "}
                    <Link
                      href={getBlogAuthorUrl(article.authorName)}
                      className="font-medium text-foreground hover:text-primary hover:underline"
                    >
                      {article.authorName}
                    </Link>
                  </span>
                  <Link
                    href={getBlogPostUrl(article)}
                    className="inline-flex min-h-[44px] items-center gap-1 font-semibold text-primary hover:underline"
                    aria-label={`Ler matéria completa: ${article.title}`}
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
