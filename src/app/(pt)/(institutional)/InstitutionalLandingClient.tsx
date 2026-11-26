import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BlogSortOrder } from "@/components/blog/BlogCategoryFilterTabs";
import BlogArticleFeed from "@/components/blog/BlogArticleFeed";
import HomeEditorialHero from "@/components/editorial/HomeEditorialHero";
import HomeToolsStrip from "@/components/editorial/tools/HomeToolsStrip";
import { resolveMostReadArticles } from "@/components/editorial/MostReadArticlesSection";
import MostRecentArticlesSection from "@/components/editorial/MostRecentArticlesSection";
import WhatsAppQuickCopy from "@/components/editorial/WhatsAppQuickCopy";
import EditorialClusterSection from "@/components/editorial/EditorialClusterSection";
import type { BlogPost } from "@/lib/seo/blog";
import {
  normalizeCategoryQuery,
  matchArticleCategory,
  BLOG_CATEGORY_FILTERS,
} from "@/lib/editorial/categories";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { POSTS_PER_PAGE_RECENTES } from "@/lib/editorial/pagination";

function parseArticleDate(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

function parseReadingMinutes(article: BlogRegistryPost): number {
  const match = (article.readingTime || "").match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 5;
}

interface InstitutionalLandingClientProps {
  posts?: readonly BlogRegistryPost[];
  mostReadSlugs?: readonly string[];
  searchParams?: { categoria?: string; pagina?: string; ordem?: string };
}

export default function InstitutionalLandingClient({
  posts,
  mostReadSlugs,
  searchParams,
}: InstitutionalLandingClientProps = {}) {
  const allPosts = posts ?? (blogPostsFromRegistry as readonly BlogRegistryPost[]);
  const publishedPtPosts = allPosts
    .filter((p) => p.status === "published" && p.locale === "pt-BR" && p.type !== "news")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));

  const rawCategory = searchParams?.categoria;
  const rawSort = searchParams?.ordem;
  const activeSort: BlogSortOrder =
    rawSort === "rapida" || rawSort === "az" ? rawSort : "recentes";

  const activeCategoryId = normalizeCategoryQuery(rawCategory);
  const currentPage = Math.max(1, Number(searchParams?.pagina) || 1);

  // Contagem dinâmica por categoria
  const articleCounts: Record<string, number> = {
    todos: publishedPtPosts.length,
    "oficios-praticos": publishedPtPosts.filter((art) => matchArticleCategory(art, "oficios-praticos")).length,
    "maturidade-45": publishedPtPosts.filter((art) => matchArticleCategory(art, "maturidade-45")).length,
    "trabalho-informal": publishedPtPosts.filter((art) => matchArticleCategory(art, "trabalho-informal")).length,
    "whatsapp-abordagem": publishedPtPosts.filter((art) => matchArticleCategory(art, "whatsapp-abordagem")).length,
  };

  // Filtragem por Categoria
  const filteredArticles =
    activeCategoryId === "todos"
      ? publishedPtPosts
      : publishedPtPosts.filter((art) => matchArticleCategory(art, activeCategoryId));

  // Ordenação
  const sortedArticles = [...filteredArticles];
  if (activeSort === "rapida") {
    sortedArticles.sort((a, b) => parseReadingMinutes(a) - parseReadingMinutes(b));
  } else if (activeSort === "az") {
    sortedArticles.sort((a, b) => (a.title || "").localeCompare(b.title || "", "pt-BR"));
  }

  // Quantidade inicial visível para Server-Side Rendering
  const initialVisibleCount = Math.max(POSTS_PER_PAGE_RECENTES, currentPage * POSTS_PER_PAGE_RECENTES);

  const activeFilter =
    BLOG_CATEGORY_FILTERS.find((f) => f.id === activeCategoryId) ||
    BLOG_CATEGORY_FILTERS[0];

  // Matéria de Capa Principal (a publicação mais recente com capa)
  const leadArticle =
    publishedPtPosts.find((p) => p.media?.coverHorizontal) || publishedPtPosts[0];

  // Matérias em Alta / Mais Lidos da Semana (excluindo a capa)
  const topReadArticles = resolveMostReadArticles(
    leadArticle?.slug,
    "pt-BR",
    publishedPtPosts as unknown as BlogPost[],
    mostReadSlugs
  ) as unknown as BlogRegistryPost[];

  // 2 Artigos de apoio para os bullets do rodapé da manchete
  const bulletArticles = publishedPtPosts
    .filter((p) => p.slug !== leadArticle?.slug && !topReadArticles.some((t) => t.slug === p.slug))
    .slice(0, 2);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      {/* HERO EDITORIAL EM 3 COLUNAS (MANCHETE COM BULLETS + FEED CENTRAL + APPLIN LÊ) */}
      <HomeEditorialHero
        leadArticle={leadArticle}
        topReadArticles={topReadArticles}
        bulletArticles={bulletArticles}
      />

      {/* FAIXA DE FERRAMENTAS GRATUITAS DO APPLIN */}
      <HomeToolsStrip />

      {/* RENDERIZAÇÃO: PÁGINA CORRIDA POR CLUSTERS OU TEMA ESPECÍFICO */}
      {activeCategoryId === "todos" ? (
        <>
          <section id="feed-artigos" className="scroll-mt-24 space-y-2">
            <div id="clusters-editoriais" className="space-y-2">
              {BLOG_CATEGORY_FILTERS.filter((c) => c.id !== "todos").map((cluster, idx) => {
                const clusterArticles = publishedPtPosts.filter((art) =>
                  matchArticleCategory(art, cluster.id)
                );
                return (
                  <EditorialClusterSection
                    key={cluster.id}
                    category={cluster}
                    articles={clusterArticles}
                    totalCount={articleCounts[cluster.id]}
                    isFirst={idx === 0}
                  />
                );
              })}
            </div>
          </section>

          {/* ÚLTIMOS GUIAS PUBLICADOS (EXPANDINDO A DISTRIBUIÇÃO NA HOME) */}
          <div className="my-10 sm:my-14 border-t border-zinc-200/80 pt-10 dark:border-zinc-800">
            <MostRecentArticlesSection
              limit={6}
              heading="Últimos Guias Publicados"
              description="Acompanhe as publicações e análises mais recentes produzidas pela nossa redação."
              articles={publishedPtPosts as unknown as BlogPost[]}
              currentSlug={leadArticle?.slug}
            />
          </div>

          {/* MENSAGEM PRÁTICA PARA WHATSAPP (SIMPLES, DIRETA E SEM ANINHAMENTO) */}
          <WhatsAppQuickCopy />
        </>
      ) : (
        <section
          id="feed-artigos"
          aria-label={`Guias de ${activeFilter.label}`}
          className="scroll-mt-20 my-10 sm:my-14 border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10"
        >
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
            <div>
              <Link
                href="/#feed-artigos"
                className="group inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors mb-2"
              >
                <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1" aria-hidden="true" />
                <span>Voltar para todos os temas</span>
              </Link>
              <h2 className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50">
                {activeFilter.label}
              </h2>
              {activeFilter.description && (
                <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                  {activeFilter.description}
                </p>
              )}
            </div>
            <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 text-xs font-semibold text-zinc-700 dark:text-zinc-300 self-start sm:self-center">
              {filteredArticles.length} {filteredArticles.length === 1 ? "guia disponível" : "guias disponíveis"}
            </span>
          </div>

          <div
            id="blog-articles-grid"
            aria-label={`Lista de artigos de ${activeFilter.label}`}
            className="mt-6"
          >
            <BlogArticleFeed
              key={`${activeCategoryId}-${activeSort}`}
              articles={sortedArticles}
              initialVisible={initialVisibleCount}
              pageSize={POSTS_PER_PAGE_RECENTES}
              currentCategory={activeCategoryId}
              currentSort={activeSort}
            />
          </div>
        </section>
      )}
    </div>
  );
}
