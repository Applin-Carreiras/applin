import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
  category: string;
  categoryHref: string;
  /**
   * Mantido por compatibilidade de API. A trilha de raiz agora é unificada
   * (Início → categoria → título) para artigos e notícias, então este flag
   * não altera mais a sequência renderizada.
   */
  isNews?: boolean;
}

export default function BlogBreadcrumb({ title, category, categoryHref }: BlogBreadcrumbProps) {
  // Trilha unificada: Início → categoria → título.
  // Deve espelhar item a item o BreadcrumbList JSON-LD em StructuredData.tsx
  // (Início = raiz do site "/"; categoria = categoryHref; título = página atual).
  return (
    <nav className="mb-8 text-sm sm:text-base font-medium text-zinc-700 dark:text-zinc-300" aria-label="Breadcrumb">
      <Link href="/" className="blog-link font-semibold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 hover:decoration-zinc-900">
        Início
      </Link>
      <span className="mx-2 text-zinc-400 dark:text-zinc-500 font-normal" aria-hidden="true">/</span>
      <Link href={categoryHref} className="blog-link font-semibold text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4 decoration-zinc-300 dark:decoration-zinc-700 hover:decoration-zinc-900">
        {category}
      </Link>
      <span className="mx-2 text-zinc-400 dark:text-zinc-500 font-normal" aria-hidden="true">/</span>
      <span aria-current="page" className="text-zinc-950 dark:text-zinc-50 font-bold">
        {title}
      </span>
    </nav>
  );
}
