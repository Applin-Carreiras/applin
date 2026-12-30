import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ArticleCard from "@/components/editorial/ArticleCard";
import type { BlogRegistryPost } from "@/lib/editorial/registry";

export interface EditorialClusterMeta {
  id: string;
  label: string;
  description?: string;
}

interface EditorialClusterSectionProps {
  category: EditorialClusterMeta;
  articles: readonly BlogRegistryPost[];
  viewAllHref?: string;
  totalCount?: number;
  isFirst?: boolean;
}

export default function EditorialClusterSection({
  category,
  articles,
  viewAllHref,
  totalCount: _totalCount,
  isFirst = false,
}: EditorialClusterSectionProps) {
  if (!articles || articles.length === 0) return null;

  const visibleArticles = articles.slice(0, 4);

  return (
    <section
      id={`cluster-${category.id}`}
      aria-labelledby={`cluster-heading-${category.id}`}
      className={`scroll-mt-20 my-8 sm:my-10 ${isFirst ? "pt-2" : "border-t border-zinc-200 dark:border-zinc-800 pt-7 sm:pt-8"}`}
    >
      {/* CABEÇALHO LIMPO E PADRONIZADO ESTILO INFOMONEY */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="inline-block h-5 w-1 rounded-xs bg-[#BA2221] shrink-0" aria-hidden="true" />
          <h2
            id={`cluster-heading-${category.id}`}
            className="font-heading text-xl sm:text-2xl font-bold tracking-tight text-[#0A2540] dark:text-zinc-50"
          >
            {category.label}
          </h2>
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors"
          >
            <span>Ver tudo em {category.label}</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* GRID PADRONIZADO DE 4 COLUNAS */}
      <div
        id={`cluster-grid-${category.id}`}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
      >
        {visibleArticles.map((article) => (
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
