import Link from "next/link";

interface BlogPaginationNavProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  ariaLabel?: string;
  pageParam?: string;
}

export default function BlogPaginationNav({
  currentPage,
  totalPages,
  basePath,
  ariaLabel = "Navegação de páginas do arquivo",
  pageParam,
}: BlogPaginationNavProps) {
  if (totalPages <= 1) return null;

  function getPageHref(page: number): string {
    if (page === 1) return basePath;
    return pageParam ? `${basePath}?${pageParam}=${page}` : `${basePath}/page/${page}`;
  }

  // Gera lista de páginas para exibição
  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-12 flex flex-wrap items-center justify-center gap-2 border-t border-zinc-200 dark:border-zinc-800 pt-8"
    >
      {currentPage > 1 ? (
        <Link
          href={getPageHref(currentPage - 1)}
          rel="prev"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
        >
          ← Anterior
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/40 px-4 py-2 text-base font-medium text-zinc-400 dark:text-zinc-600 cursor-not-allowed select-none"
        >
          ← Anterior
        </span>
      )}

      <div className="flex flex-wrap items-center gap-1.5">
        {pages.map((p) => {
          const isCurrent = p === currentPage;
          return isCurrent ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg bg-zinc-900 dark:bg-white text-base font-bold text-white dark:text-zinc-950 shadow-sm"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={getPageHref(p)}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
            >
              {p}
            </Link>
          );
        })}
      </div>

      {currentPage < totalPages ? (
        <Link
          href={getPageHref(currentPage + 1)}
          rel="next"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-4 py-2 text-base font-semibold text-zinc-900 dark:text-zinc-100 transition-colors hover:bg-zinc-100 dark:hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
        >
          Próximo →
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/60 dark:bg-zinc-900/40 px-4 py-2 text-base font-medium text-zinc-400 dark:text-zinc-600 cursor-not-allowed select-none"
        >
          Próximo →
        </span>
      )}
    </nav>
  );
}
