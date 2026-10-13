import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "./ArticleCard";

export default function RecentPublicationsSection({ recent }: { recent: BlogRegistryPost[] }) {
  if (!recent.length) return null;
  return (
    <section id="publicacoes-recentes" aria-labelledby="recent-heading">
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-2">
        <h2 id="recent-heading" className="text-2xl font-black sm:text-3xl">
          Publicações recentes
        </h2>
        <Link
          href="/blog/recentes"
          className="text-sm font-semibold text-primary transition-colors hover:underline"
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
