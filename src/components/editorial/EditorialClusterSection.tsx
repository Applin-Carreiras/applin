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
      className={`scroll-mt-20 my-10 sm:my-12 ${isFirst ? "pt-2" : "border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10"}`}
    >
      {/* CABEÇALHO DO CLUSTER TEMÁTICO (ENXUTO ESTILO INFOMONEY) */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="inline-block h-3 w-1.5 rounded-xs bg-[#BA2221]" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Pilar Editorial
            </span>
          </div>
          <h2
            id={`cluster-heading-${category.id}`}
            className="font-serif text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-950 dark:text-zinc-50"
          >
            {category.label}
          </h2>
          {category.description && (
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
              {category.description}
            </p>
          )}
        </div>

        {viewAllHref && (
          <Link
            href={viewAllHref}
            className="inline-flex min-h-[40px] shrink-0 items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0A2540] dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors"
          >
            <span>Ver tudo em {category.label}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      {/* GRID DE ARTIGOS DO CLUSTER (APENAS AS 4 PAUTAS PRINCIPAIS) */}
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
