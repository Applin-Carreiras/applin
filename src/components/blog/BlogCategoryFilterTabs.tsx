"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";

export interface CategoryFilterItem {
  id: string;
  label: string;
  description: string;
  queryValue: string;
  aliases: readonly string[];
}

export const BLOG_CATEGORY_FILTERS: readonly CategoryFilterItem[] = [
  {
    id: "todos",
    label: "Todos",
    description: "Todos os guias e modelos do acervo",
    queryValue: "",
    aliases: ["todos"],
  },
  {
    id: "oficios-praticos",
    label: "Ofícios Práticos",
    description: "Portaria, Manutenção, Cuidadores, Motoristas e Serviços Gerais",
    queryValue: "oficios-praticos",
    aliases: ["profissoes", "operacional", "oficios", "oficios-praticos"],
  },
  {
    id: "maturidade-45",
    label: "Maturidade 45+",
    description: "Superação do etarismo, currículo para carreira longa e retorno",
    queryValue: "maturidade-45",
    aliases: ["carreira", "mercado-de-trabalho", "50-mais", "profissionais-50-plus", "maturidade-45"],
  },
  {
    id: "trabalho-informal",
    label: "Trabalho Informal & Bicos",
    description: "Tradução de bicos e autônomo em experiência valorizada (MEI para CLT)",
    queryValue: "trabalho-informal",
    aliases: ["bicos", "autonomo", "experiencia-informal-autonomo", "trabalho-informal"],
  },
  {
    id: "whatsapp-abordagem",
    label: "WhatsApp & Abordagem",
    description: "Mensagens prontas para copiar e envio direto no celular",
    queryValue: "whatsapp-abordagem",
    aliases: ["curriculo", "emprego", "whatsapp", "mensagens", "whatsapp-abordagem"],
  },
];

export function normalizeCategoryQuery(query?: string | null): string {
  if (!query) return "todos";
  const clean = query.trim().toLowerCase();
  for (const filter of BLOG_CATEGORY_FILTERS) {
    if (filter.id === clean || filter.queryValue === clean || filter.aliases.includes(clean)) {
      return filter.id;
    }
  }
  return "todos";
}

interface BlogCategoryFilterTabsProps {
  initialCategory?: string;
  articleCounts?: Record<string, number>;
}

export default function BlogCategoryFilterTabs({
  initialCategory,
  articleCounts,
}: BlogCategoryFilterTabsProps) {
  const searchParams = useSearchParams();
  const currentQuery = searchParams.get("categoria");
  const activeCategoryId = normalizeCategoryQuery(currentQuery || initialCategory);

  return (
    <nav
      aria-label="Filtrar artigos por categoria"
      className="w-full my-6"
    >
      <div
        role="tablist"
        aria-orientation="horizontal"
        className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none"
      >
        {BLOG_CATEGORY_FILTERS.map((item) => {
          const isActive = activeCategoryId === item.id;
          const href = item.queryValue
            ? `/blog?categoria=${encodeURIComponent(item.queryValue)}`
            : "/blog";
          const count = articleCounts?.[item.id];

          return (
            <Link
              key={item.id}
              href={href}
              scroll={false}
              role="tab"
              aria-selected={isActive}
              aria-controls="blog-articles-grid"
              id={`tab-${item.id}`}
              title={item.description}
              className={`inline-flex items-center justify-center shrink-0 min-h-[48px] px-5 py-2.5 rounded-full text-base sm:text-lg font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white select-none ${
                isActive
                  ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 border border-zinc-900 dark:border-white shadow-sm ring-2 ring-zinc-900/10 dark:ring-white/10"
                  : "bg-zinc-100 text-zinc-900 hover:bg-zinc-200 border border-zinc-300 dark:bg-zinc-800 dark:text-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-700"
              }`}
            >
              <span>{item.label}</span>
              {typeof count === "number" && (
                <span
                  className={`ml-2 text-xs font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? "bg-white/20 text-white dark:bg-zinc-950/20 dark:text-zinc-950"
                      : "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200"
                  }`}
                  aria-label={`${count} artigos`}
                >
                  {count}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
