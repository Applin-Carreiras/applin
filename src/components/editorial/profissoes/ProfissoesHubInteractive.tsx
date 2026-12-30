"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Briefcase, Search, X } from "lucide-react";
import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  normalizeCboSearchText,
  type ProfissaoDestaque,
} from "@/lib/editorial/profissoes";

interface ProfissoesHubInteractiveProps {
  destaques: readonly ProfissaoDestaque[];
  totalAtivas: number;
}

type SalaryBand = "todas" | "ate_2000" | "2000_3500" | "acima_3500";
type SortMode = "admissoes_45" | "maior_salario";

const SALARY_BANDS: ReadonlyArray<{ readonly id: SalaryBand; readonly label: string }> = [
  { id: "todas", label: "Todas as faixas" },
  { id: "ate_2000", label: "Até R$ 2.000" },
  { id: "2000_3500", label: "R$ 2.000 a R$ 3.500" },
  { id: "acima_3500", label: "Acima de R$ 3.500" },
];

export default function ProfissoesHubInteractive({
  destaques,
  totalAtivas,
}: ProfissoesHubInteractiveProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [salaryBand, setSalaryBand] = useState<SalaryBand>("todas");
  const [sortMode, setSortMode] = useState<SortMode>("admissoes_45");

  const filtered = useMemo(() => {
    const q = normalizeCboSearchText(searchTerm);
    const digits = searchTerm.replace(/\D/g, "");

    const list = destaques.filter((item) => {
      if (q) {
        const titleNorm = normalizeCboSearchText(item.titulo);
        const matchText = titleNorm.includes(q);
        const matchCode = digits.length >= 2 && (item.cbo.includes(digits) || item.cbo_formatado.includes(searchTerm.trim()));
        if (!matchText && !matchCode) return false;
      }

      const sal = item.salario_admissao_mediano;
      if (salaryBand === "ate_2000" && (sal === null || sal > 2000)) return false;
      if (salaryBand === "2000_3500" && (sal === null || sal <= 2000 || sal > 3500)) return false;
      if (salaryBand === "acima_3500" && (sal === null || sal <= 3500)) return false;

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortMode === "maior_salario") {
        return (b.salario_admissao_mediano ?? -1) - (a.salario_admissao_mediano ?? -1);
      }
      return (b.admissoes_45_mais_12m ?? -1) - (a.admissoes_45_mais_12m ?? -1);
    });
  }, [destaques, searchTerm, salaryBand, sortMode]);

  const trimmedSearch = searchTerm.trim();
  const hasActiveFilters = trimmedSearch.length > 0 || salaryBand !== "todas";
  const cboSearchHref = trimmedSearch
    ? `/ferramentas/consulta-cbo?q=${encodeURIComponent(trimmedSearch)}`
    : "/ferramentas/consulta-cbo";

  return (
    <div className="space-y-6">
      {/* ─── Barra de Busca Larga (mesmo padrão de /ferramentas e /noticias) ─── */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder={`Filtrar entre as ${destaques.length} profissões em destaque (ex.: porteiro, pedreiro)...`}
            aria-label={`Filtrar entre as ${destaques.length} profissões em destaque`}
            className="w-full min-h-[48px] rounded-xl border border-slate-200 bg-white pl-11 pr-12 py-3 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 shadow-2xs focus-visible:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-[#0A2540] transition-all"
          />
          {searchTerm.length > 0 && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca de profissões"
              className="absolute right-1 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-11 h-11 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-slate-600">
          <p className="tabular-nums m-0">
            Exibindo <strong>{filtered.length}</strong> de <strong>{destaques.length}</strong> profissões em destaque.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSalaryBand("todas");
                }}
                className="inline-flex min-h-[36px] items-center font-semibold text-slate-700 underline underline-offset-2 hover:text-[#BA2221] cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
            <Link
              href={cboSearchHref}
              className="inline-flex items-center gap-1 font-bold text-[#0A2540] hover:text-[#BA2221] transition-colors"
            >
              <span>
                {trimmedSearch
                  ? `Buscar "${trimmedSearch}" nas ${formatIntegerPtBr(totalAtivas)} ocupações CBO`
                  : `Buscar em todas as ${formatIntegerPtBr(totalAtivas)} ocupações CBO (com sinônimos)`}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      {/* ─── Filtros Rápidos de Faixa Salarial + Ordenação ─── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar por faixa salarial">
          {SALARY_BANDS.map((band) => {
            const active = salaryBand === band.id;
            return (
              <button
                key={band.id}
                type="button"
                onClick={() => setSalaryBand(band.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-full text-xs sm:text-sm font-medium border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors cursor-pointer ${
                  active
                    ? "bg-[#0A2540] text-white border-[#0A2540]"
                    : "bg-white text-slate-700 border-slate-200 hover:border-[#0A2540] hover:text-[#0A2540]"
                }`}
              >
                {band.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 shrink-0">
          <label htmlFor="profissoes-sort" className="font-medium">
            Ordenar:
          </label>
          <select
            id="profissoes-sort"
            value={sortMode}
            onChange={(e) => setSortMode(e.target.value as SortMode)}
            className="min-h-[44px] rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs sm:text-sm font-semibold text-[#0A2540] focus-visible:outline-2 focus-visible:outline-[#0A2540]"
          >
            <option value="admissoes_45">Mais contratações 45+</option>
            <option value="maior_salario">Maior salário mediano</option>
          </select>
        </div>
      </div>

      {/* ─── Grade de 4 Colunas (alinhada a /ferramentas e /noticias) ─── */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-center space-y-2.5">
          <p className="text-base font-semibold text-slate-900">
            Nenhuma das {destaques.length} profissões em destaque corresponde a este filtro.
          </p>
          <p className="text-sm text-slate-600">
            Quer consultar entre todas as{" "}
            <strong className="tabular-nums">{formatIntegerPtBr(totalAtivas)}</strong> ocupações oficiais da CBO 2002?
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href={cboSearchHref}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-xl bg-[#0A2540] text-white text-sm font-bold hover:bg-[#061526] transition-colors"
            >
              <span>
                {trimmedSearch
                  ? `Buscar "${trimmedSearch}" na Consulta CBO Completa`
                  : "Abrir Consulta CBO Completa"}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSalaryBand("todas");
                }}
                className="inline-flex items-center min-h-[44px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 text-sm font-semibold hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
          {filtered.map((occ) => {
            const tituloNatural = formatPortugueseJobTitle(occ.titulo);
            return (
              <Link
                key={occ.cbo}
                href={`/profissoes/${occ.slug}`}
                className="h-full group flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-4 hover:border-[#0A2540] hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-all"
              >
                <div>
                  <span className="inline-block font-mono tabular-nums text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-[#0A2540] mb-2">
                    CBO {occ.cbo_formatado}
                  </span>

                  <h3 className="font-heading text-base font-bold text-slate-950 group-hover:text-[#BA2221] transition-colors leading-snug line-clamp-2">
                    {tituloNatural}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 space-y-1">
                  {occ.admissoes_45_mais_12m !== null && (
                    <p className="text-xs text-slate-600 flex items-center gap-1.5 tabular-nums">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      <span>
                        <strong className="text-slate-800">{formatIntegerPtBr(occ.admissoes_45_mais_12m)}</strong>{" "}
                        vagas 45+ (12m)
                      </span>
                    </p>
                  )}
                  <p className="text-sm font-bold text-[#0A2540] tabular-nums">
                    {formatCurrencyBrl(occ.salario_admissao_mediano)}
                    <span className="text-xs font-normal text-slate-500"> /mês (mediana)</span>
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Atalho discreto para a base completa de 2.725 CBOs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-xs sm:text-sm text-slate-600">
        <p className="tabular-nums">
          Exibindo <strong>{filtered.length}</strong> de <strong>{destaques.length}</strong> fichas prioritárias com análise completa.
        </p>
        <Link
          href={cboSearchHref}
          className="inline-flex items-center gap-1 font-bold text-[#0A2540] hover:text-[#BA2221] transition-colors"
        >
          <span>Pesquisar todas as {formatIntegerPtBr(totalAtivas)} ocupações CBO</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}
