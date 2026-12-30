"use client";

import { useEffect, useMemo, useState, useCallback, useRef } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeftRight,
  ArrowRight,
  CheckCircle2,
  MapPin,
  RefreshCw,
  Search,
  TrendingUp,
  X,
} from "lucide-react";
import {
  compareProfissoes,
  fetchProfissaoDetailClient,
  fetchProfissoesSearchDatasets,
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  getProfissaoHref,
  searchCboOccupations,
  type ProfissaoDetalhe,
  type ProfissoesManifest,
  type ProfissoesSearchDatasets,
} from "@/lib/editorial/profissoes";
import ToolNextStepsCard from "./ToolNextStepsCard";
import { useToolCompletionAfterInteraction } from "./useToolCompletionAfterInteraction";

interface ComparadorProfissoesToolProps {
  initialManifest: ProfissoesManifest | null;
  initialDetailA: ProfissaoDetalhe | null;
  initialDetailB: ProfissaoDetalhe | null;
}

const PRESET_PAIRS: ReadonlyArray<{
  readonly label: string;
  readonly cboA: string;
  readonly cboB: string;
}> = [
  { label: "Faxineiro × Pedreiro", cboA: "514320", cboB: "715210" },
  { label: "Motorista de caminhão × Alimentador de produção", cboA: "782510", cboB: "784205" },
  { label: "Vendedor de comércio × Operador de caixa", cboA: "521110", cboB: "421125" },
  { label: "Porteiro × Auxiliar administrativo", cboA: "517410", cboB: "411005" },
];

interface OccupationPickerProps {
  id: string;
  label: string;
  accentClass: string;
  selected: ProfissaoDetalhe | null;
  datasets: ProfissoesSearchDatasets | null;
  loadingDatasets: boolean;
  datasetError: string | null;
  onRetryDatasets: () => void;
  onSelectCbo: (cbo: string) => void;
}

function OccupationPicker({
  id,
  label,
  accentClass,
  selected,
  datasets,
  loadingDatasets,
  datasetError,
  onRetryDatasets,
  onSelectCbo,
}: OccupationPickerProps) {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const suggestions = useMemo(() => {
    if (!datasets || term.trim().length < 2) return [];
    return searchCboOccupations(term, datasets.index.itens, datasets.sinonimos.itens, {
      apenasAtivas: true,
      limit: 8,
    });
  }, [datasets, term]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [open]);

  const hasEnoughChars = term.trim().length >= 2;
  const isDropdownVisible = open && hasEnoughChars;
  const listboxId = `${id}-listbox`;
  const activeOptionId =
    isDropdownVisible && activeIndex >= 0 && activeIndex < suggestions.length
      ? `${id}-option-${suggestions[activeIndex].item.cbo}`
      : undefined;

  const commitSelection = (cbo: string) => {
    onSelectCbo(cbo);
    setTerm("");
    setOpen(false);
    setActiveIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (open) {
        e.preventDefault();
        setOpen(false);
        setActiveIndex(-1);
      } else if (term) {
        e.preventDefault();
        setTerm("");
      }
      return;
    }

    if (!isDropdownVisible || suggestions.length === 0) return;

    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const targetIndex = activeIndex >= 0 ? activeIndex : 0;
      const chosen = suggestions[targetIndex];
      if (chosen) commitSelection(chosen.item.cbo);
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative rounded-xl border border-slate-200 bg-slate-50/60 p-4 flex flex-col justify-between gap-2.5"
    >
      <div className="space-y-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-600">
            {label}
          </label>
          {selected && (
            <span className={`font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded ${accentClass}`}>
              CBO {selected.cbo_formatado}
            </span>
          )}
        </div>

        {selected && (
          <p className="font-heading text-base sm:text-lg font-bold text-slate-950 leading-snug">
            {formatPortugueseJobTitle(selected.titulo)}
          </p>
        )}
      </div>

      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          id={id}
          type="search"
          role="combobox"
          aria-expanded={isDropdownVisible}
          aria-controls={listboxId}
          aria-autocomplete="list"
          aria-activedescendant={activeOptionId}
          value={term}
          onFocus={() => setOpen(true)}
          onKeyDown={handleKeyDown}
          onChange={(e) => {
            setTerm(e.target.value);
            setActiveIndex(-1);
            setOpen(true);
          }}
          placeholder="Trocar cargo, sinônimo ou CBO..."
          autoComplete="off"
          className="w-full min-h-[44px] rounded-lg border border-slate-300 bg-white pl-9 pr-12 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0A2540]"
        />
        {term.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setTerm("");
              setOpen(false);
              setActiveIndex(-1);
              inputRef.current?.focus();
            }}
            aria-label={`Limpar campo ${label}`}
            className="absolute right-0.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#0A2540] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      {isDropdownVisible && (
        <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
          {loadingDatasets ? (
            <p aria-live="polite" className="px-3.5 py-3 text-sm text-slate-600">
              Carregando lista de profissões CBO...
            </p>
          ) : datasetError ? (
            <div role="alert" className="p-3.5 space-y-2.5 bg-red-50">
              <p className="text-xs sm:text-sm text-red-900 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#BA2221] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{datasetError}</span>
              </p>
              <button
                type="button"
                onClick={onRetryDatasets}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#0A2540] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#061526] cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Tentar novamente</span>
              </button>
            </div>
          ) : suggestions.length === 0 ? (
            <p aria-live="polite" className="px-3.5 py-3 text-sm text-slate-600">
              Nenhuma profissão encontrada para &ldquo;{term.trim()}&rdquo;. Tente um termo mais simples (ex.: faxineiro, motorista).
            </p>
          ) : (
            <ul
              id={listboxId}
              role="listbox"
              aria-label={`Sugestões para ${label}`}
              className="max-h-64 overflow-y-auto divide-y divide-slate-100"
            >
              {suggestions.map(({ item, matchedSinonimo }, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <li
                    key={item.cbo}
                    id={`${id}-option-${item.cbo}`}
                    role="option"
                    aria-selected={isActive}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => commitSelection(item.cbo)}
                    className={`px-3.5 py-2.5 transition-colors cursor-pointer ${
                      isActive ? "bg-slate-100" : "hover:bg-slate-50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-slate-900">
                        {formatPortugueseJobTitle(item.titulo)}
                      </span>
                      <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                        {item.cbo_formatado}
                      </span>
                    </div>
                    {matchedSinonimo && (
                      <span className="text-xs text-emerald-700 font-medium block">
                        Sinônimo: {formatPortugueseJobTitle(matchedSinonimo)}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default function ComparadorProfissoesTool({
  initialManifest,
  initialDetailA,
  initialDetailB,
}: ComparadorProfissoesToolProps) {
  const [detailA, setDetailA] = useState<ProfissaoDetalhe | null>(initialDetailA);
  const [detailB, setDetailB] = useState<ProfissaoDetalhe | null>(initialDetailB);
  const [datasets, setDatasets] = useState<ProfissoesSearchDatasets | null>(null);
  const [loadingDatasets, setLoadingDatasets] = useState(true);
  const [datasetError, setDatasetError] = useState<string | null>(null);
  const [loadingPair, setLoadingPair] = useState(false);

  const loadDatasets = useCallback(async (force = false) => {
    setLoadingDatasets(true);
    setDatasetError(null);
    try {
      const data = await fetchProfissoesSearchDatasets(force);
      setDatasets(data);
    } catch {
      setDatasetError("Não foi possível carregar a tabela da CBO agora. Verifique sua conexão e tente novamente.");
    } finally {
      setLoadingDatasets(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDatasets(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDatasets]);

  const markComparison = useToolCompletionAfterInteraction(
    "comparador-profissoes",
    "compare",
    !!detailA && !!detailB && detailA.cbo !== detailB.cbo,
  );

  const handleSelectA = useCallback(async (cbo: string) => {
    setLoadingPair(true);
    const data = await fetchProfissaoDetailClient(cbo);
    if (data) {
      setDetailA(data);
      markComparison();
    }
    setLoadingPair(false);
  }, [markComparison]);

  const handleSelectB = useCallback(async (cbo: string) => {
    setLoadingPair(true);
    const data = await fetchProfissaoDetailClient(cbo);
    if (data) {
      setDetailB(data);
      markComparison();
    }
    setLoadingPair(false);
  }, [markComparison]);

  const handleSelectPreset = useCallback(async (cboA: string, cboB: string) => {
    setLoadingPair(true);
    const [a, b] = await Promise.all([
      fetchProfissaoDetailClient(cboA),
      fetchProfissaoDetailClient(cboB),
    ]);
    if (a) setDetailA(a);
    if (b) setDetailB(b);
    if (a && b) markComparison();
    setLoadingPair(false);
  }, [markComparison]);

  const handleSwap = () => {
    setDetailA(detailB);
    setDetailB(detailA);
  };

  const summary = useMemo(() => {
    if (!detailA || !detailB) return null;
    return compareProfissoes(detailA, detailB);
  }, [detailA, detailB]);

  const janelaInicio =
    detailA?.mercado_caged_12m.janela_inicio ?? initialManifest?.controle_temporal.janela_caged_inicio;
  const janelaFim =
    detailA?.mercado_caged_12m.janela_fim ?? initialManifest?.controle_temporal.janela_caged_fim;

  const tituloA = detailA ? formatPortugueseJobTitle(detailA.titulo) : "";
  const tituloB = detailB ? formatPortugueseJobTitle(detailB.titulo) : "";

  return (
    <div className="space-y-6">
      {/* ─── Comparações Rápidas ─── */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
          Comparações populares (1 clique)
        </p>
        <div className="flex flex-wrap gap-2">
          {PRESET_PAIRS.map((pair) => (
            <button
              key={pair.label}
              type="button"
              onClick={() => void handleSelectPreset(pair.cboA, pair.cboB)}
              className="min-h-[44px] px-3.5 py-2 rounded-full border border-slate-200 bg-slate-50 text-xs sm:text-sm font-medium text-[#0A2540] normal-case hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
            >
              {pair.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Seletores Lado a Lado ─── */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-stretch">
        <OccupationPicker
          id="comparador-cargo-a"
          label="Profissão A"
          accentClass="bg-[#0A2540] text-white"
          selected={detailA}
          datasets={datasets}
          loadingDatasets={loadingDatasets}
          datasetError={datasetError}
          onRetryDatasets={() => void loadDatasets(true)}
          onSelectCbo={(cbo) => void handleSelectA(cbo)}
        />

        <div className="flex items-center justify-center">
          <button
            type="button"
            onClick={handleSwap}
            aria-label="Inverter profissões"
            title="Inverter profissões"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full border-2 border-slate-200 bg-white text-[#0A2540] hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <OccupationPicker
          id="comparador-cargo-b"
          label="Profissão B"
          accentClass="bg-slate-700 text-white"
          selected={detailB}
          datasets={datasets}
          loadingDatasets={loadingDatasets}
          datasetError={datasetError}
          onRetryDatasets={() => void loadDatasets(true)}
          onSelectCbo={(cbo) => void handleSelectB(cbo)}
        />
      </div>

      {loadingPair && (
        <p aria-live="polite" className="text-center text-sm text-slate-600 py-2">
          Atualizando dados oficiais da comparação...
        </p>
      )}

      {/* ─── Resultado da Comparação ─── */}
      {detailA && detailB && summary && (
        <div className="space-y-6">
          {/* Veredito Factual */}
          <div className="rounded-xl bg-[#0A2540] text-white p-5 space-y-1.5">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-300 tabular-nums">
              Resumo factual · Novo CAGED 12m
              {janelaInicio && janelaFim ? ` (${janelaInicio} a ${janelaFim})` : ""}
            </p>
            <p className="text-sm sm:text-base leading-relaxed text-slate-100 tabular-nums">
              {summary.maiorSalario === "a" && summary.diferencaSalarioMedianoPct !== null ? (
                <>
                  <strong>{tituloA}</strong> paga salário mediano de admissão{" "}
                  <strong>{summary.diferencaSalarioMedianoPct.toFixed(1).replace(".", ",")}% maior</strong>{" "}
                  ({formatCurrencyBrl(Math.abs(summary.diferencaSalarioMedianoReais ?? 0))}/mês a mais) que{" "}
                  <strong>{tituloB}</strong>.
                </>
              ) : summary.maiorSalario === "b" && summary.diferencaSalarioMedianoPct !== null ? (
                <>
                  <strong>{tituloB}</strong> paga salário mediano de admissão{" "}
                  <strong>{summary.diferencaSalarioMedianoPct.toFixed(1).replace(".", ",")}% maior</strong>{" "}
                  ({formatCurrencyBrl(Math.abs(summary.diferencaSalarioMedianoReais ?? 0))}/mês a mais) que{" "}
                  <strong>{tituloA}</strong>.
                </>
              ) : (
                <>
                  Ambas as ocupações apresentam patamar salarial de admissão equivalente no Novo CAGED.
                </>
              )}{" "}
              {summary.maiorSaldo45Mais === "a" ? (
                <>
                  No recorte 45+, <strong>{tituloA}</strong> gerou maior saldo de vagas formais.
                </>
              ) : summary.maiorSaldo45Mais === "b" ? (
                <>
                  No recorte 45+, <strong>{tituloB}</strong> gerou maior saldo de vagas formais.
                </>
              ) : null}
            </p>
          </div>

          {/* Cards Comparativos Lado a Lado (cabeçalhos sincronizados + badge B neutro) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {[
              { det: detailA, tag: "A", badgeClass: "bg-[#0A2540] text-white", isSalaryWin: summary.maiorSalario === "a" },
              { det: detailB, tag: "B", badgeClass: "bg-slate-700 text-white", isSalaryWin: summary.maiorSalario === "b" },
            ].map(({ det, tag, badgeClass, isSalaryWin }) => {
              const g = det.mercado_caged_12m.geral;
              const r45 = det.mercado_caged_12m.recorte_45_mais;
              const href = getProfissaoHref(det.slug, det.prioritaria_mvp);
              const tituloNatural = formatPortugueseJobTitle(det.titulo);
              const familiaNatural = formatPortugueseJobTitle(det.hierarquia.familia.titulo);

              return (
                <article
                  key={`${tag}-${det.cbo}`}
                  className="h-full flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 space-y-4"
                >
                  <div className="space-y-4">
                    {/* Cabeçalho com altura mínima sincronizada para alinhar as métricas horizontalmente */}
                    <div className="space-y-1 md:min-h-[104px]">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`font-mono tabular-nums text-xs font-bold px-2.5 py-0.5 rounded ${badgeClass}`}>
                          CBO {det.cbo_formatado}
                        </span>
                        {isSalaryWin && (
                          <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                            Maior salário mediano
                          </span>
                        )}
                      </div>
                      <h3 className="font-heading text-xl font-bold text-slate-950 leading-snug">
                        {tituloNatural}
                      </h3>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        Família <span className="tabular-nums">{det.hierarquia.familia.codigo}</span>: {familiaNatural}
                      </p>
                    </div>

                    {/* Salários (microcopy "Faixa comum", sem borda pesada) */}
                    <div className="rounded-lg bg-[#F8FAFC] p-3.5 space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                        Salário mediano de admissão (CLT — geral)
                      </p>
                      <p className="font-heading text-2xl font-bold text-[#0A2540] tabular-nums">
                        {formatCurrencyBrl(g?.salario_admissao_mediano ?? g?.salario_admissao_medio)}
                      </p>
                      <p className="text-xs text-slate-600 tabular-nums">
                        Média geral: {formatCurrencyBrl(g?.salario_admissao_medio)} · Faixa P25–P75:{" "}
                        {formatCurrencyBrl(g?.salario_admissao_p25)} a {formatCurrencyBrl(g?.salario_admissao_p75)}
                      </p>
                      <p className="text-[11px] text-slate-500">
                        A faixa P25–P75 indica aproximadamente os 50% centrais dos salários de admissão válidos (não é piso nem teto salarial).
                      </p>
                    </div>

                    {/* Vagas e 45+ */}
                    <div className="grid grid-cols-2 gap-2.5">
                      <div className="rounded-lg bg-[#F8FAFC] p-3">
                        <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                          Admissões gerais (12m)
                        </span>
                        <span className="text-base font-bold text-slate-900 tabular-nums">
                          {formatIntegerPtBr(g?.admissoes)}
                        </span>
                        <span
                          className={`block text-xs font-semibold tabular-nums ${
                            (g?.saldo ?? 0) >= 0 ? "text-emerald-700" : "text-red-700"
                          }`}
                        >
                          Saldo: {(g?.saldo ?? 0) >= 0 ? `+${formatIntegerPtBr(g?.saldo)}` : formatIntegerPtBr(g?.saldo)}
                        </span>
                      </div>

                      <div className="rounded-lg bg-[#F8FAFC] p-3">
                        <span className="text-[11px] font-semibold uppercase text-slate-500 block">
                          Contratações 45+
                        </span>
                        <span className="text-base font-bold text-slate-900 tabular-nums inline-flex items-center gap-1">
                          <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                          {formatIntegerPtBr(r45?.admissoes)}
                        </span>
                        <span className="block text-xs text-slate-600 tabular-nums">
                          {r45 ? `${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}% das vagas` : "—"}
                        </span>
                      </div>
                    </div>

                    {/* Top 3 UFs */}
                    {det.mercado_caged_12m.por_uf.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#BA2221]" aria-hidden="true" />
                          <span>Estados que mais contratam</span>
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {det.mercado_caged_12m.por_uf.slice(0, 3).map((u) => (
                            <span
                              key={u.uf}
                              className="text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800 tabular-nums"
                            >
                              <strong>{u.uf}</strong>: {formatCurrencyBrl(u.salario_admissao_mediano)}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Principais atividades */}
                    {det.qualificacao_qbq.atividades_cbo.length > 0 && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                          Atividades típicas (CBO / MTE)
                        </p>
                        <ul className="space-y-1 text-xs sm:text-sm text-slate-700">
                          {det.qualificacao_qbq.atividades_cbo.slice(0, 4).map((ativ) => (
                            <li key={ativ} className="flex items-start gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0A2540] shrink-0 mt-0.5" aria-hidden="true" />
                              <span>{ativ}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {href && (
                    <div className="pt-3 border-t border-slate-100">
                      <Link
                        href={href}
                        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540] hover:text-[#BA2221] transition-colors"
                      >
                        <span>Ver ficha completa de {tituloNatural}</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </Link>
                    </div>
                  )}
                </article>
              );
            })}
          </div>

          <ToolNextStepsCard toolSlug="comparador-profissoes" />
        </div>
      )}
    </div>
  );
}
