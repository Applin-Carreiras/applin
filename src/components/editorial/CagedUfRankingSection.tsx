"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, MapPin, Search } from "lucide-react";
import CsvDownloadButton from "@/components/editorial/CsvDownloadButton";
import type { BrazilRegion, CagedUfDataset } from "@/lib/editorial/indicators";

type SortMetric = "per10kHab" | "admissions";
type RegionFilter = "Todas" | BrazilRegion;

const REGION_FILTERS: readonly RegionFilter[] = [
  "Todas",
  "Sudeste",
  "Sul",
  "Nordeste",
  "Centro-Oeste",
  "Norte",
];

function formatIntPtBr(value: number): string {
  return Math.round(value).toLocaleString("pt-BR");
}

function formatDecimalPtBr(value: number, decimals = 2): string {
  return value.toLocaleString("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

function formatDeltaPct(delta: number | null): string | null {
  if (delta === null || !Number.isFinite(delta)) return null;
  const sign = delta > 0 ? "+" : delta < 0 ? "-" : "";
  return `${sign}${formatDecimalPtBr(Math.abs(delta), 1)}%`;
}

function normalizeSearchText(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export default function CagedUfRankingSection({
  data,
}: {
  data: CagedUfDataset;
}) {
  const [sortBy, setSortBy] = useState<SortMetric>("per10kHab");
  const [regionFilter, setRegionFilter] = useState<RegionFilter>("Todas");
  const [query, setQuery] = useState("");

  const leader = data.ranking[0];
  const deltaText = formatDeltaPct(data.nationalSummary.monthlyDeltaPct);

  const csvRows = useMemo(
    () =>
      data.ranking.map((item) => [
        item.position,
        item.uf,
        item.stateName,
        item.region,
        item.admissions,
        item.per10kHab.toFixed(2).replace(".", ","),
        data.referenceLabel || data.referencePeriod,
        "Novo CAGED / MTE via Base dos Dados + IBGE (tabulação Applin)",
      ]),
    [data.ranking, data.referenceLabel, data.referencePeriod],
  );

  const sortedAndFiltered = useMemo(() => {
    const normalizedQuery = normalizeSearchText(query);

    const filtered = data.ranking.filter((item) => {
      if (regionFilter !== "Todas" && item.region !== regionFilter) {
        return false;
      }
      if (!normalizedQuery) return true;
      const target = normalizeSearchText(`${item.stateName} ${item.uf} ${item.region}`);
      return target.includes(normalizedQuery);
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === "admissions") {
        return b.admissions - a.admissions || b.per10kHab - a.per10kHab;
      }
      return b.per10kHab - a.per10kHab || b.admissions - a.admissions;
    });
  }, [data.ranking, query, regionFilter, sortBy]);

  const maxMetricValue = useMemo(() => {
    const values = data.ranking.map((item) =>
      sortBy === "admissions" ? item.admissions : item.per10kHab
    );
    return Math.max(...values, 1);
  }, [data.ranking, sortBy]);

  return (
    <section
      aria-labelledby="caged-uf-heading"
      className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
    >
      {/* Cabeçalho da Seção */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Dados Proprietários por Estado (UF)
          </span>
          <h2
            id="caged-uf-heading"
            className="mt-1 font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white"
          >
            Contratações Formais 45+ por Estado
          </h2>
          <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300">
            Ranking das 27 unidades federativas com carteira assinada para profissionais de 45 anos ou mais,
            comparando volume total e taxa proporcional a cada 10 mil habitantes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {data.referenceLabel && (
            <span className="inline-flex items-center rounded-full bg-[#0A2540]/8 dark:bg-zinc-800 px-3 py-1 text-xs font-bold text-[#0A2540] dark:text-zinc-200 tabular-nums">
              Ref. recorte 45+ por UF: {data.referenceLabel}
            </span>
          )}
          <CsvDownloadButton
            filename={`applin-caged-45-mais-uf-${data.referencePeriod || "latest"}.csv`}
            headers={[
              "Posicao_Proporcional",
              "UF",
              "Estado",
              "Regiao",
              "Admissoes_45_Mais",
              "Admissoes_45_Mais_Por_10k_Hab",
              "Periodo_Referencia",
              "Fonte",
            ]}
            rows={csvRows}
            label="Baixar ranking 45+ (CSV)"
          />
        </div>
      </div>

      {/* Gráfico Proprietário PNG da CDN (quando disponível) */}
      {data.chartUrl && (
        <figure className="mt-5">
          <div className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={data.chartUrl}
              alt={
                data.chartAlt ||
                `Ranking dos estados com mais admissões formais 45+ por 10 mil habitantes (${data.referenceLabel || data.referencePeriod})`
              }
              loading="lazy"
              decoding="async"
              className="w-full h-auto object-contain"
            />
          </div>
          <figcaption className="mt-2 text-xs text-zinc-500 dark:text-zinc-400 leading-snug">
            {data.chartAlt || `Top 10 estados em admissões formais 45+ por 10 mil habitantes (${data.referenceLabel || data.referencePeriod})`} — Fonte: Novo CAGED/MTE via Base dos Dados e IBGE · Tabulação: Applin Carreiras.
          </figcaption>
        </figure>
      )}

      {/* 3 KPIs Nacionais 45+ */}
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Admissões 45+ (Brasil)
          </p>
          <p className="mt-1 text-xl font-extrabold text-[#0A2540] dark:text-white tabular-nums">
            {formatIntPtBr(data.nationalSummary.currentAdmissions)}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">
            Contratos CLT no mês de referência
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Variação Mensal
          </p>
          <p
            className={`mt-1 text-xl font-extrabold tabular-nums ${
              data.nationalSummary.monthlyDeltaPct === null
                ? "text-zinc-700 dark:text-zinc-200"
                : data.nationalSummary.monthlyDeltaPct >= 0
                  ? "text-emerald-700 dark:text-emerald-400"
                  : "text-[#BA2221] dark:text-red-400"
            }`}
          >
            {deltaText ?? "—"}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
            {data.nationalSummary.previousAdmissions !== null
              ? `Mês anterior: ${formatIntPtBr(data.nationalSummary.previousAdmissions)}`
              : "Comparativo mensal"}
          </p>
        </div>

        {leader && (
          <div className="rounded-lg border border-zinc-200/80 dark:border-zinc-800 bg-slate-50/70 dark:bg-zinc-950/60 p-3.5">
            <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              Líder Proporcional
            </p>
            <p className="mt-1 text-xl font-extrabold text-[#0A2540] dark:text-white">
              {leader.stateName} ({leader.uf})
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-600 dark:text-zinc-300 tabular-nums">
              {formatDecimalPtBr(leader.per10kHab, 1)} admissões / 10 mil hab.
            </p>
          </div>
        )}
      </div>

      {/* Destaque Factual */}
      {data.highlightAngle && (
        <p className="mt-4 rounded-lg border-l-4 border-[#BA2221] bg-slate-50 dark:bg-zinc-800/60 px-4 py-3 text-xs sm:text-sm text-zinc-700 dark:text-zinc-200 leading-relaxed">
          {data.highlightAngle}
        </p>
      )}

      {/* Controles: Busca, Ordenação e Filtro por Região */}
      <div className="mt-5 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar estado ou sigla (ex.: BA, Paraná)"
              aria-label="Filtrar tabela por estado ou sigla UF"
              className="w-full min-h-[44px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-950 pl-9 pr-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 dark:focus:border-blue-400"
            />
          </div>

          <div
            role="group"
            aria-label="Ordenar ranking por métrica"
            className="inline-flex rounded-lg border border-zinc-200 dark:border-zinc-700 bg-slate-50 dark:bg-zinc-950 p-1 self-start sm:self-auto"
          >
            <button
              type="button"
              onClick={() => setSortBy("per10kHab")}
              aria-pressed={sortBy === "per10kHab"}
              className={`min-h-[38px] rounded-md px-3 text-xs font-bold transition-colors ${
                sortBy === "per10kHab"
                  ? "bg-[#0A2540] text-white"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800"
              }`}
            >
              Por 10 mil hab.
            </button>
            <button
              type="button"
              onClick={() => setSortBy("admissions")}
              aria-pressed={sortBy === "admissions"}
              className={`min-h-[38px] rounded-md px-3 text-xs font-bold transition-colors ${
                sortBy === "admissions"
                  ? "bg-[#0A2540] text-white"
                  : "text-zinc-700 dark:text-zinc-300 hover:bg-white dark:hover:bg-zinc-800"
              }`}
            >
              Total de admissões 45+
            </button>
          </div>
        </div>

        {/* Chips de Região */}
        <div
          role="group"
          aria-label="Filtrar estados por região do Brasil"
          className="flex flex-wrap items-center gap-2"
        >
          {REGION_FILTERS.map((region) => {
            const active = regionFilter === region;
            return (
              <button
                key={region}
                type="button"
                onClick={() => setRegionFilter(region)}
                aria-pressed={active}
                className={`min-h-[36px] rounded-full px-3 text-xs font-semibold transition-colors border ${
                  active
                    ? "bg-[#0A2540] text-white border-[#0A2540] dark:bg-white dark:text-[#0A2540] dark:border-white"
                    : "bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-[#0A2540] dark:hover:border-zinc-500"
                }`}
              >
                {region}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tabela Semântica SSR dos Estados */}
      <div className="mt-5 overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <th scope="col" className="py-2.5 pr-2 font-bold w-10">
                #
              </th>
              <th scope="col" className="py-2.5 pr-3 font-bold">
                Estado (UF)
              </th>
              <th scope="col" className="py-2.5 px-3 font-bold text-right">
                Admissões 45+
              </th>
              <th scope="col" className="py-2.5 pl-3 font-bold text-right">
                Por 10 mil hab.
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {sortedAndFiltered.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400"
                >
                  Nenhum estado encontrado para o filtro selecionado.
                </td>
              </tr>
            ) : (
              sortedAndFiltered.map((item, idx) => {
                const rankDisplay =
                  regionFilter === "Todas" && !query.trim() && sortBy === "per10kHab"
                    ? item.position
                    : idx + 1;
                const activeValue =
                  sortBy === "admissions" ? item.admissions : item.per10kHab;
                const barWidthPct = Math.max(
                  4,
                  Math.round((activeValue / maxMetricValue) * 100)
                );

                return (
                  <tr
                    key={item.uf}
                    className="hover:bg-slate-50/80 dark:hover:bg-zinc-800/40 transition-colors"
                  >
                    <td className="py-2.5 pr-2 font-bold text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {rankDisplay}º
                    </td>
                    <td className="py-2.5 pr-3">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-semibold text-[#0A2540] dark:text-white">
                          {item.stateName}
                        </span>
                        <span className="rounded bg-slate-100 dark:bg-zinc-800 px-1.5 py-0.5 text-[11px] font-bold text-zinc-700 dark:text-zinc-300">
                          {item.uf}
                        </span>
                        <span className="hidden sm:inline text-[11px] text-zinc-500 dark:text-zinc-400">
                          {item.region}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-right font-semibold text-zinc-800 dark:text-zinc-200 tabular-nums">
                      {formatIntPtBr(item.admissions)}
                    </td>
                    <td className="py-2.5 pl-3 text-right tabular-nums">
                      <div className="flex flex-col items-end gap-1">
                        <span className="font-bold text-[#0A2540] dark:text-white">
                          {formatDecimalPtBr(item.per10kHab, 2)}
                        </span>
                        <div
                          aria-hidden="true"
                          className="h-1.5 w-20 sm:w-28 rounded-full bg-zinc-100 dark:bg-zinc-800 overflow-hidden"
                        >
                          <div
                            className="h-full rounded-full bg-[#0A2540] dark:bg-blue-400"
                            style={{ width: `${barWidthPct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Metodologia e Fontes Oficiais (E-E-A-T) */}
      <footer className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
        <p>
          <strong className="text-[#0A2540] dark:text-zinc-200">Metodologia:</strong>{" "}
          {data.methodology}
        </p>
        <p>{data.citation}</p>
        {data.sourceLinks.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1">
            {data.sourceLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-[#0A2540] dark:text-blue-400 hover:text-[#BA2221] transition-colors min-h-[36px]"
              >
                <span>{link.name}</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ))}
          </div>
        )}
      </footer>
    </section>
  );
}
