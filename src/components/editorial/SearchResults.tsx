"use client";

import Link from "next/link";
import { AlertCircle, RefreshCw } from "lucide-react";
import type { SearchResult } from "@/lib/editorial/searchArticles";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getPostKicker } from "@/lib/editorial/taxonomy";

interface SearchResultsProps {
  results: SearchResult[];
  query: string;
  loading?: boolean;
  error?: boolean;
  onRetry?: () => void;
  onClearQuery?: () => void;
  onSelect?: () => void;
}

const RECOVERY_LINKS = [
  { label: "Currículo pelo WhatsApp", href: "/blog/como-enviar-curriculo-pelo-whatsapp" },
  { label: "Gerador de Currículo Grátis", href: "/ferramentas/gerador-curriculo-ats" },
  { label: "Calculadora de Seguro-Desemprego", href: "/ferramentas/calculadora-seguro-desemprego" },
  { label: "Consultar Código CBO", href: "/ferramentas/consulta-cbo" },
] as const;

export default function SearchResults({
  results,
  query,
  loading = false,
  error = false,
  onRetry,
  onClearQuery,
  onSelect,
}: SearchResultsProps) {
  const trimmed = query.trim();

  if (error) {
    const fullSearchHref = trimmed
      ? `/busca?q=${encodeURIComponent(trimmed)}`
      : "/busca";
    return (
      <div
        role="alert"
        className="mt-4 rounded-xl border border-red-200 bg-red-50 dark:border-red-900/50 dark:bg-red-950/40 p-4 space-y-3"
      >
        <div className="flex items-start gap-2.5 text-red-950 dark:text-red-100">
          <AlertCircle className="h-5 w-5 text-[#BA2221] shrink-0 mt-0.5" aria-hidden="true" />
          <p className="text-sm leading-relaxed">
            Não foi possível carregar a busca instantânea agora. Verifique sua conexão e tente novamente.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0A2540] px-4 py-2 text-sm font-semibold text-white hover:bg-[#061526] transition-colors cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
          )}
          <Link
            href={fullSearchHref}
            onClick={onSelect}
            className="inline-flex min-h-[44px] items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0A2540] hover:bg-slate-50 transition-colors"
          >
            {trimmed ? `Abrir busca completa por "${trimmed}"` : "Abrir página de busca"}
          </Link>
        </div>
      </div>
    );
  }

  if (trimmed.length < 2) {
    return (
      <p className="mt-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400" aria-live="polite">
        Digite pelo menos dois caracteres para pesquisar.
      </p>
    );
  }

  if (loading) {
    return (
      <p className="mt-4 py-4 text-sm sm:text-base text-zinc-600 dark:text-zinc-400" aria-live="polite">
        Carregando acervo de artigos...
      </p>
    );
  }

  return (
    <div className="mt-4" aria-live="polite" aria-atomic="true">
      {results.length === 0 ? (
        <div className="py-4 space-y-4">
          <p className="text-base font-medium text-zinc-800 dark:text-zinc-200">
            Nenhum artigo encontrado para &apos;{trimmed}&apos;.
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Tente palavras mais simples ou acesse diretamente um dos temas mais procurados:
          </p>
          <div className="flex flex-wrap gap-2">
            {RECOVERY_LINKS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={onSelect}
                className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0A2540] dark:text-zinc-100 hover:bg-[#0A2540] hover:text-white transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </div>
          {onClearQuery && (
            <button
              type="button"
              onClick={onClearQuery}
              className="inline-flex min-h-[44px] items-center rounded-lg border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Limpar busca
            </button>
          )}
        </div>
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
