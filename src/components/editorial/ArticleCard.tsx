import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getPostKicker } from "@/lib/editorial/taxonomy";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface ArticleCardProps {
  article: BlogRegistryPost;
  showImage?: boolean;
  headingLevel?: "h2" | "h3";
}

function getCategoryLabel(category?: string, slug?: string): string {
  const normalized = `${category || ""} ${slug || ""}`.toLowerCase();

  if (normalized.includes("whatsapp")) return "WhatsApp";
  if (normalized.includes("50 anos") || normalized.includes("maturidade") || normalized.includes("40 anos")) {
    return "Maturidade 45+";
  }
  if (normalized.includes("autônomo") || normalized.includes("autonomo") || normalized.includes("bico")) {
    return "Autônomo";
  }
  if (normalized.includes("ats") || normalized.includes("gupy") || normalized.includes("modelo")) {
    return "Currículo ATS";
  }

  return category || "Carreira";
}

export default function ArticleCard({
  article,
  showImage = true,
  headingLevel = "h3",
}: ArticleCardProps) {
  const HeadingTag = headingLevel;
  const postUrl = getBlogPostUrl(article);
  const date = formatEditorialDate(article.updatedAt || article.publishedAt, "short");
  const readingTime = article.readingTime?.trim();
  const altText =
    article.media?.coverAlt ||
    (article.title ? `Ilustração do artigo: ${article.title}` : "Ilustração do artigo");

  const categoryLabel =
    (article.type === "news" ? getPostKicker(article) : undefined) ??
    getCategoryLabel(article.category, article.slug);

  return (
    <article className="group flex flex-row-reverse sm:flex-col items-start justify-between sm:justify-start gap-4 sm:gap-3 border-b border-zinc-100 dark:border-zinc-800/60 pb-5 sm:border-b-0 sm:pb-0 transition-colors">
      {/* Capa / Thumbnail do Artigo */}
      {showImage && article.media?.coverHorizontal && (
        <div className="relative shrink-0 overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-800 w-24 h-24 sm:w-full sm:h-auto sm:aspect-[40/21]">
          <Link href={postUrl} tabIndex={-1} aria-hidden="true" className="block h-full w-full">
            <Image
              src={article.media.coverHorizontal}
              alt={altText}
              width={640}
              height={336}
              placeholder="blur"
              blurDataURL={getBlurPlaceholder(article.media.blurDataURL)}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-102"
              sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
          </Link>
        </div>
      )}

      {/* Conteúdo textual editorial */}
      <div className="flex-1 min-w-0">
        {/* Metadados unificados em linha única e discreta */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-zinc-500 dark:text-zinc-400">
          <span className="font-semibold text-emerald-700 dark:text-emerald-400">
            {categoryLabel}
          </span>
          <span aria-hidden="true">•</span>
          {readingTime && (
            <>
              <span>{readingTime}</span>
              <span aria-hidden="true">•</span>
            </>
          )}
          {date && (
            <time dateTime={article.updatedAt || article.publishedAt}>
              {date}
            </time>
          )}
        </div>

        {/* Título Principal */}
        <HeadingTag className="mt-1.5 text-base sm:text-lg font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">
          <Link
            href={postUrl}
            className="hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white line-clamp-2"
            aria-label={`Ler guia: ${article.title}`}
          >
            {article.title}
          </Link>
        </HeadingTag>

        {/* Resumo do Artigo (visível a partir de sm: para manter o mobile ultra escaneável) */}
        {article.excerpt && (
          <p className="mt-2 hidden sm:line-clamp-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {article.excerpt}
          </p>
        )}
      </div>
    </article>
  );
}
