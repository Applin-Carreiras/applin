import BlogCategoryFilterTabs, { type BlogSortOrder } from "@/components/blog/BlogCategoryFilterTabs";
import BlogHeroSearch from "@/components/blog/BlogHeroSearch";
import BlogArticleFeed from "@/components/blog/BlogArticleFeed";
import MostReadArticlesSection from "@/components/editorial/MostReadArticlesSection";
import MostRecentArticlesSection from "@/components/editorial/MostRecentArticlesSection";
import HowWeReportSection from "@/components/landing/HowWeReportSection";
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

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
      {/* HERO EDITORIAL IMERSIVO COM BUSCA INTEGRADA */}
      <BlogHeroSearch />

      {/* SEÇÕES EM 2 COLUNAS: MAIS LIDOS & RECÉM-PUBLICADOS (VISÍVEL NO FEED GERAL) */}
      {activeCategoryId === "todos" && currentPage === 1 && (
        <section
          aria-label="Destaques e Atualizações"
          className="my-10 sm:my-14 border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10"
        >
          <div className="grid gap-10 lg:grid-cols-2 lg:gap-12">
            <MostReadArticlesSection
              articles={publishedPtPosts as unknown as BlogPost[]}
              mostReadSlugs={mostReadSlugs}
              className="border-t-0 pt-0 sm:pt-0"
            />
            <MostRecentArticlesSection
              articles={publishedPtPosts as unknown as BlogPost[]}
              className="border-t-0 pt-0 sm:pt-0"
              showAllLink={false}
            />
          </div>
        </section>
      )}

      {/* ABAS DE FILTRO POR CATEGORIA & SELETOR DE ORDENAÇÃO */}
      <section id="feed-artigos" aria-label="Guias e Modelos" className="scroll-mt-20">
        <BlogCategoryFilterTabs
          initialCategory={activeCategoryId}
          articleCounts={articleCounts}
          initialSort={activeSort}
          basePath="/"
        />

        {/* CABEÇALHO DO GRID COM STATUS DA BUSCA / FILTRO */}
        <div
          id="blog-feed-title"
          className="mb-6 border-b border-zinc-200 dark:border-zinc-800 pb-3"
        >
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {activeCategoryId === "todos" ? "Todos os Guias e Modelos" : activeFilter.label}
          </h2>
        </div>

        {/* FEED DE ARTIGOS COM EXPANSÃO PROGRESSIVA */}
        <div id="blog-articles-grid" aria-label="Lista de artigos do blog" className="mt-6">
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

      {/* RIGOR METODOLÓGICO, FONTES OFICIAIS E E-E-A-T */}
      <div className="mt-14 sm:mt-20">
        <HowWeReportSection />
      </div>
    </div>
  );
}
