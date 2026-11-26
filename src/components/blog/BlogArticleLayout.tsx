import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown, MessageSquare } from "lucide-react";
import type { BlogPost, BlogPostSlug, BlogLocale, BlogSource } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogAuthorUrl, getBlogBreadcrumb } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import { resolveAuthorEntity } from "@/lib/editorial/authors";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import EditorialCorrectionNotice from "@/components/blog/EditorialCorrectionNotice";
import BlogShareBar from "@/components/blog/BlogShareBar";
import ArticleCommentsSection from "@/components/blog/ArticleCommentsSection";
import ArticleHistoryTracker from "@/components/blog/ArticleHistoryTracker";
import CopyKeyTakeawaysButton from "@/components/blog/CopyKeyTakeawaysButton";
import BlogTableOfContents, { type TocItem } from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import HomeToolsStrip from "@/components/editorial/tools/HomeToolsStrip";
import BlogTopicTags from "@/components/blog/BlogTopicTags";
import { AdSenseDisplay, AdSenseMultiplex, AdSenseSidebar } from "@/components/blog/AdSenseUnit";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";
import { getBlogArticleToc } from "@/lib/editorial/blogToc";
import { getBlogHubForCluster } from "@/lib/editorial/hubs";
import MostReadArticlesSection, { resolveMostReadArticles } from "@/components/editorial/MostReadArticlesSection";
import MostRecentArticlesSection from "@/components/editorial/MostRecentArticlesSection";
import type { ArticleComment } from "@/lib/editorial/comments";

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
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-8" aria-labelledby="blog-sources-title">
      <h2 id="blog-sources-title" className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
        {labels.sources}
      </h2>
      <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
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
                className="blog-link font-semibold text-zinc-900 dark:text-zinc-100 underline decoration-zinc-400 hover:decoration-zinc-900"
              >
                {displayTitle}
              </a>
              {displayPublisher && <span className="text-zinc-700 dark:text-zinc-300"> — {displayPublisher}</span>}
              {source.accessedAt && (
                <span className="text-zinc-600 dark:text-zinc-400">
                  {" "}(acesso em <time dateTime={source.accessedAt}>{source.accessedAt}</time>)
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

interface BlogArticleLayoutProps {
  post: BlogPost & { slug: BlogPostSlug };
  Content: ComponentType;
  tocItems?: TocItem[];
  mostReadSlugs?: readonly string[];
  initialComments?: readonly ArticleComment[];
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

export default function BlogArticleLayout({ post, Content, tocItems: customTocItems, mostReadSlugs, initialComments }: BlogArticleLayoutProps) {
  const isNews = post.type === "news";
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumb = getBlogBreadcrumb(post);
  const tocItems = customTocItems ?? getBlogArticleToc(post.articleId);
  const isSensitive = isSensitiveTopic(post);
  const targetHub = getBlogHubForCluster(post.cluster);
  const authorEntity = resolveAuthorEntity(post.authorName);
  const mostReadPosts = resolveMostReadArticles(post.slug, post.locale, undefined, mostReadSlugs);
  const excludedRecentSlugs = [post.slug, ...mostReadPosts.map((p) => p.slug)];

  return (
    <div className="relative mx-auto flex w-full max-w-[1440px] justify-center gap-6 xl:gap-8 px-2 sm:px-4 lg:px-6 my-6 md:my-10">
      <article className="blog-layout w-full max-w-4xl min-w-0 px-4 sm:px-6 md:px-8 pb-12 pt-8 md:pb-20 md:pt-14">
        <ArticleHistoryTracker slug={post.slug} title={post.title} />
      <BlogBreadcrumb title={post.title} category={breadcrumb.label} categoryHref={breadcrumb.href} isNews={post.type === "news"} />

      {/* ARTICLE HEADER */}
      <header className="mt-8 space-y-5 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <h1 className="font-heading text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50 sm:text-4xl md:text-5xl leading-tight text-balance">
          {post.title}
        </h1>

        <p className="w-full text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 md:text-xl font-normal">
          {post.heroAnswer}
        </p>

        <div className="flex flex-col gap-3.5 border-t border-zinc-200/80 dark:border-zinc-800/80 pt-4">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm sm:text-base font-medium text-zinc-700 dark:text-zinc-300">
            <Link
              href={getBlogAuthorUrl(authorEntity.name)}
              className="font-semibold text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline"
            >
              {authorEntity.name}
            </Link>
            <span aria-hidden="true">·</span>
            <span>
              {labels.updatedAt}{" "}
              <time dateTime={post.updatedAt || post.publishedAt || "2026-10-21"}>
                {formatBlogDate(post.updatedAt || post.publishedAt || "2026-10-21", post.locale)}
              </time>
            </span>
            <span aria-hidden="true">·</span>
            <span>{post.readingTime} de leitura</span>
            <span aria-hidden="true">·</span>
            <a
              href="#comentarios"
              className="inline-flex items-center gap-1.5 text-zinc-700 dark:text-zinc-300 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
            >
              <MessageSquare className="size-3.5" aria-hidden="true" />
              <span>{initialComments?.length ?? 0} {initialComments?.length === 1 ? "dúvida" : "dúvidas"}</span>
            </a>
          </div>

          {/* Faixa Editorial de Ações Rápidas em Linha Única (Padrão 4 Colunas) */}
          <div className="pt-1">
            <BlogShareBar title={post.title} locale={post.locale} postSlug={post.slug} />
          </div>
        </div>
      </header>

      {/* SINGLE COLUMN ARTICLE CONTENT */}
      <div className="mt-8 flex flex-col gap-8 sm:gap-10">
        {/* Cover Image: Featured prominently below header and heroAnswer */}
        <BlogArticleCover
          media={post.media}
          title={post.title}
          className="w-full"
        />

        {/* KeyTakeaways: Collapsible Highlights box (oculto em notícias para leitura enxuta) */}
        {!isNews && post.keyTakeaways && post.keyTakeaways.length > 0 && (
          <details
            className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 shadow-xs w-full transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
            aria-labelledby="key-takeaways-title"
          >
            <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 sm:px-5 sm:py-3.5 text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100 marker:hidden [&::-webkit-details-marker]:hidden rounded-xl focus-visible:outline-2 focus-visible:outline-emerald-600 focus-visible:outline-offset-2">
              <h2
                id="key-takeaways-title"
                className="inline-flex items-center gap-2.5 font-bold text-base sm:text-lg text-zinc-900 dark:text-zinc-100"
              >
                <span aria-hidden="true">📌</span>
                <span className="group-open:hidden">Ver resumo</span>
                <span className="hidden group-open:inline">Resumo</span>
              </h2>
              <ChevronDown
                className="h-5 w-5 shrink-0 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                aria-hidden="true"
              />
            </summary>
            <div className="border-t border-zinc-200 dark:border-zinc-800 px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
              <ul className="list-disc space-y-3 pl-5 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-900 dark:marker:text-zinc-100">
                {post.keyTakeaways.map((takeaway) => (
                  <li key={takeaway}>{takeaway}</li>
                ))}
              </ul>
              <CopyKeyTakeawaysButton title={post.title} takeaways={post.keyTakeaways} slug={post.slug} />
            </div>
          </details>
        )}

        {/* Integrated Table of Contents: Collapsible accordion before article prose (oculto em notícias) */}
        {!isNews && tocItems && tocItems.length > 0 && (
          <div className="w-full">
            <BlogTableOfContents items={tocItems} collapsible />
          </div>
        )}

        {/* Anúncio de Topo (Display): Visível no primeiro scroll (~15-25%), antes do início da leitura profunda */}
        <AdSenseDisplay className="!my-6" />

        {/* Article Main Prose Content: 18px base (text-lg), leading 1.75, measure unificada alinhada ao container */}
        <div className="prose prose-neutral dark:prose-invert max-w-none w-full text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 prose-headings:font-heading prose-headings:font-semibold prose-h2:font-heading prose-h2:mt-14 prose-h2:border-t prose-h2:border-zinc-200 dark:prose-h2:border-zinc-800 prose-h2:pt-10 prose-h3:font-heading prose-p:text-lg prose-p:leading-[1.75] prose-p:text-zinc-900 dark:prose-p:text-zinc-100 prose-li:text-lg prose-li:leading-[1.75] prose-li:text-zinc-900 dark:prose-li:text-zinc-100 break-words">
          <BlogArticleContent Content={Content} />
        </div>

        {!isNews && Boolean(post.slug?.includes("whatsapp") || post.tags?.some((t) => t.toLowerCase().includes("whatsapp"))) && (
          <div className="w-full">
            <WhatsAppMessageCopyBox
              title="Modelo Pronto para Enviar Currículo por WhatsApp"
              roleContext="Modelo Recomendado"
              messageText={`Olá! Me chamo [Seu Nome Completo] e gostaria de me candidatar à vaga de [Nome da Vaga / Função], conforme anunciado.\n\nTenho experiência prática na área e disponibilidade imediata. Segue em anexo meu currículo completo em PDF para sua avaliação.\n\nFico à disposição para conversar. Muito obrigado pela atenção!`}
              instructions="Toque no botão abaixo para copiar a mensagem pronta. Depois, cole na conversa com o recrutador e substitua os dados entre colchetes [ ]."
            />
          </div>
        )}

        {post.faq && post.faq.length > 0 && (
          <section className="space-y-5 border-t border-zinc-200 dark:border-zinc-800 pt-10 w-full" aria-labelledby="blog-faq-title">
            <h2 id="blog-faq-title" className="text-2xl sm:text-3xl font-bold text-zinc-900 dark:text-zinc-100">
              {labels.faq}
            </h2>
            <div className="mt-6 space-y-4">
              {post.faq.map((item) => (
                <details
                  key={item.question}
                  open
                  className="group rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 transition-colors hover:border-zinc-300 dark:hover:border-zinc-700"
                >
                  <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 p-4 sm:p-5 text-lg sm:text-xl font-bold text-zinc-900 dark:text-zinc-100 marker:hidden [&::-webkit-details-marker]:hidden rounded-xl focus-visible:outline-2 focus-visible:outline-emerald-600 focus-visible:outline-offset-2">
                    <h3>{item.question}</h3>
                    <ChevronDown
                      className="h-5 w-5 shrink-0 text-zinc-600 dark:text-zinc-400 transition-transform duration-200 group-open:rotate-180"
                      aria-hidden="true"
                    />
                  </summary>
                  <div className="px-4 pb-4 sm:px-5 sm:pb-5">
                    <p className="text-base sm:text-lg leading-[1.75] text-zinc-800 dark:text-zinc-200">{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-8 sm:space-y-10 w-full">
          {/* Faixa de Compartilhamento no Fechamento (Benchmark G1) */}
          <section
            aria-labelledby="bottom-share-heading"
            className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 p-5 sm:p-6 shadow-xs"
          >
            <div className="space-y-1.5">
              <h2
                id="bottom-share-heading"
                className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100"
              >
                {post.type === "news"
                  ? "Achou esta notícia útil? Compartilhe com sua rede"
                  : "Achou este guia útil? Compartilhe com quem está buscando emprego"}
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Envie diretamente para amigos ou familiares pelo WhatsApp, Facebook ou copie o link.
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-200/80 dark:border-zinc-800/80">
              <BlogShareBar title={post.title} locale={post.locale} postSlug={post.slug} />
            </div>
          </section>

          <BlogArticleSources sources={post.sources} locale={post.locale} />

          <BlogAuthorCard authorName={authorEntity.name} locale={post.locale} />

          <EditorialCorrectionNotice />

          <BlogTopicTags tags={post.tags} />

          <ArticleCommentsSection
            articleSlug={post.slug}
            articleTitle={post.title}
            initialComments={initialComments}
          />

          <AdSenseMultiplex />

          <div className="pt-4">
            <RelatedBlogPosts currentPost={post} />
          </div>

          <HomeToolsStrip />

          {isSensitive ? (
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
          ) : (
            <section className="rounded-xl border border-primary/20 bg-primary/5 p-6" aria-labelledby="blog-article-cta-title">
              <h2 id="blog-article-cta-title" className="text-xl font-semibold text-foreground">
                Quer aprofundar seus conhecimentos em {targetHub.label}?
              </h2>
              <p className="mt-2 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100">
                Confira nossa central temática com modelos práticos, análises de mercado e tutoriais passo a passo preparados pela equipe editorial do Applin.
              </p>
              <Link
                href={targetHub.path}
                className="mt-4 inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:bg-primary/90"
              >
                Explorar guias de {targetHub.label}
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </section>
          )}

          <MostReadArticlesSection currentSlug={post.slug} locale={post.locale} mostReadSlugs={mostReadSlugs} />

          <MostRecentArticlesSection excludeSlugs={excludedRecentSlugs} locale={post.locale} showAllLink={true} />

          <footer aria-label="Transparência editorial" className="mt-8 border-t border-zinc-200 dark:border-zinc-800 pt-6 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            <p className="font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">Nota de transparência editorial</p>
            <p>
              O Applin publica guias práticos, tutoriais e análises sobre processos seletivos, currículos ATS e mercado de trabalho com base em fontes oficiais e apuração técnica. Conheça nossa{" "}
              <Link href="/politica-editorial" className="font-medium underline underline-offset-2 text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white">
                Política Editorial
              </Link>, consulte nossa{" "}
              <Link href="/politica-de-correcoes" className="font-medium underline underline-offset-2 text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white">
                Política de Correções
              </Link>{" "}
              ou entre em contato com a equipe pelo canal de{" "}
              <Link href="/contato-redacao" className="font-medium underline underline-offset-2 text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white">
                Contato da Redação
              </Link>.
            </p>
          </footer>
        </div>
      </div>
    </article>

    <AdSenseSidebar />
  </div>
  );
}
