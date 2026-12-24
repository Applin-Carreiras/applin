import type { Metadata } from "next";
import { Logo } from "@/components/brand/Logo";
import ToastNotification from "@/components/ui/ToastNotification";
import { defaultMetadata } from "../AppRootLayout";
import "../globals.css";

export const metadata: Metadata = {
  ...defaultMetadata,
  metadataBase: new URL("https://applin.com.br"),
  robots: { index: true, follow: true },
};

/**
 * Layout dedicado do funil (/analise) com Visão de Túnel:
 * - Zero menu de navegação, zero barra de indicadores, zero widget flutuante.
 * - Cabeçalho dark minimalista integrado ao fundo azul da abertura.
 * - Rodapé mínimo de conformidade (Privacidade, Termos e suporte).
 */
export default function FunnelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="[&:not(:has(#como-funciona))_header_a]:hidden flex min-h-screen flex-col bg-white text-[#0A2540]">
      <header className="border-b border-white/15 px-5 sm:px-8 bg-[#0A2540]">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between">
          <Logo
            variant="stacked"
            theme="dark"
            locale="pt"
            className="h-9 w-auto sm:h-10"
          />
          <a
            href="#como-funciona"
            className="inline-flex min-h-12 items-center gap-2 font-semibold text-white hover:underline"
          >
            Como funciona <span aria-hidden="true">↓</span>
          </a>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-sm text-slate-600">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="font-medium text-slate-700">
            © {new Date().getFullYear()} Applin Carreiras · Diagnóstico de
            Currículo ATS
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/privacidade#analise-curriculo"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A2540] underline hover:text-[#BA2221]"
            >
              Política de Privacidade
            </a>
            <a
              href="/termos#reembolso"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A2540] underline hover:text-[#BA2221]"
            >
              Termos de Uso
            </a>
            <a
              href="mailto:contato@applin.com.br"
              className="font-semibold text-[#0A2540] underline hover:text-[#BA2221]"
            >
              contato@applin.com.br
            </a>
          </div>
        </div>
      </footer>

      <ToastNotification />
    </div>
  );
}
