import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogAuthorUrl, getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface ArticleCardProps {
  article: BlogRegistryPost;
  showImage?: boolean;
  headingLevel?: "h2" | "h3";
}

const CONTENT_TYPE_LABELS: Record<NonNullable<BlogRegistryPost["type"]>, string> = {
  news: "Notícia",
  guide: "Guia",
  article: "Artigo",
};

export default function ArticleCard({
  article,
  showImage = true,
  headingLevel = "h3",
}: ArticleCardProps) {
  const HeadingTag = headingLevel;
  const date = formatEditorialDate(article.updatedAt || article.publishedAt, "long");
  const typeLabel = CONTENT_TYPE_LABELS[article.type ?? "article"];
  const readingTime = article.readingTime?.trim();
  const altText =
    article.media?.coverAlt ||
    (article.title ? `Ilustração do artigo: ${article.title}` : "Ilustração do artigo");

  return (
    <article className="h-full overflow-hidden rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-[var(--editorial-surface)]">
      {showImage && article.media?.coverHorizontal && (
        <Image
          src={article.media.coverHorizontal}
          alt={altText}
          width={640}
          height={336}
          placeholder="blur"
          blurDataURL={getBlurPlaceholder(article.media.blurDataURL)}
          className="aspect-[40/21] w-full object-cover"
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        />
      )}
      <div className="p-5">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
          <span className="inline-flex items-center rounded-full bg-[var(--editorial-cta-bg)] px-2 py-0.5 font-bold uppercase tracking-wide text-[var(--editorial-cta-text)]">
            {typeLabel}
          </span>
          {readingTime && (
            <span className="font-medium text-gray-800 dark:text-gray-200">
              {readingTime} de leitura
            </span>
          )}
        </div>
        <p className="mt-3 text-sm font-bold text-gray-800 dark:text-gray-200">
          {article.category}
        </p>
        <HeadingTag className="mt-2 text-xl font-bold leading-tight">
          <Link
            href={getBlogPostUrl(article)}
            className="hover:underline focus-visible:outline-2"
          >
            {article.title}
          </Link>
        </HeadingTag>
        <p className="mt-3 line-clamp-3 text-sm leading-6 text-gray-800 dark:text-gray-200">
          {article.excerpt}
        </p>
        <p className="mt-4 text-xs font-medium text-gray-700 dark:text-gray-300">
          Por{" "}
          <Link
            href={getBlogAuthorUrl(article.authorName)}
            className="hover:text-primary hover:underline"
          >
            {article.authorName}
          </Link>
          {date ? " · " : ""}
          {date && <time dateTime={article.updatedAt || article.publishedAt}>{date}</time>}
        </p>
      </div>
    </article>
  );
}
