import type { Metadata } from "next";
import BlogCategoryFilterTabs, { type BlogSortOrder } from "@/components/blog/BlogCategoryFilterTabs";
import BlogHeroSearch from "@/components/blog/BlogHeroSearch";
import BlogArticleFeed from "@/components/blog/BlogArticleFeed";
import {
  normalizeCategoryQuery,
  BLOG_CATEGORY_FILTERS,
} from "@/lib/editorial/categories";
import StructuredData, { buildEditorialHomeStructuredData } from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { buildBlogHubMetadata } from "./BlogRouteViews";
import { POSTS_PER_PAGE_RECENTES } from "@/lib/editorial/pagination";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogHubMetadata("pt-BR");

export const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

function parseArticleDate(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

function parseReadingMinutes(article: BlogRegistryPost): number {
  const match = (article.readingTime || "").match(/(\d+)/);
  return match ? parseInt(match[1], 10) : 5;
}

export function matchArticleCategory(article: BlogRegistryPost, categoryId: string): boolean {
  if (!categoryId || categoryId === "todos") return true;

  const slug = (article.slug || "").toLowerCase();
  const cluster = (article.cluster || "").toLowerCase();

  switch (categoryId) {
    case "oficios-praticos":
    case "profissoes":
      return (
        ["profissoes-oficios", "servicos-atendimento", "operacional-tecnico"].includes(cluster) ||
        /porteiro|motorista|eletricista|servicos-gerais|cuidador|operador-de-caixa|mecanico|auxiliar-administrativo|auxiliar-de-producao|recepcionista|vendedor|cnh/.test(slug)
      );

    case "maturidade-45":
    case "carreira":
    case "mercado-de-trabalho":
      return (
        ["profissionais-50-plus", "retorno-mercado"].includes(cluster) ||
        /50-anos|muita-experiencia|40-anos|voltar-ao-mercado|lacuna|transicao-de-carreira/.test(slug)
      );

    case "trabalho-informal":
      return (
        ["experiencia-informal-autonomo"].includes(cluster) ||
        /trabalho-informal|trabalho-autonomo|bico/.test(slug)
      );

    case "whatsapp-abordagem":
    case "curriculo":
    case "emprego":
      return (
        ["ats-fundamentos", "formatacao-legibilidade", "palavras-chave", "plataformas-recrutamento", "processos-seletivos"].includes(cluster) ||
        /whatsapp|gupy|curriculo-ats|curriculo-pdf|curriculo-simples|entrevista|metodo-star|habilidades/.test(slug)
      );

    default:
      return true;
  }
}

interface BlogHubPageProps {
  searchParams?: Promise<{ categoria?: string; pagina?: string; ordem?: string }>;
}

export default async function BlogHubPage(props: BlogHubPageProps) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const rawCategory = searchParams?.categoria;
  const rawSort = searchParams?.ordem;
  const activeSort: BlogSortOrder =
    rawSort === "rapida" || rawSort === "az" ? rawSort : "recentes";

  const activeCategoryId = normalizeCategoryQuery(rawCategory);
  const currentPage = Math.max(1, Number(searchParams?.pagina) || 1);

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[BlogHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const published = livePosts
    .filter((post) => post.status === "published" && post.locale === "pt-BR" && post.type !== "news")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));

  // Compute counts for each category
  const articleCounts: Record<string, number> = {
    todos: published.length,
    "oficios-praticos": published.filter((art) => matchArticleCategory(art, "oficios-praticos")).length,
    "maturidade-45": published.filter((art) => matchArticleCategory(art, "maturidade-45")).length,
    "trabalho-informal": published.filter((art) => matchArticleCategory(art, "trabalho-informal")).length,
    "whatsapp-abordagem": published.filter((art) => matchArticleCategory(art, "whatsapp-abordagem")).length,
  };

  const filteredArticles = activeCategoryId === "todos"
    ? published
    : published.filter((art) => matchArticleCategory(art, activeCategoryId));

  // Aplicação da ordenação escolhida
  const sortedArticles = [...filteredArticles];
  if (activeSort === "rapida") {
    sortedArticles.sort((a, b) => parseReadingMinutes(a) - parseReadingMinutes(b));
  } else if (activeSort === "az") {
    sortedArticles.sort((a, b) => (a.title || "").localeCompare(b.title || "", "pt-BR"));
  }

  // Quantidade inicial de artigos visíveis para Server-Side Rendering
  const initialVisibleCount = Math.max(POSTS_PER_PAGE_RECENTES, currentPage * POSTS_PER_PAGE_RECENTES);

  const activeFilter =
    BLOG_CATEGORY_FILTERS.find((f) => f.id === activeCategoryId) ||
    BLOG_CATEGORY_FILTERS[0];

  return (
    <>
      <StructuredData data={buildEditorialHomeStructuredData(published.slice(0, 10))} />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10">
        {/* HERO EDITORIAL IMERSIVO COM BUSCA INTEGRADA */}
        <BlogHeroSearch totalArticles={published.length} />

        {/* ABAS DE FILTRO POR CATEGORIA & SELETOR DE ORDENAÇÃO */}
        <BlogCategoryFilterTabs
          initialCategory={activeCategoryId}
          articleCounts={articleCounts}
          initialSort={activeSort}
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
        <section id="blog-articles-grid" aria-label="Lista de artigos do blog" className="mt-6">
          <BlogArticleFeed
            key={`${activeCategoryId}-${activeSort}`}
            articles={sortedArticles}
            initialVisible={initialVisibleCount}
            pageSize={POSTS_PER_PAGE_RECENTES}
            currentCategory={activeCategoryId}
            currentSort={activeSort}
          />
        </section>
      </main>
    </>
  );
}
