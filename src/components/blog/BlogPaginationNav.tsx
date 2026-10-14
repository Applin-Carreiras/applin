import Link from "next/link";

interface BlogPaginationNavProps {
  currentPage: number;
  totalPages: number;
  basePath: string;
  ariaLabel?: string;
}

export default function BlogPaginationNav({
  currentPage,
  totalPages,
  basePath,
  ariaLabel = "Navegação de páginas do arquivo",
}: BlogPaginationNavProps) {
  if (totalPages <= 1) return null;

  function getPageHref(page: number): string {
    return page === 1 ? basePath : `${basePath}/page/${page}`;
  }

  // Gera lista de páginas para exibição
  const pages: number[] = [];
  for (let i = 1; i <= totalPages; i++) {
    pages.push(i);
  }

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-12 flex items-center justify-center gap-2 border-t border-border pt-8"
    >
      {currentPage > 1 ? (
        <Link
          href={getPageHref(currentPage - 1)}
          rel="prev"
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          ← Anterior
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-muted px-3 text-sm font-medium text-muted-foreground opacity-50 cursor-not-allowed"
        >
          ← Anterior
        </span>
      )}

      <div className="flex items-center gap-1">
        {pages.map((p) => {
          const isCurrent = p === currentPage;
          return isCurrent ? (
            <span
              key={p}
              aria-current="page"
              className="inline-flex h-9 w-9 items-center justify-center rounded-md bg-primary text-sm font-semibold text-primary-foreground shadow-sm"
            >
              {p}
            </span>
          ) : (
            <Link
              key={p}
              href={getPageHref(p)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-input bg-background text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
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
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-background px-3 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
        >
          Próximo →
        </Link>
      ) : (
        <span
          aria-disabled="true"
          className="inline-flex h-9 items-center justify-center rounded-md border border-input bg-muted px-3 text-sm font-medium text-muted-foreground opacity-50 cursor-not-allowed"
        >
          Próximo →
        </span>
      )}
    </nav>
  );
}
