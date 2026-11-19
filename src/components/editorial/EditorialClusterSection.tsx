import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ArticleCard from "@/components/editorial/ArticleCard";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import type { CategoryFilterItem } from "@/lib/editorial/categories";

interface EditorialClusterSectionProps {
  category: CategoryFilterItem;
  articles: readonly BlogRegistryPost[];
  viewAllHref: string;
  totalCount?: number;
  isFirst?: boolean;
}

export default function EditorialClusterSection({
  category,
  articles,
  viewAllHref,
  totalCount,
  isFirst = false,
}: EditorialClusterSectionProps) {
  if (!articles || articles.length === 0) return null;

  return (
    <section
      id={`cluster-${category.id}`}
      aria-labelledby={`cluster-heading-${category.id}`}
      className={`scroll-mt-20 my-10 sm:my-14 ${isFirst ? "pt-2" : "border-t border-zinc-100 dark:border-zinc-800/50 pt-8 sm:pt-10"}`}
    >
      {/* CABEÇALHO DO CLUSTER TEMÁTICO (LIMPO, SEM LINHAS EXCESSIVAS) */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block h-3 w-1.5 rounded-xs bg-[#BA2221]" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Tema Editorial
            </span>
            {typeof totalCount === "number" && totalCount > 0 && (
              <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:text-zinc-300">
                {totalCount} {totalCount === 1 ? "guia" : "guias"}
              </span>
            )}
          </div>
          <h2
            id={`cluster-heading-${category.id}`}
            className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            <Link
              href={viewAllHref}
              className="transition-colors hover:text-[#BA2221] dark:hover:text-[#BA2221]"
            >
              {category.label}
            </Link>
          </h2>
          {category.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
              {category.description}
            </p>
          )}
        </div>

        <Link
          href={viewAllHref}
          className="group inline-flex items-center gap-1.5 text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 transition-colors hover:text-[#BA2221] dark:hover:text-[#BA2221] shrink-0"
        >
          <span>Ver todos de {category.label}</span>
          <ArrowRight
            className="h-4 w-4 transition-transform group-hover:translate-x-1 text-[#BA2221]"
            aria-hidden="true"
          />
        </Link>
      </div>

      {/* GRID DE ARTIGOS DO CLUSTER */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
        {articles.map((article) => (
          <ArticleCard
            key={article.articleId || article.slug}
            article={article}
            headingLevel="h3"
          />
        ))}
      </div>
    </section>
  );
}
