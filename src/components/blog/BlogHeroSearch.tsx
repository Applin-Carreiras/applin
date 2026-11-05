import Link from "next/link";
import { Search } from "lucide-react";

interface BlogHeroSearchProps {
  totalArticles?: number;
}

export default function BlogHeroSearch({ totalArticles }: BlogHeroSearchProps) {
  return (
    <section
      aria-label="Apresentação do blog e pesquisa"
      className="relative overflow-hidden rounded-2xl sm:rounded-3xl bg-[#0b1c33] dark:bg-zinc-900 text-white px-5 py-8 sm:px-10 sm:py-12 md:py-14 shadow-lg mb-8"
    >
      {/* Detalhe sutil de iluminação de fundo */}
      <div
        className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/10 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-4xl text-center">
        {/* Identificador / Marca da área */}
        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 text-xs sm:text-sm font-semibold tracking-wide text-blue-200 mb-4 backdrop-blur-xs">
          <span>Blog Editorial Applin</span>
          {typeof totalArticles === "number" && totalArticles > 0 && (
            <>
              <span className="text-white/40">•</span>
              <span>{totalArticles} guias práticos</span>
            </>
          )}
        </div>

        {/* H1 Principal com ritmo e Measure controlado */}
        <h1 className="text-2xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight sm:leading-tight">
          Guias práticos e mensagens prontas para quem faz o Brasil funcionar
        </h1>

        {/* Subtítulo / Promessa de valor */}
        <p className="mt-3 sm:mt-4 text-base sm:text-lg md:text-xl text-blue-100/90 leading-relaxed max-w-2xl mx-auto">
          Compare modelos reais, copie textos prontos e prepare-se para o mercado com orientações diretas para trabalhadores maduros, autônomos e ofícios essenciais.
        </p>

        {/* Formulário de Busca Integrado (Submete para /busca?q=...) */}
        <form
          action="/busca"
          method="get"
          role="search"
          className="mt-6 sm:mt-8 max-w-2xl mx-auto"
        >
          <div className="relative flex items-center">
            <label htmlFor="blog-hero-search-input" className="sr-only">
              Pesquisar guias, modelos e mensagens prontas
            </label>
            <input
              id="blog-hero-search-input"
              type="search"
              name="q"
              required
              aria-label="Buscar guias, mensagens e modelos de currículo"
              placeholder='Ex: "mensagem para recrutador", "currículo de motorista", "sem experiência"...'
              className="w-full min-h-[52px] sm:min-h-[56px] rounded-xl sm:rounded-2xl bg-white text-zinc-900 pl-4 sm:pl-5 pr-14 sm:pr-16 text-base sm:text-lg placeholder:text-zinc-500 shadow-md focus-visible:outline-2 focus-visible:outline-blue-400 focus-visible:outline-offset-2 border border-white/20"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="absolute right-1.5 sm:right-2 inline-flex min-h-[44px] min-w-[44px] sm:min-h-[48px] sm:min-w-[48px] items-center justify-center rounded-lg sm:rounded-xl bg-[#0f2d59] hover:bg-[#153f7c] text-white transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Search className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
            </button>
          </div>
        </form>

        {/* Termos sugeridos com toque rápido */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs text-blue-200/80">
          <span className="font-medium">Buscas frequentes:</span>
          <Link
            href="/busca?q=WhatsApp"
            className="rounded-md bg-white/10 px-2 py-0.5 hover:bg-white/20 hover:text-white transition-colors"
          >
            WhatsApp
          </Link>
          <Link
            href="/busca?q=50+anos"
            className="rounded-md bg-white/10 px-2 py-0.5 hover:bg-white/20 hover:text-white transition-colors"
          >
            50+ Anos
          </Link>
          <Link
            href="/busca?q=Porteiro"
            className="rounded-md bg-white/10 px-2 py-0.5 hover:bg-white/20 hover:text-white transition-colors"
          >
            Porteiro
          </Link>
          <Link
            href="/busca?q=Logística"
            className="rounded-md bg-white/10 px-2 py-0.5 hover:bg-white/20 hover:text-white transition-colors"
          >
            Logística
          </Link>
        </div>
      </div>
    </section>
  );
}
