import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

interface ArticleCardProps {
  article: BlogRegistryPost;
  showImage?: boolean;
  headingLevel?: "h2" | "h3";
}

function getCategoryBadgeStyle(category?: string, slug?: string): { label: string; className: string } {
  const normalized = `${category || ""} ${slug || ""}`.toLowerCase();

  if (normalized.includes("whatsapp")) {
    return {
      label: "WhatsApp",
      className:
        "bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800",
    };
  }

  if (normalized.includes("50 anos") || normalized.includes("maturidade") || normalized.includes("40 anos")) {
    return {
      label: "Maturidade 45+",
      className:
        "bg-purple-50 text-purple-800 border-purple-200 dark:bg-purple-950/60 dark:text-purple-300 dark:border-purple-800",
    };
  }

  if (normalized.includes("autônomo") || normalized.includes("autonomo") || normalized.includes("bico")) {
    return {
      label: "Autônomo",
      className:
        "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800",
    };
  }

  if (normalized.includes("ats") || normalized.includes("gupy") || normalized.includes("modelo")) {
    return {
      label: "Currículo ATS",
      className:
        "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800",
    };
  }

  return {
    label: category || "Guia Prático",
    className:
      "bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700",
  };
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

  const badge = getCategoryBadgeStyle(article.category, article.slug);

  return (
    <article className="group flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs hover:shadow-md transition-all duration-200 hover:border-zinc-300 dark:hover:border-zinc-700">
      <div>
        {/* Capa do Artigo com aspect ratio 16:9 / 40:21 */}
        {showImage && article.media?.coverHorizontal && (
          <div className="relative aspect-[40/21] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
            <Link href={postUrl} tabIndex={-1} aria-hidden="true">
              <Image
                src={article.media.coverHorizontal}
                alt={altText}
                width={640}
                height={336}
                placeholder="blur"
                blurDataURL={getBlurPlaceholder(article.media.blurDataURL)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
                sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
              />
            </Link>
          </div>
        )}

        {/* Conteúdo textual com tipografia WCAG AAA */}
        <div className="p-5 sm:p-6">
          {/* Header do Card com Badge e Tempo de Leitura */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-bold tracking-wide ${badge.className}`}
            >
              {badge.label}
            </span>

            {readingTime && (
              <span className="inline-flex items-center gap-1 font-medium text-zinc-500 dark:text-zinc-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{readingTime}</span>
              </span>
            )}
          </div>

          {/* Título Principal */}
          <HeadingTag className="mt-3 text-lg sm:text-xl font-bold leading-snug tracking-tight text-zinc-900 dark:text-zinc-50">
            <Link
              href={postUrl}
              className="hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white line-clamp-2"
            >
              {article.title}
            </Link>
          </HeadingTag>

          {/* Resumo do Artigo */}
          {article.excerpt && (
            <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {article.excerpt}
            </p>
          )}
        </div>
      </div>

      {/* Rodapé do Card com Data e CTA explícito Ler -> */}
      <div className="flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/80 px-5 sm:px-6 py-3.5 text-xs">
        <div className="text-zinc-500 dark:text-zinc-400 font-medium">
          {date ? (
            <time dateTime={article.updatedAt || article.publishedAt}>
              {date}
            </time>
          ) : (
            <span>Guia prático</span>
          )}
        </div>

        <Link
          href={postUrl}
          className="inline-flex min-h-[44px] items-center gap-1 font-bold text-zinc-900 dark:text-zinc-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer focus-visible:outline-2"
          aria-label={`Ler artigo completo: ${article.title}`}
        >
          <span>Ler</span>
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
