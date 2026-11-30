"use client";

import { useMemo, useState, useTransition } from "react";
import type { JobCard, JobsCargoSummary, JobModality } from "@/lib/editorial/vagas";
import VagaCard from "./VagaCard";
import Link from "next/link";

interface VagasSearchClientProps {
  /** Vagas do cargo atual (ou todas se for o hub). Passadas como prop para evitar fetch no client. */
  jobs: JobCard[];
  /** Cargos disponíveis para o filtro de categoria. */
  cargos: JobsCargoSummary[];
  /** Cargo ativo no momento (slug), undefined no hub. */
  activeCargo?: string;
  /** Título da seção (ex.: "Todas as vagas" ou "Vagas de Desenvolvedor"). */
  heading?: string;
}

type ModalityFilter = JobModality | "todos";

const MODALITY_OPTIONS: { value: ModalityFilter; label: string }[] = [
  { value: "todos", label: "Todas" },
  { value: "presencial", label: "Presencial" },
  { value: "hibrido", label: "Híbrido" },
  { value: "remoto", label: "Remoto" },
];

const PAGE_SIZE = 20;

/**
 * Componente client para busca/filtro de vagas.
 * Não gera URLs indexáveis para query strings — os filtros operam exclusivamente
 * via estado local React, sem alterar a URL (compliance SEO).
 */
export default function VagasSearchClient({
  jobs,
  cargos,
  activeCargo,
  heading = "Vagas disponíveis",
}: VagasSearchClientProps) {
  const [query, setQuery] = useState("");
  const [modality, setModality] = useState<ModalityFilter>("todos");
  const [selectedCity, setSelectedCity] = useState<string>("todas");
  const [page, setPage] = useState(1);
  const [, startTransition] = useTransition();

  const cityOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const job of jobs) {
      const label = job.state === "BR" ? job.city : `${job.city} — ${job.state}`;
      if (!map.has(label)) map.set(label, label);
    }
    return Array.from(map.values()).sort((a, b) => a.localeCompare(b, "pt-BR"));
  }, [jobs]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (modality !== "todos" && job.modality !== modality) return false;
      if (selectedCity !== "todas") {
        const label = job.state === "BR" ? job.city : `${job.city} — ${job.state}`;
        if (label !== selectedCity) return false;
      }
      if (!q) return true;
      return (
        job.title.toLowerCase().includes(q) ||
        (job.company ?? "").toLowerCase().includes(q) ||
        job.city.toLowerCase().includes(q)
      );
    });
  }, [jobs, query, modality, selectedCity]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const visible = filtered.slice(0, page * PAGE_SIZE);
  const hasMore = page < totalPages;

  function handleQueryChange(e: React.ChangeEvent<HTMLInputElement>) {
    startTransition(() => {
      setQuery(e.target.value);
      setPage(1);
    });
  }

  function handleModalityChange(value: ModalityFilter) {
    startTransition(() => {
      setModality(value);
      setPage(1);
    });
  }

  return (
    <section aria-label="Busca e filtros de vagas">
      {/* ── Filtros ─────────────────────────────────────────────────── */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end">
        {/* Campo de busca livre */}
        <div className="flex-1">
          <label htmlFor="vagas-search" className="mb-1.5 block text-sm font-medium text-zinc-700">
            Buscar por título, empresa ou cidade
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-zinc-400" aria-hidden="true">
              <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.452 4.391l3.328 3.329a.75.75 0 1 1-1.06 1.06l-3.329-3.328A7 7 0 0 1 2 9Z" clipRule="evenodd" />
              </svg>
            </span>
            <input
              id="vagas-search"
              type="search"
              autoComplete="off"
              placeholder="Ex.: desenvolvedor, São Paulo, remoto…"
              value={query}
              onChange={handleQueryChange}
              className="w-full min-h-[44px] rounded-lg border border-zinc-300 bg-white pl-9 pr-4 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 outline-none transition focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>
        </div>

        {/* Filtro de Cidade / Região */}
        {cityOptions.length > 1 && (
          <div className="sm:w-56">
            <label htmlFor="vagas-city" className="mb-1.5 block text-sm font-medium text-zinc-700">
              Região / Cidade
            </label>
            <select
              id="vagas-city"
              value={selectedCity}
              onChange={(e) => {
                const val = e.target.value;
                startTransition(() => {
                  setSelectedCity(val);
                  setPage(1);
                });
              }}
              className="w-full min-h-[44px] rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm text-zinc-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="todas">Todas as regiões</option>
              {cityOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Filtro de modalidade */}
        <fieldset>
          <legend className="mb-1.5 block text-sm font-medium text-zinc-700">Modalidade</legend>
          <div className="flex flex-wrap gap-2" role="group">
            {MODALITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => handleModalityChange(opt.value)}
                aria-pressed={modality === opt.value}
                className={`min-h-[44px] rounded-lg border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] ${
                  modality === opt.value
                    ? "border-[#0A2540] bg-[#0A2540] text-white"
                    : "border-zinc-300 bg-white text-zinc-700 hover:border-[#0A2540]/50 hover:bg-zinc-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      {/* ── Links de cargo (atalhos indexáveis) ─────────────────────── */}
      {cargos.length > 0 && (
        <nav aria-label="Cargos em destaque" className="mb-8">
          <p className="mb-3 text-sm font-medium text-zinc-600">Buscar por área:</p>
          <div className="flex flex-wrap gap-2">
            {cargos.map((cargo) => (
              <Link
                key={cargo.slug}
                href={`/vagas/${cargo.slug}`}
                className={`inline-flex min-h-[36px] items-center rounded-full border px-4 py-1.5 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] ${
                  activeCargo === cargo.slug
                    ? "border-[#BA2221] bg-[#BA2221] text-white font-semibold"
                    : "border-zinc-200 bg-white text-zinc-700 hover:border-[#0A2540]/50 hover:bg-zinc-50"
                }`}
              >
                {cargo.label}
                <span className="ml-1.5 text-xs opacity-70">({cargo.activeCount})</span>
              </Link>
            ))}
          </div>
        </nav>
      )}

      {/* ── Resultado ─────────────────────────────────────────────── */}
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif text-xl font-bold text-[#0A2540]">{heading}</h2>
        <span className="text-sm text-zinc-500">
          {filtered.length === jobs.length
            ? `${jobs.length} vaga${jobs.length !== 1 ? "s" : ""}`
            : `${filtered.length} de ${jobs.length} vaga${jobs.length !== 1 ? "s" : ""}`}
        </span>
      </div>

      {visible.length > 0 ? (
        <>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
            {visible.map((job) => (
              <li key={job.id}>
                <VagaCard job={job} />
              </li>
            ))}
          </ul>

          {hasMore && (
            <div className="mt-8 flex justify-center">
              <button
                type="button"
                onClick={() => setPage((p) => p + 1)}
                className="min-h-[44px] rounded-lg border border-[#0A2540] px-8 py-2.5 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-[#0A2540] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
              >
                Carregar mais vagas ({filtered.length - page * PAGE_SIZE} restantes)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
          <p className="text-zinc-600 font-medium">Nenhuma vaga encontrada com esses filtros.</p>
          <p className="mt-1 text-sm text-zinc-500">Tente remover alguns filtros ou ampliar a busca.</p>
        </div>
      )}
    </section>
  );
}
