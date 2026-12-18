import type { Metadata } from "next";
import { Lock } from "lucide-react";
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
 * - Cabeçalho minimalista com logo oficial + selo de ambiente seguro.
 * - Rodapé mínimo de conformidade (Privacidade, Termos e suporte).
 */
export default function FunnelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0A2540]">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center">
            <Logo
              variant="stacked"
              theme="light"
              locale="pt"
              className="h-9 w-auto sm:h-10"
            />
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-700/20 bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-900">
            <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>Ambiente seguro · Pix Mercado Pago</span>
          </div>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-600">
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
