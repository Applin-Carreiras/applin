import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, FileText, Layers } from "lucide-react";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import ArticleRelatedShorts from "@/components/blog/ArticleRelatedShorts";
import type { BlogPost, BlogPostSlug, BlogLocale, BlogSource } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getAbsoluteBlogPostUrl, getBlogAuthorUrl, getBlogBreadcrumb, hasMeaningfulEditorialUpdate } from "@/lib/seo/blog";
import { formatBlogDateTime } from "@/lib/seo/date";
import { resolveAuthorEntity } from "@/lib/editorial/authors";
import { resolvePostSections } from "@/lib/editorial/taxonomy";
import { EditorialSectionSync } from "@/components/layout/EditorialSectionContext";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import BlogShareBar from "@/components/blog/BlogShareBar";
import ArticleHistoryTracker from "@/components/blog/ArticleHistoryTracker";
import ArticleContinueReadingCard from "@/components/blog/ArticleContinueReadingCard";
import ArticleReadingProgressBar from "@/components/blog/ArticleReadingProgressBar";
import CopyKeyTakeawaysButton from "@/components/blog/CopyKeyTakeawaysButton";
import BlogTableOfContents, { type TocItem } from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import BlogTopicTags from "@/components/blog/BlogTopicTags";
import { AdSenseDisplay, AdSenseMultiplex, AdSenseSidebar } from "@/components/blog/AdSenseUnit";
import { renderInlineContent } from "@/components/blog/BlogBlockRenderer";
import { getBlogArticleToc } from "@/lib/editorial/blogToc";
import MostReadArticlesSection from "@/components/editorial/MostReadArticlesSection";
import MostRecentArticlesSection, {
  resolveMostRecentArticles,
} from "@/components/editorial/MostRecentArticlesSection";
import { CareerRecommendationsBlock } from "@/components/editorial/tools/ToolNextStepsCard";
import { resolveCareerRecommendationsForPost } from "@/lib/editorial/careerRecommendations";

function textContent(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) =>
      isValidElement<{ children?: ReactNode }>(child)
        ? textContent(child.props.children)
        : typeof child === "string" || typeof child === "number"
          ? String(child)
          : ""
    )
    .join("")
    .trim();
}

function transformHeadings(node: ReactNode, usedIds: Set<string>): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return child;
    const children = transformHeadings(child.props.children, usedIds);
    if (child.type !== "h2" && child.type !== "h3") return cloneElement(child, undefined, children);

    const baseId =
      textContent(child.props.children)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "secao";
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
    usedIds.add(id);
    return cloneElement(child as ReactElement<Record<string, unknown>>, { id }, children);
  });
}

export function BlogArticleContent({ Content }: { Content: ComponentType }) {
  return <>{transformHeadings(<Content />, new Set<string>())}</>;
}

export function BlogArticleSources({
  sources,
  locale,
}: {
  sources?: readonly BlogSource[];
  locale: BlogLocale;
}) {
  if (!sources || sources.length === 0) return null;
  const labels = BLOG_LOCALE_HUB_LABELS[locale];
  const validSources = sources.filter((s) => Boolean(s && (s.url || s.title || s.name)));
  if (validSources.length === 0) return null;

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-4" aria-labelledby="blog-sources-title">
      <details className="group">
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-2 text-zinc-900 dark:text-zinc-100 marker:hidden [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C2340]">
          <h2 id="blog-sources-title" className="font-sans text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
            {labels.sources}{" "}
            <span className="font-normal text-sm text-zinc-500 dark:text-zinc-400">
              ({validSources.length})
            </span>
          </h2>
          <ChevronDown
            className="h-5 w-5 shrink-0 text-zinc-500 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>
        <ul className="mt-2 pb-2 list-disc space-y-2 pl-5 text-xs sm:text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {validSources.map((source, idx) => {
            const displayTitle =
              source.title ||
              source.name ||
              source.publisher ||
              (source.url ? source.url.replace(/^https?:\/\/(www\.)?/, "") : "Fonte de referência");
            const displayPublisher =
              source.publisher ||
              (source.name && source.name !== displayTitle ? source.name : undefined);
            const href = source.url || "#";

            return (
              <li key={`${href}-${idx}`}>
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-zinc-700 dark:text-zinc-200 underline decoration-zinc-400/70 underline-offset-2 hover:text-[#0A2540] hover:decoration-[#0A2540] dark:hover:text-white"
                >
                  {displayTitle}
                </a>
                {displayPublisher && <span className="text-zinc-600 dark:text-zinc-400"> — {displayPublisher}</span>}
                {source.accessedAt && (
                  <span className="text-zinc-500 dark:text-zinc-400">
                    {" "}(acesso em <time dateTime={source.accessedAt}>{source.accessedAt}</time>)
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </details>
    </section>
  );
}

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
  tocItems?: TocItem[];
  mostReadSlugs?: readonly string[];
  livePosts?: readonly BlogPost[];
  webStory?: Pick<WebStoryRecord, "slug">;
  coverCreditNote?: string;
  relatedShorts?: readonly EditorialVideoItem[];
}

function isSensitiveTopic(post: { title: string; slug: string; tags?: readonly string[] }): boolean {
  const textToSearch = [
    post.slug,
    post.title,
    ...(post.tags ?? []),
  ].join(" ").toLowerCase();

  const sensitiveKeywords = [
    "saude-mental",
    "saúde mental",
    "assedio",
    "assédio",
    "luto",
    "nr-1",
    "nr 1",
    "nr1",
    "burnout",
    "depressao",
    "depressão",
    "ansiedade",
    "violencia",
    "violência",
    "demissao em massa",
    "demissão em massa",
    "crise emocional",
    "abuso no trabalho",
  ];

  return sensitiveKeywords.some((keyword) => textToSearch.includes(keyword));
}

export default function BlogArticleLayout({ post, Content, tocItems: customTocItems, mostReadSlugs, livePosts, webStory, coverCreditNote, relatedShorts = [] }: BlogArticleLayoutProps) {
  const isNews = post.type === "news";
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumb = getBlogBreadcrumb(post);
  const { section: resolvedSection } = resolvePostSections(post);
  const tocItems = customTocItems ?? getBlogArticleToc(post.articleId);
  const isSensitive = isSensitiveTopic(post);
  const hasDesktopToc = !isNews && Boolean(tocItems && tocItems.length > 0);
  const authorEntity = resolveAuthorEntity(post.authorName);
  const careerRecommendations = resolveCareerRecommendationsForPost(post);
  const publishedAt = isNews ? post.publishedAt : post.publishedAt || post.updatedAt;
  const editorialUpdatedAt = isNews ? post.editorialUpdatedAt : post.updatedAt;
  const hasMeaningfulUpdate = hasMeaningfulEditorialUpdate(post.publishedAt, editorialUpdatedAt);
  const discoverySection = isNews ? (
    (() => {
      const recentNews = resolveMostRecentArticles(post.slug, post.locale, livePosts, 15, undefined, "news");
      return recentNews.length > 0 ? (
        <MostRecentArticlesSection
          currentSlug={post.slug}
          locale={post.locale}
          articles={recentNews}
          initialVisible={5}
          pageSize={5}
          badgeLabel="Tempo real"
          heading="Últimas notícias"
          description="Acompanhe os últimos editais, concursos, calendários e indicadores do mercado de trabalho."
          showAllLink
          allHref="/noticias"
          allLabel="Ver todas as notícias →"
        />
      ) : (
        <MostReadArticlesSection currentSlug={post.slug} locale={post.locale} mostReadSlugs={mostReadSlugs} />
      );
    })()
  ) : (
    <RelatedBlogPosts currentPost={post} livePosts={livePosts} />
  );

  return (
    <div className="relative mx-auto w-full max-w-[1440px] px-2 sm:px-4 lg:px-6 my-4 md:my-8">
      <article className="blog-layout w-full min-w-0 bg-background pb-10 pt-4 md:pb-16 md:pt-8">
        <EditorialSectionSync section={resolvedSection} />
        <ArticleHistoryTracker slug={post.slug} title={post.title} />
        {!isNews && <ArticleReadingProgressBar />}

        {/* FAIXA 1: TOPO HERO CENTRALIZADO (Estilo InfoMoney — alinhado pixel a pixel com a coluna central de 720px) */}
        <div
          data-article-hero="true"
          className="mx-auto w-full max-w-[720px] px-4 sm:px-6 md:px-8"
        >
          <BlogBreadcrumb title={post.title} category={breadcrumb.label} categoryHref={breadcrumb.href} isNews={post.type === "news"} />

          {/* ARTICLE HEADER (Hierarquia clara: Título -> Lide -> Byline + Ações na mesma linha) */}
          <header className="mt-2.5 sm:mt-4 space-y-3 sm:space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-4 sm:pb-5">
            <h1 className="font-heading text-[28px] font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl md:text-[42px] leading-[1.14] text-balance">
              {post.title}
            </h1>

            <p className="hero-answer w-full text-[15px] sm:text-lg leading-[1.55] sm:leading-[1.65] text-zinc-700 dark:text-zinc-300 font-normal">
              {renderInlineContent(post.heroAnswer, undefined, livePosts)}
            </p>

            <div className="flex flex-col gap-3 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-3">
              <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:justify-between md:gap-4">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400">
                  <Link
                    href={getBlogAuthorUrl(authorEntity.name)}
                    className="font-bold text-zinc-900 dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 hover:underline"
                  >
                    {authorEntity.name}
                  </Link>
                  {publishedAt && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {labels.publishedAt}{" "}
                        <time
                          dateTime={publishedAt}
                          {...(isNews ? { "data-news-publication-date": "true" } : {})}
                        >
                          {formatBlogDateTime(publishedAt, post.locale)}
                        </time>
                      </span>
                    </>
                  )}
                  {hasMeaningfulUpdate && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>
                        {labels.updatedAt}{" "}
                        <time dateTime={editorialUpdatedAt} data-news-editorial-update-date={isNews ? "true" : undefined}>
                          {formatBlogDateTime(editorialUpdatedAt!, post.locale)}
                        </time>
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{post.readingTime} de leitura</span>
                </div>

                {/* Faixa Editorial de Ações Rápidas em Linha Única (36px) */}
                <div className="shrink-0">
                  <BlogShareBar compact title={post.title} locale={post.locale} postSlug={post.slug} />
                </div>
              </div>

              {webStory && (
                <a
                  href={`/web-stories/${webStory.slug}`}
                  className="group flex min-h-[44px] items-center justify-between gap-3 border-t border-[#E2E8F0] dark:border-article-divider py-2 text-sm hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  <span className="inline-flex items-center gap-2 font-medium text-[#0C2340] dark:text-zinc-200">
                    <Layers className="h-4 w-4 text-[#C92A2A] dark:text-red-400 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-bold">Resumo visual:</strong> ler este conteúdo em formato Web Story
                    </span>
                  </span>
                  <ArrowRight className="h-4 w-4 text-slate-500 transition-transform group-hover:translate-x-0.5 shrink-0" aria-hidden="true" />
                </a>
              )}
            </div>
          </header>

          {/* Cover Image: Featured prominently below header (mobile max-h 210px) */}
          <div className="mt-5 sm:mt-6">
            <BlogArticleCover
              media={post.media}
              title={post.title}
              className="w-full"
              creditNote={coverCreditNote ? renderInlineContent(coverCreditNote, undefined, livePosts) : undefined}
            />
          </div>
        </div>

        {/* FAIXA 2: ZONA DE LEITURA SIMÉTRICA (Coluna central 720px sempre alinhada ao Hero, com ou sem Sumário) */}
        <div
          data-article-body-zone="true"
          className={`mt-6 sm:mt-8 w-full ${
            hasDesktopToc
              ? "mx-auto max-w-[720px] lg:max-w-[964px] xl:max-w-none lg:grid lg:grid-cols-[220px_minmax(0,720px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,720px)_minmax(0,1fr)] lg:gap-x-6 xl:gap-x-8 items-start"
              : "mx-auto max-w-[720px] xl:max-w-none xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,720px)_minmax(0,1fr)] xl:gap-x-8 items-start"
          }`}
        >
          {/* Desktop Sticky Table of Contents: coluna 1 alinhada à direita em xl: */}
          {hasDesktopToc && (
            <aside
              aria-label="Sumário lateral do artigo"
              className="hidden lg:block lg:col-start-1 xl:w-[220px] 2xl:w-[240px] xl:justify-self-end pt-1"
            >
              <div className="sticky top-28">
                <BlogTableOfContents items={tocItems} variant="sidebar" />
              </div>
            </aside>
          )}

          {/* CORPO DO ARTIGO E SEÇÕES FINAIS (sempre na coluna central 720px) */}
          <div className={`w-full min-w-0 flex flex-col ${isNews ? "gap-5 sm:gap-6" : "gap-6 sm:gap-8"} px-4 sm:px-6 md:px-8 ${hasDesktopToc ? "lg:col-start-2" : "xl:col-start-2"}`}>
              {/* Integrated Table of Contents: Collapsible accordion right below cover image (mobile/tablet < lg; oculto em notícias) */}
              {!isNews && tocItems && tocItems.length > 0 && (
                <div className="w-full lg:hidden">
                  <BlogTableOfContents items={tocItems} collapsible />
                </div>
              )}

              {/* KeyTakeaways: Collapsible Highlights box (oculto em notícias para leitura enxuta) */}
              {!isNews && post.keyTakeaways && post.keyTakeaways.length > 0 && (
                <details
                  className="group w-full rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 dark:border-article-divider dark:bg-zinc-900"
                  aria-labelledby="key-takeaways-title"
                >
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-3 sm:py-3.5 text-base sm:text-lg font-bold text-[#0C2340] dark:text-zinc-100 marker:hidden [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C2340]">
                    <h2
                      id="key-takeaways-title"
                      className="inline-flex items-center gap-2.5 font-sans font-bold text-base text-[#0C2340] dark:text-zinc-100"
                    >
                      <FileText className="h-5 w-5 shrink-0 text-[#0C2340] dark:text-zinc-200" aria-hidden="true" />
                      <span className="group-open:hidden">Ver resumo</span>
                      <span className="hidden group-open:inline">Resumo</span>
                    </h2>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="border-t border-[#E2E8F0] dark:border-article-divider pb-4 pt-3">
                    <ul className="list-disc space-y-3 pl-5 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-900 dark:marker:text-zinc-100">
                      {post.keyTakeaways.map((takeaway) => (
                        <li key={takeaway}>{renderInlineContent(takeaway, undefined, livePosts)}</li>
                      ))}
                    </ul>
                    <CopyKeyTakeawaysButton title={post.title} takeaways={post.keyTakeaways} articleUrl={getAbsoluteBlogPostUrl(post)} />
                  </div>
                </details>
              )}

              {/* Anúncio de Topo (Display): Visível no primeiro scroll (~15-25%), antes do início da leitura profunda */}
              <AdSenseDisplay className="!my-3" />

              {/* Article Main Prose Content: 18px base (text-lg), leading 1.75, measure unificada alinhada ao container */}
              <div className="prose prose-neutral dark:prose-invert max-w-none w-full text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 prose-headings:font-heading prose-headings:font-semibold prose-h2:font-heading prose-h2:mt-14 prose-h2:border-t prose-h2:border-zinc-200 dark:prose-h2:border-zinc-800 prose-h2:pt-10 prose-h3:font-heading prose-p:text-lg prose-p:leading-[1.75] prose-p:text-zinc-900 dark:prose-p:text-zinc-100 prose-li:text-lg prose-li:leading-[1.75] prose-li:text-zinc-900 dark:prose-li:text-zinc-100 break-words">
                <BlogArticleContent Content={Content} />
              </div>

              {/* Recirculação imediata ao final da leitura (antes da FAQ/rodapé) */}
              <ArticleContinueReadingCard currentPost={post} livePosts={livePosts} />

        {post.faq && post.faq.length > 0 && (
          <section className="not-prose space-y-3.5 border-t border-article-divider pt-8 w-full" aria-labelledby="blog-faq-title">
            <h2 id="blog-faq-title" className="font-sans text-lg sm:text-xl font-semibold text-zinc-900 dark:text-zinc-100">
              {labels.faq}
            </h2>
            <div className="mt-3 divide-y divide-article-divider">
              {post.faq.map((item, idx) => (
                <details
                  key={item.question}
                  open={idx === 0}
                  className="group"
                >
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 py-3 text-zinc-900 dark:text-zinc-100 marker:hidden [&::-webkit-details-marker]:hidden focus-visible:outline-2 focus-visible:outline-offset-2">
                    <h3 className="font-sans text-[15px] sm:text-base font-medium leading-snug text-zinc-900 dark:text-zinc-100">
                      {renderInlineContent(item.question, undefined, livePosts)}
                    </h3>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="pb-4">
                    <p className="text-sm sm:text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300">
                      {renderInlineContent(item.answer, undefined, livePosts)}
                    </p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-6 w-full">
          {/* 1. Compartilhar no Fechamento (linha limpa sem caixa pesada) */}
          <section
            aria-labelledby="bottom-share-heading"
            className="border-t border-zinc-200 dark:border-zinc-800 pt-5"
          >
            <h2
              id="bottom-share-heading"
              className="text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 mb-3"
            >
              {isNews
                ? "Achou esta notícia útil? Compartilhe com sua rede"
                : "Achou este guia útil? Compartilhe com quem está buscando emprego"}
            </h2>
            <BlogShareBar title={post.title} locale={post.locale} postSlug={post.slug} />
          </section>

          {/* 2. Fontes Oficiais */}
          <BlogArticleSources sources={post.sources} locale={post.locale} />

          {/* 3. CTA Único no Final: Gerador de Currículo Grátis */}
          <aside
            aria-label="Gerador de Currículo Grátis"
            className="rounded-lg border border-[#E2E8F0] bg-[#FFFFFF] p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50"
          >
            <p className="text-xs font-bold uppercase tracking-wider text-[#C92A2A] dark:text-red-400">
              Ferramenta gratuita do Applin
            </p>
            <h2 className="mt-1 font-heading text-lg sm:text-xl font-bold text-[#0C2340] dark:text-zinc-50">
              Monte seu currículo pronto para passar na triagem (ATS)
            </h2>
            <p className="mt-1.5 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
              Preencha seus dados em poucos minutos e baixe em PDF ou Word gratuitamente, sem cadastro obrigatório.
            </p>
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#0C2340] px-5 py-2.5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#0C2340]/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0C2340]"
            >
              <span>Criar currículo grátis agora</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </aside>

          {/* 3.5. Trilhas contextuais gratuitas (Capacitação/EAD, Certificações NR e MEI) em guias */}
          {!isNews && careerRecommendations.length > 0 && (
            <CareerRecommendationsBlock
              recommendations={careerRecommendations}
              variant="standalone"
            />
          )}

          {/* 4. Tópicos Relacionados + Card do Autor */}
          <BlogTopicTags tags={post.tags} />

          <BlogAuthorCard authorName={authorEntity.name} locale={post.locale} />

          {/* 4.5. Dicas rápidas em vídeo (Shorts relacionados ao guia) */}
          {!isNews && relatedShorts.length > 0 && (
            <ArticleRelatedShorts shorts={relatedShorts} />
          )}

          {/* 5. Descoberta editorial: ocupa o espaço da participação suspensa. */}
          {discoverySection}

          {/* 6. Publicidade Rodapé (Multiplex) */}
          <AdSenseMultiplex />

          {/* Aviso de bem-estar apenas para temas sensíveis */}
          {isSensitive && (
            <section className="rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50 p-6" aria-labelledby="blog-article-support-title">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 rounded-full bg-primary/10 p-2 text-primary shrink-0">
                  <svg className="size-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div>
                  <h2 id="blog-article-support-title" className="text-xl font-semibold text-foreground">
                    Cuidado e bem-estar no ambiente de trabalho
                  </h2>
                  <p className="mt-2 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100">
                    Situações delicadas no ambiente profissional exigem respeito, escuta e suporte especializado. Se você estiver enfrentando sobrecarga extrema, sofrimento psicológico ou violações de direitos, priorize sua saúde e procure auxílio médico, canais de apoio emocional (como o CVV pelo telefone 188) ou orientação especializada.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <Link
                      href="/?categoria=maturidade-45"
                      className="inline-flex rounded-md border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground transition hover:bg-muted"
                    >
                      Explorar artigos sobre carreira e bem-estar
                    </Link>
                  </div>
                </div>
              </div>
            </section>
          )}

        </div>
          </div>

          <div className="hidden xl:block xl:col-start-3 xl:justify-self-start">
            <AdSenseSidebar />
          </div>
        </div>
      </article>
    </div>
  );
}
