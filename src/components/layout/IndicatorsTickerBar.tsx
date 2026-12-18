import Link from "next/link";
import { fetchWorkerIndicators, type WorkerIndicator } from "@/lib/editorial/indicators";
import ScrollRevealIndicatorsTicker from "@/components/layout/ScrollRevealIndicatorsTicker";

function getDeltaColorClass(indicator: WorkerIndicator): string {
  if (indicator.trend === "neutral" || !indicator.delta) {
    return "text-zinc-500 dark:text-zinc-400";
  }
  const isFavorable =
    (indicator.trend === "up" && indicator.positiveIsGood) ||
    (indicator.trend === "down" && !indicator.positiveIsGood);

  return isFavorable
    ? "text-emerald-700 dark:text-emerald-400"
    : "text-[#BA2221] dark:text-red-400";
}

export default async function IndicatorsTickerBar() {
  const indicators = await fetchWorkerIndicators();

  const renderItem = (item: WorkerIndicator, keyPrefix: string, isHiddenClone = false) => (
    <Link
      key={`${keyPrefix}-${item.id}`}
      href={`/indicadores/${item.slug}`}
      tabIndex={isHiddenClone ? -1 : undefined}
      className="flex shrink-0 items-center gap-2 px-4 py-0.5 text-xs border-r border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors rounded-sm"
      title={`${item.sourceName} (Ref.: ${item.referenceDate}) — Ver série histórica e fonte oficial`}
    >
      <span className="font-semibold text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
        {item.label}
      </span>
      <span className="font-bold text-[#0A2540] dark:text-zinc-100 tabular-nums whitespace-nowrap">
        {item.value}
      </span>
      {item.delta && (
        <span className={`font-semibold tabular-nums whitespace-nowrap ${getDeltaColorClass(item)}`}>
          {item.delta}
        </span>
      )}
    </Link>
  );

  return (
    <ScrollRevealIndicatorsTicker>
      <div
        className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950"
        role="region"
        aria-label="Indicadores econômicos e do trabalho no Brasil"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 sm:px-6 lg:px-8">
          <div className="relative flex-1 overflow-hidden py-1.5">
            <div className="animate-applin-ticker">
              <div className="flex shrink-0 items-center">
                {indicators.map((item) => renderItem(item, "primary"))}
              </div>
              <div className="flex shrink-0 items-center" aria-hidden="true">
                {indicators.map((item) => renderItem(item, "loop", true))}
              </div>
            </div>
          </div>

          <Link
            href="/indicadores"
            className="hidden lg:inline-flex shrink-0 items-center text-[11px] font-bold uppercase tracking-wider text-[#0A2540] dark:text-zinc-300 hover:text-[#BA2221] dark:hover:text-red-400 transition-colors pl-3 border-l border-zinc-200 dark:border-zinc-800"
          >
            Ver dados →
          </Link>
        </div>
      </div>
    </ScrollRevealIndicatorsTicker>
  );
}
