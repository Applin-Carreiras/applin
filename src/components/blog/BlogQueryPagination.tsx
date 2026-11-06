import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface BlogQueryPaginationProps {
  currentPage: number;
  totalPages: number;
  currentCategory?: string;
  currentSort?: string;
  basePath?: string;
  ariaLabel?: string;
}

export default function BlogQueryPagination({
  currentPage,
  totalPages,
  currentCategory,
  currentSort,
  basePath = "/blog",
  ariaLabel = "Navegação entre páginas de artigos",
}: BlogQueryPaginationProps) {
  if (totalPages <= 1) return null;

  function buildPageHref(page: number): string {
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== "todos") {
      params.set("categoria", currentCategory);
    }
    if (currentSort && currentSort !== "recentes") {
      params.set("ordem", currentSort);
    }
    if (page > 1) {
      params.set("pagina", String(page));
    }
    const query = params.toString();
    const cleanBase = basePath.endsWith("/") && basePath.length > 1 ? basePath.slice(0, -1) : basePath;
    const pathWithQuery = query ? `${cleanBase}?${query}` : cleanBase;
    return `${pathWithQuery}#feed-artigos`;
  }

  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-10 sm:mt-12 flex flex-wrap items-center justify-center gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-8"
    >
      {/* Botão Anterior */}
      {currentPage > 1 ? (
        <Link
          href={buildPageHref(currentPage - 1)}
          rel="prev"
          scroll={true}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer shadow-xs"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          <span>Anterior</span>
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/40 px-4 py-2.5 text-base font-medium text-zinc-400 dark:text-zinc-600 cursor-not-allowed select-none"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          <span>Anterior</span>
        </span>
      )}

      {/* Números das páginas */}
      <div className="flex flex-wrap items-center gap-1.5">
        {pages.map((p) => {
          const isCurrent = p === currentPage;
          return isCurrent ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl bg-zinc-900 dark:bg-white text-base font-bold text-white dark:text-zinc-950 shadow-sm"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={buildPageHref(p)}
              scroll={true}
              className="inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer shadow-xs"
            >
              {p}
            </Link>
          );
        })}
      </div>

      {/* Botão Próxima */}
      {currentPage < totalPages ? (
        <Link
          href={buildPageHref(currentPage + 1)}
          rel="next"
          scroll={true}
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2.5 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer shadow-xs"
        >
          <span>Próxima</span>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/40 px-4 py-2.5 text-base font-medium text-zinc-400 dark:text-zinc-600 cursor-not-allowed select-none"
        >
          <span>Próxima</span>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
    </nav>
  );
}
