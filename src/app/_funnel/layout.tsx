import type { Metadata } from "next";
import Link from "next/link";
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
 * Layout dedicado do funil (/servicos/analisar-curriculo) com Visão de Túnel editorial:
 * - Cabeçalho azul-marinho sólido (#0A2540) com Logo oficial da tríade Applin.
 * - Fundo branco papel (#FFFFFF) para as etapas internas.
 * - Rodapé mínimo de conformidade (Privacidade, Termos e suporte).
 */
export default function FunnelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-[#1E293B]">
      <header className="sticky top-0 z-40 border-b border-[#16385C] bg-[#0A2540] text-white">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link
            href="/"
            aria-label="Ir para o início do Applin Carreiras"
            className="inline-flex items-center"
          >
            <Logo
              variant="stacked"
              theme="dark"
              locale="pt"
              className="h-9 w-auto sm:h-10"
            />
          </Link>

          <a
            href="#como-funciona"
            className="text-sm font-medium text-slate-200 transition-colors hover:text-white"
          >
            Como funciona ↓
          </a>
        </div>
      </header>

      <main id="main-content" className="w-full flex-1 overflow-x-hidden">
        {children}
      </main>

      <footer className="mt-auto border-t border-[#DCE3EC] bg-white py-6 text-xs text-[#526277]">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-3 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="font-medium text-[#526277]">
            © {new Date().getFullYear()} Applin Carreiras · Diagnóstico de
            Currículo ATS
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <a
              href="/privacidade#analise-curriculo"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A2540] underline underline-offset-2 hover:text-[#BA2221]"
            >
              Política de Privacidade
            </a>
            <a
              href="/termos#reembolso"
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A2540] underline underline-offset-2 hover:text-[#BA2221]"
            >
              Termos de Uso
            </a>
            <a
              href="mailto:contato@applin.com.br"
              className="font-semibold text-[#0A2540] underline underline-offset-2 hover:text-[#BA2221]"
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
