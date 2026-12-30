"use client";

import { useEffect, useMemo, useState, useCallback, Fragment } from "react";
import Link from "next/link";
import {
  Search,
  Copy,
  Check,
  X,
  Briefcase,
  Building2,
  TrendingUp,
  AlertCircle,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import {
  fetchProfissoesSearchDatasets,
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  getProfissaoHref,
  normalizeCboSearchText,
  searchCboOccupations,
  type CboSearchResult,
  type ProfissoesManifest,
  type ProfissoesSearchDatasets,
} from "@/lib/editorial/profissoes";
import ToolNextStepsCard from "./ToolNextStepsCard";
import { trackToolCompleted } from "@/lib/analytics/posthog";

interface ConsultaCboToolProps {
  initialManifest: ProfissoesManifest | null;
}

const FALLBACK_QUICK_QUERIES = [
  "Faxineiro",
  "Auxiliar de limpeza",
  "Porteiro",
  "Motorista",
  "Operador de caixa",
  "Pedreiro",
  "Auxiliar administrativo",
  "Cuidador",
] as const;

const PAGE_SIZE = 15;

/**
 * Destaca o termo buscado (insensível a acentos) com <mark> limpo sem fundo amarelo.
 */
function HighlightedMatch({ text, query }: { text: string; query: string }) {
  const cleanQuery = normalizeCboSearchText(query);
  if (!cleanQuery || cleanQuery.length < 2) return <>{text}</>;

  const normChars: string[] = [];
  const indexMap: number[] = [];
  for (let i = 0; i < text.length; i++) {
    const piece = text[i].normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    for (let j = 0; j < piece.length; j++) {
      normChars.push(piece[j]);
      indexMap.push(i);
    }
  }
  const normText = normChars.join("");
  const matchIdx = normText.indexOf(cleanQuery);
  if (matchIdx === -1) return <>{text}</>;

  const startOrig = indexMap[matchIdx];
  const endOrig = indexMap[matchIdx + cleanQuery.length - 1] + 1;

  return (
    <Fragment>
      {text.slice(0, startOrig)}
      <mark className="bg-transparent font-bold text-[#0A2540]">{text.slice(startOrig, endOrig)}</mark>
      {text.slice(endOrig)}
    </Fragment>
  );
}

export default function ConsultaCboTool({ initialManifest }: ConsultaCboToolProps) {
  const [query, setQuery] = useState("");
  const [apenasAtivas, setApenasAtivas] = useState(true);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [datasets, setDatasets] = useState<ProfissoesSearchDatasets | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedCbo, setCopiedCbo] = useState<string | null>(null);

  const loadDatasets = useCallback(async (force = false) => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchProfissoesSearchDatasets(force);
      setDatasets(data);
    } catch {
      setErrorMsg("Não foi possível carregar a tabela oficial da CBO agora. Verifique sua conexão e tente novamente.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDatasets(false);
      if (typeof window !== "undefined") {
        const qParam = new URLSearchParams(window.location.search).get("q");
        if (qParam && qParam.trim()) {
          setQuery(qParam.trim());
        }
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDatasets]);

  const quickChips = useMemo(() => {
    if (initialManifest?.ocupacoes_destaque && initialManifest.ocupacoes_destaque.length > 0) {
      return initialManifest.ocupacoes_destaque.slice(0, 8).map((item) => ({
        label: formatPortugueseJobTitle(item.titulo.split("(")[0].trim()),
        query: formatPortugueseJobTitle(item.titulo.split("(")[0].trim()),
      }));
    }
    return FALLBACK_QUICK_QUERIES.map((q) => ({ label: q, query: q }));
  }, [initialManifest]);

  const results: CboSearchResult[] = useMemo(() => {
    if (!datasets || !query.trim()) return [];
    return searchCboOccupations(query, datasets.index.itens, datasets.sinonimos.itens, {
      apenasAtivas,
      limit: 60,
    });
  }, [datasets, query, apenasAtivas]);

  const visibleResults = useMemo(() => results.slice(0, visibleCount), [results, visibleCount]);

  const handleSelectChip = (term: string) => {
    setQuery(term);
    setVisibleCount(PAGE_SIZE);
  };

  const handleCopyCbo = async (cboFormatado: string) => {
    try {
      await navigator.clipboard.writeText(cboFormatado);
      trackToolCompleted("consulta-cbo", "copy_code");
    } catch {
      // Fallback silencioso
    }
    setCopiedCbo(cboFormatado);
    setTimeout(() => {
      setCopiedCbo((prev) => (prev === cboFormatado ? null : prev));
    }, 2000);
  };

  const totalAtivas =
    datasets?.index.itens.filter((i) => i.ativa).length ??
    initialManifest?.totais.ocupacoes_ativas ??
    2725;
  const totalSinonimos =
    datasets?.sinonimos.total ?? initialManifest?.totais.sinonimos ?? 7716;
  const janelaInicio = initialManifest?.controle_temporal.janela_caged_inicio;
  const janelaFim =
    datasets?.index.periodo_referencia_caged ??
    initialManifest?.controle_temporal.periodo_referencia_caged;

  const hasQuery = query.trim().length > 0;

  return (
    <div className="space-y-6">
      {/* ─── Campo de Busca Principal (WCAG 2.2 AAA, toque >= 52px) ─── */}
      <div>
        <label
          htmlFor="consulta-cbo-input"
          className="block font-heading text-lg sm:text-xl font-bold text-[#0A2540] mb-2"
        >
          Digite o nome do cargo, um sinônimo ou o código CBO
        </label>
        <p className="text-sm text-slate-600 mb-3 leading-relaxed">
          Exemplo: <span className="font-semibold text-slate-800">auxiliar de limpeza</span>,{" "}
          <span className="font-semibold text-slate-800">porteiro</span>,{" "}
          <span className="font-semibold text-slate-800">caminhoneiro</span> ou{" "}
          <span className="font-semibold text-slate-800">5143-20</span>.
        </p>

        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500 pointer-events-none"
            aria-hidden="true"
          />
          <input
            id="consulta-cbo-input"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleCount(PAGE_SIZE);
            }}
            placeholder="Ex.: auxiliar de limpeza, motorista ou 5143-20"
            autoComplete="off"
            spellCheck={false}
            className="w-full min-h-[54px] rounded-xl border-2 border-slate-300 bg-white pl-12 pr-12 py-3 text-base sm:text-lg text-slate-950 placeholder:text-slate-400 focus-visible:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0A2540] transition-colors"
          />
          {hasQuery && (
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setVisibleCount(PAGE_SIZE);
              }}
              aria-label="Limpar busca"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-10 h-10 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Barra de metadados e toggle de códigos inativos */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm text-slate-600">
          <p className="tabular-nums">
            Base oficial MTE:{" "}
            <strong className="text-slate-900">{formatIntegerPtBr(totalAtivas)}</strong> ocupações ativas e{" "}
            <strong className="text-slate-900">{formatIntegerPtBr(totalSinonimos)}</strong> sinônimos
            {janelaInicio && janelaFim ? ` · Novo CAGED (${janelaInicio} a ${janelaFim})` : ""}
          </p>

          <label className="inline-flex items-center gap-2 cursor-pointer select-none min-h-[36px]">
            <input
              type="checkbox"
              checked={!apenasAtivas}
              onChange={(e) => setApenasAtivas(!e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#0A2540] focus-visible:outline-2 focus-visible:outline-[#0A2540]"
            />
            <span className="text-slate-700 font-medium">Incluir códigos antigos/inativos</span>
          </label>
        </div>
      </div>

      {/* ─── Sugestões rápidas (Chips) ─── */}
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
          Buscas populares (clique para consultar)
        </p>
        <div className="flex flex-wrap gap-2">
          {quickChips.map((chip) => (
            <button
              key={`${chip.label}-${chip.query}`}
              type="button"
              onClick={() => handleSelectChip(chip.label)}
              className="min-h-[38px] px-3.5 py-2 rounded-full border border-slate-200 bg-slate-50 text-sm font-medium text-[#0A2540] normal-case hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
            >
              {chip.label}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Estado de Erro ─── */}
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#BA2221] shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-sm text-red-900 leading-relaxed">{errorMsg}</p>
          </div>
          <button
            type="button"
            onClick={() => void loadDatasets(true)}
            className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-lg bg-[#0A2540] text-white text-sm font-semibold hover:bg-[#061526] transition-colors shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>Tentar novamente</span>
          </button>
        </div>
      )}

      {/* ─── Estado de Carregamento ─── */}
      {loading && hasQuery && !errorMsg && (
        <div
          aria-live="polite"
          className="rounded-xl bg-slate-50 p-6 text-center text-sm text-slate-600"
        >
          Carregando tabela oficial da CBO 2002...
        </div>
      )}

      {/* ─── Resultados da Busca ─── */}
      {!loading && !errorMsg && hasQuery && (
        <div aria-live="polite" className="space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-2.5">
            <p className="text-sm font-semibold text-slate-700 tabular-nums">
              {results.length === 0
                ? `Nenhuma ocupação encontrada para "${query.trim()}".`
                : results.length === 1
                  ? "1 ocupação encontrada"
                  : `${results.length}${results.length >= 60 ? "+" : ""} ocupações encontradas`}
            </p>
          </div>

          {results.length === 0 ? (
            <div className="rounded-xl bg-slate-50 p-6 text-center space-y-2">
              <p className="text-base font-semibold text-slate-900">
                Não encontramos esse termo na tabela CBO 2002.
              </p>
              <p className="text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                Tente usar palavras mais simples (ex.: <strong>motorista</strong> em vez de{" "}
                <em>motorista categoria D</em>), buscar por outro sinônimo do cargo ou digitar os
                primeiros 4 dígitos da família CBO.
              </p>
            </div>
          ) : (
            <ul className="space-y-3.5" role="list">
              {visibleResults.map(({ item, matchedSinonimo }) => {
                const isCopied = copiedCbo === item.cbo_formatado;
                const profissaoHref = getProfissaoHref(item.slug, item.prioritaria_mvp);
                const tituloNatural = formatPortugueseJobTitle(item.titulo);
                const familiaNatural = formatPortugueseJobTitle(item.familia_titulo);
                const sinonimoNatural = matchedSinonimo ? formatPortugueseJobTitle(matchedSinonimo) : null;

                return (
                  <li
                    key={item.cbo}
                    className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5 hover:border-[#0A2540]/40 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center font-mono tabular-nums text-base sm:text-lg font-bold tracking-wide px-2.5 py-0.5 rounded-lg bg-[#0A2540] text-white">
                            CBO {item.cbo_formatado}
                          </span>
                          {!item.ativa && (
                            <span className="inline-flex items-center text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                              Código antigo
                            </span>
                          )}
                          {sinonimoNatural && (
                            <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                              Sinônimo:&nbsp;<HighlightedMatch text={sinonimoNatural} query={query} />
                            </span>
                          )}
                        </div>

                        <h3 className="font-heading text-lg sm:text-xl font-bold text-slate-950 leading-snug">
                          <HighlightedMatch text={tituloNatural} query={query} />
                        </h3>

                        <p className="text-xs sm:text-sm text-slate-600 flex items-start gap-1.5">
                          <Building2 className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>
                            Família <strong className="tabular-nums">{item.familia_codigo}</strong>: {familiaNatural}
                          </span>
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => void handleCopyCbo(item.cbo_formatado)}
                        className={`inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 rounded-xl text-sm font-bold border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors shrink-0 cursor-pointer ${
                          isCopied
                            ? "bg-[#F0FDF4] text-[#15803D] border-[#15803D]"
                            : "bg-slate-50 text-[#0A2540] border-slate-300 hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540]"
                        }`}
                      >
                        {isCopied ? (
                          <>
                            <Check className="w-4 h-4" aria-hidden="true" />
                            <span>Copiado ✓</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-4 h-4" aria-hidden="true" />
                            <span>Copiar CBO</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* KPIs de Mercado (sem bordas aninhadas, apenas fundo sutil #F8FAFC) */}
                    {item.tem_caged && (
                      <div className="mt-4 pt-3.5 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="rounded-md bg-[#F8FAFC] px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            Salário mediano (geral)
                          </span>
                          <span className="text-base font-bold text-[#0A2540] tabular-nums">
                            {formatCurrencyBrl(item.salario_admissao_mediano ?? item.salario_admissao_medio)}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#F8FAFC] px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            Admissões CLT (12m)
                          </span>
                          <span className="text-base font-bold text-slate-900 tabular-nums inline-flex items-center gap-1">
                            <Briefcase className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                            {formatIntegerPtBr(item.admissoes_12m)}
                          </span>
                        </div>
                        <div className="rounded-md bg-[#F8FAFC] px-3 py-2">
                          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 block">
                            Contratações 45+ (12m)
                          </span>
                          <span className="text-base font-bold text-slate-900 tabular-nums inline-flex items-center gap-1">
                            <TrendingUp className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                            {formatIntegerPtBr(item.admissoes_45_mais_12m)}
                          </span>
                        </div>
                      </div>
                    )}

                    {profissaoHref && (
                      <div className="mt-3 pt-2 border-t border-slate-100 flex justify-end">
                        <Link
                          href={profissaoHref}
                          className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540] hover:text-[#BA2221] transition-colors"
                        >
                          <span>Ver ficha completa da profissão</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}

          {results.length > visibleCount && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center justify-center min-h-[44px] px-6 py-2.5 rounded-xl border-2 border-[#0A2540] text-sm font-bold text-[#0A2540] hover:bg-[#0A2540] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
              >
                Mostrar mais ocupações ({results.length - visibleCount} restantes)
              </button>
            </div>
          )}

          <ToolNextStepsCard toolSlug="consulta-cbo" />
        </div>
      )}

      {/* ─── Estado Inicial: Top Ocupações 45+ do Manifesto (SSR imediato) ─── */}
      {!hasQuery && initialManifest?.ocupacoes_destaque && initialManifest.ocupacoes_destaque.length > 0 && (
        <div className="pt-2 space-y-3">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#BA2221] inline-block" aria-hidden="true" />
            <h2 className="font-heading text-lg sm:text-xl font-bold text-[#0A2540]">
              Ocupações CBO que mais contratam profissionais 45+ (12 meses)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-stretch">
            {initialManifest.ocupacoes_destaque.slice(0, 6).map((occ) => (
              <button
                key={occ.cbo}
                type="button"
                onClick={() => handleSelectChip(occ.cbo_formatado)}
                className="h-full flex flex-col justify-between text-left rounded-xl border border-slate-200 bg-slate-50/70 p-4 hover:border-[#0A2540] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-mono tabular-nums text-xs font-bold px-2 py-0.5 rounded bg-[#0A2540] text-white">
                      {occ.cbo_formatado}
                    </span>
                    {(occ.salario_admissao_mediano_45_mais ?? occ.salario_admissao_mediano) !== null && (
                      <span className="text-xs font-semibold text-slate-700 tabular-nums">
                        {occ.salario_admissao_mediano_45_mais != null ? "Mediana 45+: " : "Mediana geral: "}
                        {formatCurrencyBrl(occ.salario_admissao_mediano_45_mais ?? occ.salario_admissao_mediano)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                    {formatPortugueseJobTitle(occ.titulo)}
                  </p>
                </div>
                {occ.admissoes_45_mais_12m !== null && (
                  <p className="mt-2 text-xs text-slate-600 tabular-nums">
                    {formatIntegerPtBr(occ.admissoes_45_mais_12m)} contratações 45+ nos últimos 12 meses
                  </p>
                )}
              </button>
            ))}
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            {initialManifest.rastreabilidade.citacao_pronta} Os valores representam salários de admissão CLT (Novo CAGED).
          </p>
        </div>
      )}
    </div>
  );
}
