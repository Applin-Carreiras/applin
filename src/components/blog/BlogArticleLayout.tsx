import {
  Children,
  cloneElement,
  isValidElement,
  type ComponentType,
  type ReactElement,
  type ReactNode,
} from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { BlogPost, BlogPostSlug, BlogLocale, BlogSource } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogAuthorUrl, getBlogBreadcrumb } from "@/lib/seo/blog";
import { formatBlogDate } from "@/lib/seo/date";
import { resolveAuthorEntity } from "@/lib/editorial/authors";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import BlogAuthorCard from "@/components/blog/BlogAuthorCard";
import BlogBreadcrumb from "@/components/blog/BlogBreadcrumb";
import BlogShareBar from "@/components/blog/BlogShareBar";
import BlogTableOfContents, { type TocItem } from "@/components/blog/BlogTableOfContents";
import RelatedBlogPosts from "@/components/blog/RelatedBlogPosts";
import BlogTopicTags from "@/components/blog/BlogTopicTags";
import { getBlogArticleToc } from "@/lib/editorial/blogToc";
import { getBlogHubForCluster } from "@/lib/editorial/hubs";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";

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
    <section className="border-t border-border pt-8" aria-labelledby="blog-sources-title">
      <h2 id="blog-sources-title" className="text-2xl font-semibold text-foreground">
        {labels.sources}
      </h2>
      <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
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
              <a href={href} target="_blank" rel="noopener noreferrer" className="blog-link font-medium">
                {displayTitle}
              </a>
              {displayPublisher && <span> — {displayPublisher}</span>}
              {source.accessedAt && (
                <span>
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

export default function BlogArticleLayout({ post, Content, tocItems: customTocItems }: BlogArticleLayoutProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[post.locale];
  const breadcrumb = getBlogBreadcrumb(post);
  const tocItems = customTocItems ?? getBlogArticleToc(post.articleId);
  const isSensitive = isSensitiveTopic(post);
  const targetHub = getBlogHubForCluster(post.cluster);

  const reviewerEntity = post.reviewerName
    ? resolveAuthorEntity(post.reviewerName)
    : (post.authorName === "Genildo Burgos"
        ? resolveAuthorEntity("Paula Andreza")
        : resolveAuthorEntity("Genildo Burgos"));

  const reviewDate =
    post.lastReviewedAt ||
    post.reviewedAt ||
    post.updatedAt ||
    post.publishedAt ||
    "2026-10-21T00:00:00.000Z";

  return (
    <article className="blog-layout mx-auto my-6 max-w-6xl px-6 pb-12 pt-8 md:my-10 md:pb-20 md:pt-14">
      <BlogBreadcrumb title={post.title} category={breadcrumb.label} categoryHref={breadcrumb.href} isNews={post.type === "news"} />

      {/* ARTICLE HEADER */}
      <header className="mt-8 space-y-5 border-b border-border pb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl leading-tight">
          {post.title}
        </h1>

        <p className="w-full text-lg leading-[1.75] text-gray-800 dark:text-gray-200 md:text-xl font-normal max-w-[68ch]">
          {post.heroAnswer}
        </p>

        <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <BlogAuthorCard authorName={post.authorName} locale={post.locale} compact />
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-medium text-gray-700 dark:text-gray-300">
              {post.publishedAt && (
                <span>{labels.publishedAt} <time dateTime={post.publishedAt}>{formatBlogDate(post.publishedAt, post.locale)}</time></span>
              )}
              {post.publishedAt && <span aria-hidden="true">·</span>}
              <span>{labels.updatedAt} <time dateTime={post.updatedAt}>{formatBlogDate(post.updatedAt, post.locale)}</time></span>
              {reviewerEntity?.name && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>
                    Revisado por{" "}
                    <Link
                      href={getBlogAuthorUrl(reviewerEntity.name)}
                      className="font-medium text-foreground hover:underline"
                    >
                      {reviewerEntity.name}
                    </Link>
                    {reviewDate && (
                      <span className="text-gray-600 dark:text-gray-400">
                        {" "}(em <time dateTime={reviewDate}>{formatBlogDate(reviewDate, post.locale)}</time>)
                      </span>
                    )}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>{post.readingTime} de leitura</span>
            </div>
          </div>
          <div className="sm:pr-3">
            <BlogShareBar title={post.title} locale={post.locale} compact />
          </div>
        </div>
      </header>

      {/* ARTICLE LAYOUT GRID */}
      <div className="mt-8 lg:grid lg:grid-cols-[minmax(0,1fr)_240px] lg:gap-16">
        <div className="flex flex-col gap-8 sm:gap-10 max-w-3xl">
          {/* KeyTakeaways: order-1 on mobile (< sm), order-2 on desktop (>= sm) */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <section
              className="order-1 sm:order-2 rounded-xl border border-border/80 bg-muted/30 p-5 sm:p-6 max-w-[68ch]"
              aria-labelledby="key-takeaways-title"
            >
              <h2 id="key-takeaways-title" className="text-base sm:text-lg font-semibold text-foreground">
                {labels.keyTakeaways}
              </h2>
              <ul className="mt-4 list-disc space-y-2 pl-5 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
                {post.keyTakeaways.map((takeaway) => (
                  <li key={takeaway}>{takeaway}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Cover Image: order-2 on mobile (< sm), order-1 on desktop (>= sm) */}
          <BlogArticleCover
            media={post.media}
            title={post.title}
            className="order-2 sm:order-1"
          />

          {/* Mobile TOC: order-3 on mobile (< sm), hidden on desktop (>= lg) */}
          <div className="order-3 block lg:hidden">
            <BlogTableOfContents items={tocItems} collapsible />
          </div>

          {/* Article Main Prose Content: 18px base (text-lg), leading 1.75, measure < 68ch */}
          <div className="order-4 prose prose-neutral dark:prose-invert max-w-[68ch] text-lg leading-[1.75] text-gray-800 dark:text-gray-200 prose-headings:font-semibold prose-h2:mt-14 prose-h2:border-t prose-h2:border-border prose-h2:pt-10 prose-p:text-lg prose-p:leading-[1.75] prose-p:text-gray-800 dark:prose-p:text-gray-200 prose-li:text-lg prose-li:leading-[1.75] prose-li:text-gray-800 dark:prose-li:text-gray-200">
            <BlogArticleContent Content={Content} />
          </div>

          {post.faq && post.faq.length > 0 && (
            <section className="order-5 space-y-5 border-t border-border pt-10 max-w-[68ch]" aria-labelledby="blog-faq-title">
              <h2 id="blog-faq-title" className="text-2xl font-semibold text-foreground">
                {labels.faq}
              </h2>
              <div className="mt-6 space-y-6">
                {post.faq.map((item) => (
                  <div key={item.question}>
                    <h3 className="text-lg font-medium text-foreground">{item.question}</h3>
                    <p className="mt-2 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">{item.answer}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="order-6 space-y-8 sm:space-y-10">
            <BlogArticleSources sources={post.sources} locale={post.locale} />

            <BlogAuthorCard authorName={post.authorName} locale={post.locale} />

            <BlogTopicTags tags={post.tags} />

            <div className="pt-4">
              <RelatedBlogPosts currentPost={post} />
            </div>

            {isSensitive ? (
              <section className="rounded-xl border border-border/80 bg-muted/30 p-6" aria-labelledby="blog-article-support-title">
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
                    <p className="mt-2 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
                      Situações delicadas no ambiente profissional exigem respeito, escuta e suporte especializado. Se você estiver enfrentando sobrecarga extrema, sofrimento psicológico ou violações de direitos, priorize sua saúde e procure auxílio médico, canais de apoio emocional (como o CVV pelo telefone 188) ou orientação especializada.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                      <Link
                        href="/blog/carreira"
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
                <p className="mt-2 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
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

            <LeadCaptureCard
              variant={post.type === "news" ? "quick_alert" : "resume_kit"}
              sourceSlug={post.slug}
              sourceCategory={breadcrumb.label}
            />

            <footer aria-label="Transparência editorial" className="mt-8 border-t border-border/60 pt-6 text-xs leading-relaxed text-muted-foreground max-w-[68ch]">
              <p className="font-semibold text-foreground mb-1">Nota de transparência editorial</p>
              <p>
                O Applin publica guias práticos, tutoriais e análises sobre processos seletivos, currículos ATS e mercado de trabalho com base em fontes oficiais e apuração técnica. Conheça nossa{" "}
                <Link href="/politica-editorial" className="underline underline-offset-2 hover:text-foreground">
                  Política Editorial
                </Link>, consulte nossa{" "}
                <Link href="/politica-de-correcoes" className="underline underline-offset-2 hover:text-foreground">
                  Política de Correções
                </Link>{" "}
                ou entre em contato com a equipe pelo canal de{" "}
                <Link href="/contato-redacao" className="underline underline-offset-2 hover:text-foreground">
                  Contato da Redação
                </Link>.
              </p>
            </footer>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-24 space-y-6">
            <BlogTableOfContents items={tocItems} />
          </div>
        </aside>
      </div>
    </article>
  );
}
