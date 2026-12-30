import Link from "next/link";
import { ArrowRight, ChevronRight, Scale, Search } from "lucide-react";
import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  type ProfissaoDestaque,
} from "@/lib/editorial/profissoes";

export interface HomeProfissoesStripProps {
  readonly items?: readonly ProfissaoDestaque[];
  readonly totalOcupacoesAtivas?: number;
  readonly maxItems?: number;
}

/**
 * Faixa editorial do Guia de Profissões & Salários (CBO) para a Home (/).
 * Server Component puro (zero JS no cliente) que reduz a profundidade de clique
 * das principais ocupações de 2 para 1 clique direto a partir da Home.
 */
export default function HomeProfissoesStrip({
  items = [],
  totalOcupacoesAtivas = 2725,
  maxItems = 8,
}: HomeProfissoesStripProps) {
  const visibleItems = items.slice(0, maxItems);
  if (visibleItems.length === 0) return null;

  return (
    <section
      aria-labelledby="home-profissoes-title"
      className="my-8 sm:my-12 pt-8 border-t border-slate-200 dark:border-zinc-800"
    >
      <div className="mb-6">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span
              className="w-1.5 h-6 bg-[#BA2221] rounded-full inline-block shrink-0"
              aria-hidden="true"
            />
            <h2
              id="home-profissoes-title"
              className="font-heading text-xl sm:text-2xl font-bold text-slate-950 dark:text-zinc-50 tracking-tight"
            >
              Guia de Profissões e Salários (CBO)
            </h2>
          </div>

          <Link
            href="/profissoes"
            className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-semibold text-[#0A2540] dark:text-zinc-200 hover:text-[#BA2221] hover:underline shrink-0"
          >
            <span>Ver todas as profissões</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </Link>
        </div>

        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-400">
          Salários reais de admissão no Novo CAGED, código CBO 2002 e contratações 45+ nas ocupações que mais contratam no Brasil.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {visibleItems.map((item) => {
          const displayTitle = formatPortugueseJobTitle(item.titulo);

          return (
            <Link
              key={item.cbo}
              href={`/profissoes/${item.slug}`}
              className="group flex flex-col justify-between rounded-xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 shadow-xs hover:shadow-md hover:border-[#0A2540] dark:hover:border-zinc-600 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="inline-block rounded-md border border-slate-200/80 bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 px-2 py-0.5 font-mono text-[11px] font-semibold text-slate-800 dark:text-zinc-200 tabular-nums">
                    CBO {item.cbo_formatado}
                  </span>
                  <ArrowRight
                    className="w-4 h-4 text-slate-500 dark:text-zinc-400 group-hover:text-[#BA2221] dark:group-hover:text-red-400 group-hover:translate-x-0.5 transition-all shrink-0"
                    aria-hidden="true"
                  />
                </div>

                <h3 className="font-heading text-base font-bold text-slate-950 dark:text-zinc-50 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
                  {displayTitle}
                </h3>
              </div>

              <dl className="mt-4 pt-3 border-t border-slate-100 dark:border-zinc-800 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-zinc-400">
                    {item.salario_admissao_mediano_45_mais != null ? "Mediana 45+" : "Salário mediano"}
                  </dt>
                  <dd className="mt-0.5 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                    {formatCurrencyBrl(item.salario_admissao_mediano_45_mais ?? item.salario_admissao_mediano)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-slate-500 dark:text-zinc-400">
                    Vagas 45+ (12m)
                  </dt>
                  <dd className="mt-0.5 font-bold text-slate-900 dark:text-zinc-100 tabular-nums">
                    {formatIntegerPtBr(item.admissoes_45_mais_12m)}
                  </dd>
                </div>
              </dl>
            </Link>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 dark:bg-zinc-900/60 px-4 py-3 text-sm text-slate-700 dark:text-zinc-300">
        <p className="text-xs sm:text-sm">
          Não encontrou seu cargo acima? Explore todas as{" "}
          <strong className="font-semibold text-slate-950 dark:text-zinc-100 tabular-nums">
            {formatIntegerPtBr(totalOcupacoesAtivas)}
          </strong>{" "}
          ocupações oficiais do MTE.
        </p>
        <div className="flex flex-wrap items-center gap-4">
          <Link
            href="/ferramentas/consulta-cbo"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0A2540] dark:text-zinc-100 hover:text-[#BA2221] hover:underline"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Consultar código CBO</span>
          </Link>
          <Link
            href="/ferramentas/comparador-profissoes"
            className="inline-flex min-h-[44px] items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0A2540] dark:text-zinc-100 hover:text-[#BA2221] hover:underline"
          >
            <Scale className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Comparar profissões</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
