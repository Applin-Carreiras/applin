import Link from "next/link";

interface BlogBreadcrumbProps {
  title: string;
  category: string;
  categoryHref: string;
  /** When true (news articles), suppresses the hardcoded "Blog" root link */
  isNews?: boolean;
}

export default function BlogBreadcrumb({ title, category, categoryHref, isNews = false }: BlogBreadcrumbProps) {
  return (
    <nav className="mb-8 text-sm text-muted-foreground" aria-label="Breadcrumb">
      {!isNews && (
        <>
          <Link href="/blog" className="blog-link">
            Blog
          </Link>
          <span className="mx-2">/</span>
        </>
      )}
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
