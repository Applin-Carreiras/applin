"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowUpDown, Flame, Search } from "lucide-react";

export interface HomeCategoryPill {
  id: string;
  label: string;
  queryValue: string;
}

export const HOME_CATEGORY_PILLS: readonly HomeCategoryPill[] = [
  { id: "todos", label: "Todos", queryValue: "" },
  { id: "dicas-curriculo", label: "Dicas de Currículo", queryValue: "curriculo" },
  { id: "modelos-exemplos", label: "Modelos e Exemplos", queryValue: "oficios-praticos" },
  { id: "whatsapp-envios", label: "WhatsApp e Envios", queryValue: "whatsapp-abordagem" },
];

interface HeroSearchProps {
  activeCategory?: string;
  activeSort?: string;
  totalArticles?: number;
}

export default function HeroSearch({
  activeCategory = "todos",
  activeSort = "recentes",
  totalArticles,
}: HeroSearchProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const currentCategory = (searchParams ? searchParams.get("categoria") : null) || activeCategory;
  const currentSort = (searchParams ? searchParams.get("ordem") : null) || activeSort;

  function handleSortChange(newSort: string) {
    const params = new URLSearchParams();
    if (currentCategory && currentCategory !== "todos") {
      params.set("categoria", currentCategory);
    }
    if (newSort && newSort !== "recentes") {
      params.set("ordem", newSort);
    }
    const query = params.toString();
    const targetUrl = query ? `/?${query}` : "/";
    router.push(targetUrl, { scroll: false });
  }

  return (
    <div className="w-full space-y-5 sm:space-y-6">
      {/* CARD PRINCIPAL DARK NAVY (#0B1528) */}
      <section
        aria-label="Apresentação da Home e busca de guias"
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0B1528] text-white px-5 py-8 sm:px-10 sm:py-12 md:py-14 shadow-xl border border-slate-800/80"
      >
        {/* Glows sutis decorativos */}
        <div
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-600/10 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-4xl text-center">
          {/* Identificador / Badge */}
          <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs sm:text-sm font-semibold tracking-wide text-blue-200 mb-4 backdrop-blur-xs">
            <span>Portal Editorial Applin</span>
            {typeof totalArticles === "number" && totalArticles > 0 && (
              <>
                <span className="text-white/40">•</span>
                <span>{totalArticles} guias gratuitos</span>
              </>
            )}
          </div>

          {/* H1 Principal */}
          <h1
            id="home-main-title"
            className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight sm:leading-tight"
          >
            Guias práticos e mensagens prontas para quem faz o Brasil funcionar
          </h1>

          {/* Subtítulo para público sênior e autônomos */}
          <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl text-slate-200/90 leading-relaxed max-w-2xl mx-auto">
            Modelos simples de currículo, mensagens para WhatsApp e orientações diretas para trabalhadores maduros, autônomos e ofícios essenciais.
          </p>

          {/* Formulário de Busca Nativo */}
          <form
            action="/busca"
            method="get"
            role="search"
            className="mt-6 sm:mt-8 max-w-2xl mx-auto"
          >
            <div className="relative flex items-center">
              <label htmlFor="home-hero-search-input" className="sr-only">
                Pesquisar guias, modelos e mensagens prontas
              </label>
              <input
                id="home-hero-search-input"
                type="search"
                name="q"
                required
                aria-label="Buscar guias, mensagens e modelos de currículo"
                placeholder='Ex: "mensagem para recrutador", "currículo de motorista", "sem experiência"...'
                className="w-full min-h-[56px] rounded-xl sm:rounded-2xl bg-white text-zinc-900 pl-4 sm:pl-6 pr-14 sm:pr-16 text-base sm:text-lg placeholder:text-zinc-500 shadow-lg focus-visible:outline-2 focus-visible:outline-blue-400 focus-visible:outline-offset-2 border border-white/20"
              />
              <button
                type="submit"
                aria-label="Buscar no portal"
                className="absolute right-1.5 sm:right-2 inline-flex min-h-[48px] min-w-[48px] items-center justify-center rounded-lg sm:rounded-xl bg-[#0F2D59] hover:bg-[#163f7c] text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
              >
                <Search className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
              </button>
            </div>
          </form>

          {/* Linha de Atalhos Rápidos com Chips Clicáveis */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs sm:text-sm text-blue-200/90">
            <span className="font-bold flex items-center gap-1 text-amber-300">
              <Flame className="h-4 w-4" aria-hidden="true" />
              <span>Mais lidos:</span>
            </span>
            <Link
              href="/blog/como-enviar-curriculo-pelo-whatsapp"
              className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 hover:text-white transition-colors cursor-pointer border border-white/10"
            >
              01. Enviar pelo WhatsApp
            </Link>
            <Link
              href="/blog/curriculo-ats-o-que-e"
              className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 hover:text-white transition-colors cursor-pointer border border-white/10"
            >
              02. Objetivo no Currículo
            </Link>
            <Link
              href="/blog/curriculo-auxiliar-de-producao"
              className="rounded-full bg-white/10 px-3 py-1 hover:bg-white/20 hover:text-white transition-colors cursor-pointer border border-white/10"
            >
              03. Auxiliar de Produção
            </Link>
          </div>
        </div>
      </section>

      {/* BARRA DE FILTROS & ORDENAÇÃO LOGO ABAIXO DO CARD ESCURO */}
      <nav
        aria-label="Filtrar artigos por tema na página inicial"
        className="w-full flex flex-col md:flex-row md:items-center md:justify-between gap-3 pt-1"
      >
        {/* Pills de Categorias */}
        <div
          role="tablist"
          aria-orientation="horizontal"
          className="flex items-center gap-2 sm:gap-2.5 overflow-x-auto pb-2 pt-1 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-none"
        >
          {HOME_CATEGORY_PILLS.map((pill) => {
            const isMatch =
              pill.id === "todos"
                ? !currentCategory || currentCategory === "todos"
                : currentCategory === pill.id || currentCategory === pill.queryValue;

            const params = new URLSearchParams();
            if (pill.queryValue) {
              params.set("categoria", pill.queryValue);
            }
            if (currentSort && currentSort !== "recentes") {
              params.set("ordem", currentSort);
            }
            const queryStr = params.toString();
            const href = queryStr ? `/?${queryStr}` : "/";

            return (
              <Link
                key={pill.id}
                href={href}
                scroll={false}
                role="tab"
                aria-selected={isMatch}
                className={`inline-flex items-center justify-center shrink-0 min-h-[48px] px-4 sm:px-5 py-2.5 rounded-full text-sm sm:text-base font-semibold transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white select-none cursor-pointer ${
                  isMatch
                    ? "bg-[#0B1528] text-white dark:bg-white dark:text-zinc-950 border border-[#0B1528] dark:border-white shadow-sm ring-2 ring-slate-900/10 dark:ring-white/10"
                    : "bg-white text-zinc-800 hover:bg-zinc-100 border border-zinc-300 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-700 dark:hover:bg-zinc-800"
                }`}
              >
                <span>{pill.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Seletor de Ordenação */}
        <div className="flex items-center self-end md:self-auto shrink-0 gap-2">
          <label
            htmlFor="home-sort-select"
            className="text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400 flex items-center gap-1.5 sr-only sm:not-sr-only"
          >
            <ArrowUpDown className="h-4 w-4 text-zinc-500" aria-hidden="true" />
            <span>Ordenar:</span>
          </label>
          <div className="relative">
            <select
              id="home-sort-select"
              value={currentSort}
              onChange={(e) => handleSortChange(e.target.value)}
              aria-label="Ordenar artigos"
              className="min-h-[48px] rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm font-semibold text-zinc-800 dark:text-zinc-200 shadow-xs focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white cursor-pointer"
            >
              <option value="recentes">Mais recentes</option>
              <option value="rapida">Leitura rápida</option>
              <option value="az">Ordem alfabética (A-Z)</option>
            </select>
          </div>
        </div>
      </nav>
    </div>
  );
}
