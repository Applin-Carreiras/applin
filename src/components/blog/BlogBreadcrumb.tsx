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
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      <Link href="/" className="blog-link">
        Início
      </Link>
      <span className="mx-2">/</span>
      <Link href={categoryHref} className="blog-link">
        {category}
      </Link>
      <span className="mx-2">/</span>
      <span aria-current="page" className="text-foreground">
        {title}
      </span>
    </nav>
  );
}
