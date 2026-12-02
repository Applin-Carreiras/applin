"use client";

import Link from "next/link";
import type { SearchResult } from "@/lib/editorial/searchArticles";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getPostKicker } from "@/lib/editorial/taxonomy";

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  onSelect?: () => void;
}

export default function SearchResults({ results, query, onSelect }: SearchResultsProps) {
  if (query.trim().length < 2) {
    return (
      <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400" aria-live="polite">
        Digite pelo menos dois caracteres para pesquisar.
      </p>
    );
  }

  return (
    <div className="mt-4" aria-live="polite" aria-atomic="true">
      {results.length === 0 ? (
        <p className="py-4 text-base text-zinc-700 dark:text-zinc-300">
          Nenhum artigo encontrado para &apos;{query}&apos;.
        </p>
      ) : (
        <>
          <p className="mb-3 text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400">
            {results.length} resultado{results.length === 1 ? "" : "s"} encontrado{results.length === 1 ? "" : "s"}
          </p>
          <ul className="max-h-[60vh] divide-y divide-zinc-200 dark:divide-zinc-800 overflow-y-auto">
            {results.map(({ article }) => (
              <li key={`${article.articleId}-${article.locale}`}>
                <Link
                  href={getBlogPostUrl(article)}
                  onClick={onSelect}
                  className="group block min-h-[48px] py-3.5 px-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/60 focus-visible:outline-2 focus-visible:outline-zinc-900 transition-colors"
                >
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {getPostKicker(article)}
                  </span>
                  <h3 className="mt-1 text-lg sm:text-xl font-bold leading-snug text-zinc-900 dark:text-zinc-100 group-hover:underline">
                    {article.title}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                    {article.excerpt}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
