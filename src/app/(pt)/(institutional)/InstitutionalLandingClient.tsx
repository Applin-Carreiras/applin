import Link from "next/link";
import dynamic from "next/dynamic";
import { ArrowLeft } from "lucide-react";
import type { BlogSortOrder } from "@/components/blog/BlogCategoryFilterTabs";
import BlogArticleFeed from "@/components/blog/BlogArticleFeed";
import HomeEditorialHero from "@/components/editorial/HomeEditorialHero";
import HomeIndicatorsPanel from "@/components/editorial/HomeIndicatorsPanel";
import HomeEmAltaPodcastBand from "@/components/editorial/HomeEmAltaPodcastBand";
import HomeToolsStrip from "@/components/editorial/tools/HomeToolsStrip";
import HomeProfissoesStrip from "@/components/editorial/profissoes/HomeProfissoesStrip";
import EditorialSpotlightBand from "@/components/editorial/EditorialSpotlightBand";
import type { ProfissaoDestaque } from "@/lib/editorial/profissoes";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import { FALLBACK_INDICATORS, type WorkerIndicator } from "@/lib/editorial/indicators";
import { resolveMostReadArticles } from "@/components/editorial/MostReadArticlesSection";
import MostRecentArticlesSection from "@/components/editorial/MostRecentArticlesSection";
import WebStoriesStripSection from "@/components/editorial/WebStoriesStripSection";

const HomeVideosSection = dynamic(() => import("@/components/editorial/HomeVideosSection"));
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import EditorialClusterSection from "@/components/editorial/EditorialClusterSection";
import {
  getFallbackEditorialVideos,
  type EditorialVideoItem,
} from "@/lib/editorial/videos";
import type { BlogPost } from "@/lib/seo/blog";
import {
  normalizeCategoryQuery,
  matchArticleCategory,
  BLOG_CATEGORY_FILTERS,
} from "@/lib/editorial/categories";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";
import { POSTS_PER_PAGE_RECENTES } from "@/lib/editorial/pagination";
import { EDITORIAL_SECTIONS, resolvePostSections } from "@/lib/editorial/taxonomy";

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
  indicators?: readonly WorkerIndicator[];
  videos?: readonly EditorialVideoItem[];
  podcasts?: readonly ApplinLePodcastEpisode[];
  webStories?: readonly WebStoryRecord[];
  profissoesDestaque?: readonly ProfissaoDestaque[];
  totalOcupacoesAtivas?: number;
  searchParams?: { categoria?: string; pagina?: string; ordem?: string };
}

export default function InstitutionalLandingClient({
  posts,
  mostReadSlugs,
  indicators = FALLBACK_INDICATORS,
  videos,
  webStories = [],
  profissoesDestaque = [],
  totalOcupacoesAtivas,
  searchParams,
}: InstitutionalLandingClientProps = {}) {
  const editorialVideos = videos ?? getFallbackEditorialVideos();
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

  const publishedAllEditorial = allPosts
    .filter((p) => p.status === "published" && p.locale === "pt-BR")
    .toSorted((first, second) => parseArticleDate(second) - parseArticleDate(first));

  const publishedNewsPosts = publishedAllEditorial.filter((p) => p.type === "news");

  // Matéria de Capa Principal: a publicação mais recente (notícia ou guia) com capa
  const leadArticle =
    publishedAllEditorial.find((p) => p.media?.coverHorizontal) ||
    publishedAllEditorial[0] ||
    publishedPtPosts[0];

  // Matérias em Alta / Mais Lidos da Semana (excluindo a capa)
  const topReadArticles = resolveMostReadArticles(
    leadArticle?.slug,
    "pt-BR",
    publishedPtPosts as unknown as BlogPost[],
    mostReadSlugs
  ) as unknown as BlogRegistryPost[];

  // 3 Artigos de apoio para os bullets do rodapé da manchete
  const bulletArticles = publishedAllEditorial
    .filter((p) => p.slug !== leadArticle?.slug && !topReadArticles.some((t) => t.slug === p.slug))
    .slice(0, 3);

  // 7 Itens para a faixa coringa full-bleed (1 destaque + 2 secundários + 4 manchetes de apoio com |)
  const spotlightIds = new Set([
    ...(leadArticle ? [leadArticle.articleId] : []),
    ...topReadArticles.slice(0, 4).map((a) => a.articleId),
    ...bulletArticles.map((a) => a.articleId),
  ]);
  const spotlightArticles = publishedAllEditorial
    .filter((p) => !spotlightIds.has(p.articleId))
    .slice(0, 7);

  const tempoRealNews = publishedNewsPosts.filter((p) => p.slug !== leadArticle?.slug).slice(0, 4);
  const emAltaArticles = publishedAllEditorial
    .filter((p) => !spotlightIds.has(p.articleId) && !spotlightArticles.some((s) => s.articleId === p.articleId))
    .slice(0, 4);

  // Deduplicação rigorosa entre faixas superiores e "Últimos Guias Publicados"
  const featuredSlugs = new Set<string>([
    ...(leadArticle ? [leadArticle.slug] : []),
    ...bulletArticles.map((a) => a.slug),
    ...topReadArticles.slice(0, 4).map((a) => a.slug),
    ...emAltaArticles.map((a) => a.slug),
    ...spotlightArticles.map((a) => a.slug),
  ]);
  const dedupedRecentGuides = publishedPtPosts.filter((p) => !featuredSlugs.has(p.slug));
  const recentGuidesForFeed =
    dedupedRecentGuides.length >= 4 ? dedupedRecentGuides : publishedPtPosts;

  // Pilares editoriais prioritários na Home (UX-04: reduz extensão da página com variação de ritmo visual)
  const HOME_PRIORITY_SECTIONS = new Set(["carreira", "oficios-e-curriculo", "direitos-e-dinheiro"]);
  const allSectionClusters = EDITORIAL_SECTIONS.map((section) => ({
    section,
    articles: publishedPtPosts.filter(
      (art) => resolvePostSections(art).section === section.slug,
    ),
  })).filter(({ articles }) => articles.length >= 3);

  const homeSectionClusters = allSectionClusters.filter(({ section }) =>
    HOME_PRIORITY_SECTIONS.has(section.slug),
  );
  const firstClusters = homeSectionClusters.slice(0, 2);
  const remainingClusters = homeSectionClusters.slice(2);

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 sm:pt-10">
        {/* 1. HERO EDITORIAL EM 3 COLUNAS ESTILO INFOMONEY (MANCHETE + TEMPO REAL + MAIS LIDOS) */}
        <HomeEditorialHero
          leadArticle={leadArticle}
          topReadArticles={topReadArticles}
          bulletArticles={bulletArticles}
          newsArticles={tempoRealNews}
        />

        {/* 2. PAINEL DE INDICADORES COM GRÁFICO NA HOME (ESTILO COTAÇÕES DO INFOMONEY) */}
        <HomeIndicatorsPanel indicators={indicators} />

        {/* PUBLICIDADE DISPLAY (AUTO ADS DESATIVADO — CLS ZERO) */}
        <AdSenseDisplay className="!my-6" />

        {/* 3. FAIXA EM ALTA (LARGURA TOTAL SEM SIDEBAR DE PODCAST) */}
        <HomeEmAltaPodcastBand articles={emAltaArticles} />

        {/* 4. FAIXA DEDICADA DE FERRAMENTAS GRATUITAS */}
        <HomeToolsStrip />

        {/* CLUSTERS INICIAIS PADRONIZADOS EM 4 COLUNAS (PADRÃO INFOMONEY) */}
        {activeCategoryId === "todos" && firstClusters.length > 0 && (
          <section id="feed-artigos" className="scroll-mt-24 space-y-2">
            <div id="clusters-editoriais" className="space-y-2">
              {firstClusters.map(({ section, articles }, idx) => (
                <EditorialClusterSection
                  key={section.slug}
                  category={{
                    id: section.slug,
                    label: section.label,
                    description: section.description,
                  }}
                  articles={articles}
                  viewAllHref={`/${section.slug}`}
                  totalCount={articles.length}
                  isFirst={idx === 0}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* 5. FAIXA CORINGA FULL-BLEED COM FUNDO SUAVE (ESTILO IM BUSINESS DO INFOMONEY — QUEBRA DE RITMO) */}
      {activeCategoryId === "todos" && (
        <EditorialSpotlightBand
          title="Mercado & Trabalho no Brasil"
          articles={spotlightArticles}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 pb-8 sm:px-6 sm:pb-12">

      {/* PUBLICIDADE DISPLAY INTERMEDIÁRIA NA HOME (AUTO ADS DESATIVADO — CLS ZERO) */}
      <AdSenseDisplay className="!my-8" />

      {/* RENDERIZAÇÃO: CLUSTERS RESTANTES + FAIXA PROFISSÕES OU TEMA ESPECÍFICO */}
      {activeCategoryId === "todos" ? (
        <>
          {remainingClusters.length > 0 && (
            <div className="space-y-2">
              {remainingClusters.map(({ section, articles }, idx) => (
                <EditorialClusterSection
                  key={section.slug}
                  category={{
                    id: section.slug,
                    label: section.label,
                    description: section.description,
                  }}
                  articles={articles}
                  viewAllHref={`/${section.slug}`}
                  totalCount={articles.length}
                  isFirst={idx === 0}
                />
              ))}
            </div>
          )}

          {/* 6. GUIA DE PROFISSÕES E SALÁRIOS (CBO — QUEBRA DE RITMO ENTRE CLUSTERS E ÚLTIMOS GUIAS) */}
          <HomeProfissoesStrip
            items={profissoesDestaque}
            totalOcupacoesAtivas={totalOcupacoesAtivas}
          />

          {/* ÚLTIMOS GUIAS PUBLICADOS (COMPACTO E DISCRETO NA HOME — UX-05) */}
          <div className="my-8 sm:my-10">
            <MostRecentArticlesSection
              limit={12}
              initialVisible={4}
              pageSize={4}
              heading="Últimos Guias Publicados"
              description="Publicações e análises mais recentes da nossa redação."
              articles={recentGuidesForFeed as unknown as BlogPost[]}
              currentSlug={leadArticle?.slug}
              compact
            />
          </div>

          {/* PUBLICIDADE DISPLAY BASE DA HOME (AUTO ADS DESATIVADO — CLS ZERO) */}
          <AdSenseDisplay className="!my-8" />

          {/* VÍDEOS EM DESTAQUE (ENXUTO + MODAL LIGHTBOX) */}
          <HomeVideosSection videos={editorialVideos} />

          {/* WEB STORIES RECENTES (LINKS DIRETOS AMP PARA DISCOVERY & GOOGLEBOT) */}
          <WebStoriesStripSection
            stories={webStories}
            heading="Web Stories em Destaque"
            description="Resumos visuais rápidos sobre salário, benefícios, vagas e currículo para ler no celular."
            maxItems={5}
          />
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
    </div>
  );
}
