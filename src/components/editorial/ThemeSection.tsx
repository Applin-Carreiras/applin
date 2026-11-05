import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "./ArticleCard";

interface ThemeSectionProps {
  title: string;
  anchorId: string;
  articles: BlogRegistryPost[];
}

export default function ThemeSection({ title, anchorId, articles }: ThemeSectionProps) {
  if (!articles.length) return null;
  const hubHref = `/blog/${anchorId}`;

  return (
    <section id={anchorId} aria-labelledby={`${anchorId}-heading`} className="scroll-mt-24">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-zinc-200 dark:border-zinc-800 pb-3">
        <h2 id={`${anchorId}-heading`} className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          <Link href={hubHref} className="transition-colors hover:text-emerald-800 dark:hover:text-emerald-400">
            {title}
          </Link>
        </h2>
        <Link
          href={hubHref}
          className="inline-flex min-h-[44px] items-center text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 transition-colors hover:text-emerald-800 dark:hover:text-emerald-400 hover:underline"
        >
          Ver todos os artigos de {title} →
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {articles.map((article) => (
          <ArticleCard key={article.articleId} article={article} />
        ))}
      </div>
    </section>
  );
}
