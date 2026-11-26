import type { ReactNode } from "react";
import Link from "next/link";

interface OfficialPageShellProps {
  kicker?: string;
  title: string;
  subtitle?: string;
  updatedAt?: string;
  children: ReactNode;
}

/**
 * Shell editorial limpo e enxuto para páginas oficiais e institucionais.
 * Server Component puro com largura de leitura controlada (720px) e WCAG AAA.
 */
export default function OfficialPageShell({
  kicker = "Applin Carreiras · Institucional",
  title,
  subtitle,
  updatedAt,
  children,
}: OfficialPageShellProps) {
  return (
    <main className="w-full min-h-screen bg-white pb-20">
      {/* Cabeçalho Editorial Limpo */}
      <header className="border-b border-slate-200 bg-slate-50/70 py-10 sm:py-14 px-4 sm:px-6">
        <div className="max-w-[720px] mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221] mb-2">
            {kicker}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#0A2540] leading-tight">
            {title}
          </h1>
          {subtitle ? (
            <p className="mt-3 text-base sm:text-lg text-slate-600 leading-relaxed">
              {subtitle}
            </p>
          ) : null}
          {updatedAt ? (
            <p className="mt-4 text-xs text-slate-500 font-medium">
              Última atualização: {updatedAt}
            </p>
          ) : null}
        </div>
      </header>

      {/* Corpo de Leitura Controlada (720px) */}
      <article className="max-w-[720px] mx-auto px-4 sm:px-6 py-10 sm:py-12 space-y-6 text-[17px] leading-[1.75] text-slate-800">
        {children}
      </article>

      {/* Navegação Oficial Discreta */}
      <footer className="max-w-[720px] mx-auto px-4 sm:px-6 pt-8 border-t border-slate-200">
        <nav
          aria-label="Páginas oficiais do Applin"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-slate-600"
        >
          <Link href="/" className="hover:text-[#0A2540] transition-colors">
            Início
          </Link>
          <Link href="/politica-editorial" className="hover:text-[#0A2540] transition-colors">
            Política Editorial
          </Link>
          <Link href="/politica-de-correcoes" className="hover:text-[#0A2540] transition-colors">
            Política de Correções
          </Link>
          <Link href="/contato-redacao" className="hover:text-[#0A2540] transition-colors">
            Contato da Redação
          </Link>
          <Link href="/ferramentas" className="hover:text-[#0A2540] transition-colors">
            Ferramentas Gratuitas
          </Link>
        </nav>
      </footer>
    </main>
  );
}
