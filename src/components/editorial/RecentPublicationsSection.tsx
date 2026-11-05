import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "./ArticleCard";

export default function RecentPublicationsSection({ recent }: { recent: BlogRegistryPost[] }) {
  if (!recent.length) return null;
  return (
    <section id="publicacoes-recentes" aria-labelledby="recent-heading">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
        <h2 id="recent-heading" className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl">
          Publicações recentes
        </h2>
        <Link
          href="/blog/recentes"
          className="inline-flex min-h-[44px] items-center text-sm sm:text-base font-bold text-zinc-900 dark:text-zinc-100 transition-colors hover:text-emerald-800 dark:hover:text-emerald-400 hover:underline"
        >
          Ver todas as publicações recentes →
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {recent.map((article) => (
          <ArticleCard key={article.articleId} article={article} />
        ))}
      </div>
    </section>
  );
}
