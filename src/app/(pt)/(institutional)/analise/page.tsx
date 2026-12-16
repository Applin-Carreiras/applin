import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import FunnelChat from "@/components/funnel/FunnelChat";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const metadata: Metadata = {
  title: "Análise Gratuita de Currículo ATS | Applin Carreiras",
  description:
    "Descubra em 1 minuto se o seu currículo passa na triagem automática das empresas. Receba sua nota de 0 a 100 e orientações claras do que ajustar.",
  alternates: {
    canonical: "https://applin.com.br/analise",
  },
};

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  return (
    <div className="bg-[#F8FAFC] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-2xl">
        <div className="mb-7 text-center">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-700/25 bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wide text-emerald-900 sm:text-sm">
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>100% Gratuito · Sem Cadastro Prévio · Protegido pela LGPD</span>
          </div>

          <h1 className="font-serif text-3xl font-bold leading-tight text-[#0A2540] sm:text-4xl">
            Análise Gratuita de Currículo ATS
          </h1>
          <p className="mt-2.5 text-[17px] leading-relaxed text-slate-700">
            Descubra em 1 minuto se o seu currículo passa na triagem automática
            das empresas. Receba sua nota de 0 a 100 e orientações claras do que
            ajustar.
          </p>
        </div>

        {enabled ? (
          <FunnelChat />
        ) : (
          <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
            <h2 className="font-serif text-xl font-bold text-[#0A2540]">
              Análise temporariamente indisponível
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Enquanto finalizamos os ajustes da nova análise, você pode usar
              nosso Gerador de Currículo ATS 100% gratuito no navegador.
            </p>
            <Link
              href="/ferramentas"
              className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0A2540] px-6 text-sm font-bold text-white hover:bg-[#13385E]"
            >
              Acessar Ferramentas Gratuitas
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
