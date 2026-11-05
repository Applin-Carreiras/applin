import type { Metadata } from "next";
import ArticleCard from "@/components/editorial/ArticleCard";
import BlogCategoryFilterTabs from "@/components/blog/BlogCategoryFilterTabs";
import {
  normalizeCategoryQuery,
  BLOG_CATEGORY_FILTERS,
} from "@/lib/editorial/categories";
import StructuredData, { buildEditorialHomeStructuredData } from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { buildBlogHubMetadata } from "./BlogRouteViews";
import { UNIFIED_BLOG_FAQ } from "@/lib/editorial/hubFaq";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogHubMetadata("pt-BR");

export const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

function parseArticleDate(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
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
  searchParams?: Promise<{ categoria?: string }>;
}

export default async function BlogHubPage(props: BlogHubPageProps) {
  const searchParams = props.searchParams ? await props.searchParams : undefined;
  const rawCategory = searchParams?.categoria;
  const activeCategoryId = normalizeCategoryQuery(rawCategory);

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

  const displayedArticles = activeCategoryId === "todos"
    ? published
    : published.filter((art) => matchArticleCategory(art, activeCategoryId));

  const activeFilter = BLOG_CATEGORY_FILTERS.find((f) => f.id === activeCategoryId) || BLOG_CATEGORY_FILTERS[0];

  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: UNIFIED_BLOG_FAQ.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };

  return (
    <>
      <StructuredData data={buildEditorialHomeStructuredData(published.slice(0, 10))} />
      <StructuredData data={faqStructuredData} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        {/* HERO ACOLHEDOR & DIRETO (BENCHMARK MATURI) */}
        <header className="mb-6 max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 md:text-5xl leading-tight">
            Guias práticos e mensagens prontas para quem faz o Brasil funcionar
          </h1>
          <p className="mt-3 text-lg sm:text-xl leading-relaxed text-zinc-700 dark:text-zinc-300">
            Modelos simples de currículo, mensagens para WhatsApp e orientações diretas para trabalhadores maduros, autônomos e ofícios essenciais.
          </p>
        </header>

        {/* ABAS DE FILTRO POR CATEGORIA (IHC / LEI DE FITTS: >= 48PX, ALTO CONTRASTE) */}
        <BlogCategoryFilterTabs
          initialCategory={activeCategoryId}
          articleCounts={articleCounts}
        />

        {/* CABEÇALHO DO GRID COM STATUS DA BUSCA */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
          <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-50">
            {activeCategoryId === "todos" ? "Todos os Guias e Modelos" : activeFilter.label}
          </h2>
          <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
            {displayedArticles.length} {displayedArticles.length === 1 ? "artigo encontrado" : "artigos encontrados"}
          </span>
        </div>

        {/* GRID DE ARTIGOS PROTAGONISTA */}
        <section id="blog-articles-grid" aria-label="Lista de artigos do blog" className="mt-6">
          {displayedArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {displayedArticles.map((article) => (
                <ArticleCard
                  key={article.articleId || article.slug}
                  article={article}
                  headingLevel="h3"
                />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-zinc-300 dark:border-zinc-700 p-12 text-center">
              <p className="text-lg font-medium text-zinc-700 dark:text-zinc-300">
                Nenhum guia encontrado para esta categoria no momento.
              </p>
            </div>
          )}
        </section>

        {/* FAQ ENXUTA (HTML NATIVO SERVER COMPONENT SEM JS PESADO) */}
        <section aria-labelledby="blog-faq-title" className="mt-16 border-t border-zinc-200 dark:border-zinc-800 pt-12">
          <div className="max-w-3xl">
            <h2 id="blog-faq-title" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
              Dúvidas frequentes sobre currículo e vagas
            </h2>
            <p className="mt-2 text-base sm:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
              Respostas diretas e sem termos em inglês para as dúvidas reais do dia a dia de trabalho.
            </p>

            <div className="mt-8 space-y-4">
              {UNIFIED_BLOG_FAQ.map((faq, index) => (
                <details
                  key={index}
                  className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 transition-all [&_summary::-webkit-details-marker]:hidden"
                >
                  <summary className="flex cursor-pointer items-center justify-between gap-4 text-left font-semibold text-lg text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-emerald-600 rounded-sm">
                    <span>{faq.question}</span>
                    <span
                      className="shrink-0 text-xl font-bold text-zinc-500 transition group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800 text-base sm:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
                    <p>{faq.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
