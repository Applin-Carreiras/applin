import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
  category: string;
  categoryHref: string;
  /**
   * Mantido por compatibilidade de API. A trilha de raiz agora é unificada
   * (Início → categoria) visualmente nos artigos, mantendo o título completo
   * no BreadcrumbList JSON-LD em StructuredData.tsx.
   */
  isNews?: boolean;
  /**
   * Quando true, exibe também o título atual truncado na mesma linha.
   * Por padrão é false para evitar repetir o H1 inteiro logo acima da manchete.
   */
  showCurrentTitle?: boolean;
}

export default function BlogBreadcrumb({
  title,
  category,
  categoryHref,
  showCurrentTitle = false,
}: BlogBreadcrumbProps) {
  return (
    <nav
      className="mb-1.5 sm:mb-2 flex items-center gap-1.5 overflow-hidden whitespace-nowrap text-sm font-medium text-zinc-600 dark:text-zinc-400"
      aria-label="Breadcrumb"
    >
      <Link
        href="/"
        className="inline-flex min-h-[36px] shrink-0 items-center py-1 font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#0A2540] dark:hover:text-white hover:underline underline-offset-4"
      >
        Início
      </Link>
      <span className="shrink-0 px-0.5 text-zinc-400 dark:text-zinc-500 font-normal select-none" aria-hidden="true">/</span>
      <Link
        href={categoryHref}
        className="inline-flex min-h-[36px] shrink-0 items-center py-1 font-semibold text-[#0A2540] dark:text-zinc-200 hover:text-[#BA2221] dark:hover:text-red-400 hover:underline underline-offset-4"
      >
        {category}
      </Link>
      {showCurrentTitle && (
        <>
          <span className="shrink-0 px-0.5 text-zinc-400 dark:text-zinc-500 font-normal select-none" aria-hidden="true">/</span>
          <span aria-current="page" className="truncate text-zinc-900 dark:text-zinc-100 font-semibold">
            {title}
          </span>
        </>
      )}
    </nav>
  );
}
