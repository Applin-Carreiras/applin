import Image from "next/image";
import Link from "next/link";
import { Clock, ArrowRight } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { EDITORIAL_SECTIONS, getPostKicker } from "@/lib/editorial/taxonomy";

interface HomeEditorialHeroProps {
  leadArticle: BlogRegistryPost;
  topReadArticles?: readonly BlogRegistryPost[];
  bulletArticles?: readonly BlogRegistryPost[];
  newsArticles?: readonly BlogRegistryPost[];
}

function formatFreshnessLabel(rawDate?: string): string {
  if (!rawDate) return "Recente";
  const parsed = Date.parse(rawDate);
  if (!Number.isFinite(parsed)) return "Recente";

  const now = new Date();
  const target = new Date(parsed);
  const diffDays = Math.floor(
    (Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) -
      Date.UTC(target.getUTCFullYear(), target.getUTCMonth(), target.getUTCDate())) /
      86400000
  );

  if (diffDays === 0) return "Hoje";
  if (diffDays === 1) return "Ontem";
  return formatEditorialDate(rawDate, "short") || "Recente";
}

export default function HomeEditorialHero({
  leadArticle,
  topReadArticles = [],
  bulletArticles = [],
  newsArticles = [],
}: HomeEditorialHeroProps) {
  if (!leadArticle) return null;

  const leadUrl = getBlogPostUrl(leadArticle);
  const leadDate = formatEditorialDate(
    leadArticle.updatedAt || leadArticle.publishedAt,
    "short"
  );
  const leadAlt =
    leadArticle.media?.coverAlt ||
    (leadArticle.title ? `Capa: ${leadArticle.title}` : "Capa da manchete principal");

  const sideArticles = topReadArticles.slice(0, 4);
  const bullets = (bulletArticles.length > 0 ? bulletArticles : topReadArticles.slice(4, 7)).slice(0, 3);
  const tempoRealItems = (newsArticles.length > 0 ? newsArticles : topReadArticles).slice(0, 4);

  return (
    <section aria-label="Destaques editoriais de capa" className="mb-8 sm:mb-12">
      <div className="mb-3 sm:mb-5 border-b border-zinc-200 dark:border-zinc-800 pb-2 flex flex-wrap items-baseline justify-between gap-2">
        <h1 className="font-heading text-base sm:text-xl font-bold tracking-tight text-[#0A2540] dark:text-white">
          Currículo e emprego: guias práticos para conseguir trabalho
        </h1>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#BA2221]">
          Applin Carreiras
        </span>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch">
        {/* COLUNA 1 (6 cols): MANCHETE PRINCIPAL COM TÍTULO SOBREPOSTO + 3 CHAMADAS EM LISTA */}
        <article className="lg:col-span-6 flex flex-col justify-between">
          <Link
            href={leadUrl}
            style={{ aspectRatio: "16 / 9" }}
            className="group relative block w-full overflow-hidden rounded-xl bg-[#0A2540] aspect-video shadow-sm"
          >
            {leadArticle.media?.coverHorizontal && (
              <Image
                src={leadArticle.media.coverHorizontal}
                alt={leadAlt}
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1280px) 50vw, (min-width: 1024px) 50vw, 100vw"
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(leadArticle.media.blurDataURL)}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-103"
              />
            )}
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-transparent"
              aria-hidden="true"
            />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <span className="inline-block rounded bg-[#BA2221] px-2 py-0.5 text-[11px] font-bold uppercase tracking-wider text-white mb-2">
                {getPostKicker(leadArticle) || "Destaque"}
              </span>
              <h2 className="font-heading text-xl sm:text-2xl md:text-[28px] font-extrabold tracking-tight text-white leading-tight line-clamp-3">
                {leadArticle.title}
              </h2>
              {leadDate && (
                <p className="mt-2 text-xs text-white/80 font-medium">
                  {leadDate}
                  {leadArticle.readingTime ? ` · ${leadArticle.readingTime}` : ""}
                </p>
              )}
            </div>
          </Link>

          {/* 3 Chamadas Relacionadas com Barra Vertical (Estilo InfoMoney) */}
          {bullets.length > 0 && (
            <ul className="mt-4 space-y-2.5">
              {bullets.map((art) => (
                <li
                  key={art.slug}
                  className="border-l-2 border-zinc-300 dark:border-zinc-700 hover:border-[#BA2221] pl-3 transition-colors"
                >
                  <Link
                    href={getBlogPostUrl(art)}
                    className="block py-0.5 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors leading-snug line-clamp-2"
                  >
                    {art.title}
                  </Link>
                </li>
              ))}
            </ul>
          )}

          {/* Atalho temático rápido de 1 toque no mobile (público 45+) */}
          <nav
            aria-label="Acesso rápido por tema"
            className="mt-4 flex items-center gap-2 overflow-x-auto pb-1 lg:hidden [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
          >
            {EDITORIAL_SECTIONS.map((section) => (
              <Link
                key={section.slug}
                href={`/${section.slug}`}
                className="inline-flex min-h-[40px] shrink-0 items-center rounded-full border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-[#0A2540] dark:text-zinc-100 transition hover:border-[#0A2540] hover:bg-slate-50 dark:hover:bg-zinc-800"
              >
                {section.label}
              </Link>
            ))}
            <Link
              href="/ferramentas"
              className="inline-flex min-h-[40px] shrink-0 items-center rounded-full bg-[#BA2221] px-3.5 py-1.5 text-xs font-semibold text-white transition hover:bg-[#9d1a19]"
            >
              Ferramentas Grátis
            </Link>
          </nav>
        </article>

        {/* COLUNA 2 (3 cols): TEMPO REAL / ÚLTIMAS NOTÍCIAS */}
        <aside
          aria-label="Tempo real e últimas notícias"
          className="lg:col-span-3 flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4"
        >
          <div>
            <div className="flex items-center justify-between pb-3 mb-2 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-[#0A2540] dark:text-white">
                <span className="h-2 w-2 rounded-full bg-[#BA2221]" aria-hidden="true" />
                <span>Tempo real</span>
              </h2>
              <Link
                href="/noticias"
                className="text-[11px] font-bold text-[#0A2540] dark:text-zinc-300 hover:text-[#BA2221] transition-colors"
              >
                Ver tudo →
              </Link>
            </div>

            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {tempoRealItems.map((item) => {
                const itemUrl = getBlogPostUrl(item);
                const itemDate = formatFreshnessLabel(item.publishedAt || item.updatedAt);
                return (
                  <article key={item.slug} className="py-3 first:pt-1.5 last:pb-1">
                    <Link
                      href={itemUrl}
                      className="block text-sm font-semibold text-zinc-900 dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors leading-snug line-clamp-3"
                    >
                      {item.title}
                    </Link>
                    <div className="mt-1.5 flex items-center gap-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                      <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className={itemDate === "Hoje" ? "font-bold text-[#BA2221]" : ""}>
                        {itemDate}
                      </span>
                      {getPostKicker(item) && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="truncate">{getPostKicker(item)}</span>
                        </>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <Link
            href="/noticias"
            className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-lg border border-zinc-200 dark:border-zinc-700 py-2 text-xs font-bold text-[#0A2540] dark:text-zinc-200 hover:border-[#0A2540] hover:bg-slate-50 dark:hover:bg-zinc-800 transition-colors min-h-[40px]"
          >
            <span>Últimas notícias do trabalho</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </aside>

        {/* COLUNA 3 (3 cols): MAIS LIDOS DA SEMANA COM MINIATURAS À ESQUERDA */}
        <aside
          aria-label="Artigos em alta e mais lidos"
          className="lg:col-span-3 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-xs font-black uppercase tracking-wider text-[#0A2540] dark:text-zinc-100">
                Mais Lidos da Semana
              </h2>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#BA2221]">
                Em alta
              </span>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {sideArticles.map((art) => {
                const coverImage = art.media?.coverSquare || art.media?.coverHorizontal;
                const altText =
                  art.media?.coverAlt ||
                  (art.title ? `Capa do guia: ${art.title}` : "Capa do guia");
                const artUrl = getBlogPostUrl(art);

                return (
                  <article key={art.slug} className="py-3 first:pt-1.5 last:pb-1">
                    <Link href={artUrl} className="group flex items-start gap-3">
                      {coverImage && (
                        <div className="relative shrink-0 overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 w-20 h-20 bg-zinc-100 dark:bg-zinc-800">
                          <Image
                            src={coverImage}
                            alt={altText}
                            width={80}
                            height={80}
                            sizes="80px"
                            loading="lazy"
                            placeholder="blur"
                            blurDataURL={getBlurPlaceholder(art.media?.blurDataURL)}
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <span className="block text-[11px] font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400 mb-1 truncate">
                          {getPostKicker(art) || "Carreira"}
                        </span>
                        <h3 className="font-sans text-sm font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-3">
                          {art.title}
                        </h3>
                      </div>
                    </Link>
                  </article>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
