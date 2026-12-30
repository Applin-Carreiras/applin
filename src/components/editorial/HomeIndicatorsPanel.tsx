import Link from "next/link";
import { ArrowRight } from "lucide-react";
import IndicatorSparklineChart from "@/components/editorial/IndicatorSparklineChart";
import type { WorkerIndicator } from "@/lib/editorial/indicators";

interface HomeIndicatorsPanelProps {
  indicators: readonly WorkerIndicator[];
}

function getDeltaTextClass(item: WorkerIndicator): string {
  if (item.trend === "neutral" || !item.delta) return "text-zinc-500 dark:text-zinc-400";
  const isFavorable =
    (item.trend === "up" && item.positiveIsGood) ||
    (item.trend === "down" && !item.positiveIsGood);
  return isFavorable ? "text-emerald-700 dark:text-emerald-400" : "text-[#BA2221] dark:text-red-400";
}

/**
 * Compact InfoMoney-style labor & economic indicators panel for the Home page.
 * Renders SSR SVG chart + summary table + Trabalho & Preços side boxes.
 */
export default function HomeIndicatorsPanel({ indicators }: HomeIndicatorsPanelProps) {
  if (!indicators || indicators.length === 0) return null;

  const leadIndicator = indicators[0];
  const laborIndicators = indicators.filter((i) => i.category === "trabalho");
  const economyIndicators = indicators.filter((i) => i.category === "economia");

  return (
    <section
      aria-label="Painel de indicadores do trabalho e economia"
      className="my-8 sm:my-10 pt-8 border-t border-zinc-200 dark:border-zinc-800"
    >
      <div className="grid gap-6 lg:grid-cols-12 items-start">
        {/* Esquerda (8 cols): Indicador Líder + Gráfico SVG + Tabela Comparativa */}
        <div className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 border-b border-zinc-100 dark:border-zinc-800">
            <div className="flex flex-wrap items-baseline gap-3">
              <Link
                href={`/indicadores/${leadIndicator.slug}`}
                className="font-heading text-lg font-bold text-[#0A2540] dark:text-white hover:text-[#BA2221] transition-colors"
              >
                {leadIndicator.label}
              </Link>
              <span className="text-2xl font-extrabold text-[#0A2540] dark:text-white tabular-nums">
                {leadIndicator.value}
              </span>
              {leadIndicator.delta && (
                <span className={`text-xs font-bold tabular-nums ${getDeltaTextClass(leadIndicator)}`}>
                  {leadIndicator.delta}
                </span>
              )}
            </div>
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              Ref.: {leadIndicator.referenceDate} · {leadIndicator.source}
            </span>
          </div>

          <div className="mt-4 grid gap-6 md:grid-cols-12 items-center">
            <div className="md:col-span-6">
              <IndicatorSparklineChart history={leadIndicator.history} accentColor="#166534" height={165} />
              <p className="mt-1.5 text-[11px] text-zinc-500 dark:text-zinc-400">
                {leadIndicator.sourceName}
              </p>
            </div>

            <div className="md:col-span-6">
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                <span>Indicador</span>
                <div className="flex items-center gap-5">
                  <span>Atual</span>
                  <span className="w-16 text-right">Var.</span>
                </div>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {indicators.map((item) => (
                  <Link
                    key={item.id}
                    href={`/indicadores/${item.slug}`}
                    className="flex items-center justify-between py-2 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                  >
                    <span className="font-semibold text-[#0A2540] dark:text-zinc-100">
                      {item.shortLabel}
                    </span>
                    <div className="flex items-center gap-5 tabular-nums">
                      <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                      <span className={`w-16 text-right font-semibold ${getDeltaTextClass(item)}`}>
                        {item.delta ?? "—"}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
              <div className="mt-3">
                <Link
                  href="/indicadores"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0A2540] hover:bg-[#061526] px-4 py-2 text-xs font-bold text-white transition-colors min-h-[40px]"
                >
                  <span>Ver mais indicadores</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Direita (4 cols): 2 Caixas Compactas Empilhadas */}
        <div className="lg:col-span-4 space-y-4">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
            <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="font-heading text-base font-bold text-[#0A2540] dark:text-white">
                Trabalho &amp; Renda
              </h2>
              <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">IBGE / MTE</span>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {laborIndicators.map((item) => (
                <Link
                  key={item.id}
                  href={`/indicadores/${item.slug}`}
                  className="flex items-center justify-between py-2 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                >
                  <span className="font-semibold text-[#0A2540] dark:text-zinc-200">{item.label}</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                    <span className={`text-[11px] font-semibold ${getDeltaTextClass(item)}`}>
                      {item.delta ?? item.referenceDate}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
            <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-zinc-100 dark:border-zinc-800">
              <h2 className="font-heading text-base font-bold text-[#0A2540] dark:text-white">
                Preços &amp; Juros
              </h2>
              <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">BCB / Copom</span>
            </div>
            <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
              {economyIndicators.map((item) => (
                <Link
                  key={item.id}
                  href={`/indicadores/${item.slug}`}
                  className="flex items-center justify-between py-2 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                >
                  <span className="font-semibold text-[#0A2540] dark:text-zinc-200">{item.label}</span>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                    <span className={`text-[11px] font-semibold ${getDeltaTextClass(item)}`}>
                      {item.delta ?? item.referenceDate}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
