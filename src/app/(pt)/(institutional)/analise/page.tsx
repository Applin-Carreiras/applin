import type { Metadata } from "next";
import Link from "next/link";
import FunnelChat from "@/components/funnel/FunnelChat";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const metadata: Metadata = {
  title: "Análise Gratuita de Currículo ATS | Applin Carreiras",
  description:
    "Envie seu currículo em PDF ou Word e receba um diagnóstico gratuito de aderência ATS com pontos fortes, pontos de melhoria e opção de revisão humana.",
  alternates: {
    canonical: "https://applin.com.br/analise",
  },
};

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mx-auto mb-8 max-w-2xl text-center">
        <span className="inline-block rounded-full bg-[#0A2540]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
          Análise de Currículo ATS
        </span>
        <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
          Descubra como seu currículo se sai na triagem das empresas
        </h1>
        <p className="mt-3 text-base leading-relaxed text-slate-600">
          Responda 3 perguntas rápidas, envie seu PDF ou Word e veja sua nota,
          seus pontos fortes e o que ajustar para aumentar suas chances de
          entrevista.
        </p>
      </div>

      {enabled ? (
        <FunnelChat />
      ) : (
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm">
          <h2 className="text-xl font-bold text-[#0A2540]">
            Análise temporariamente indisponível
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Enquanto finalizamos os ajustes da nova análise, você pode usar nosso
            Gerador de Currículo ATS 100% gratuito no navegador.
          </p>
          <Link
            href="/ferramentas"
            className="mt-5 inline-flex min-h-[48px] items-center justify-center rounded-xl bg-[#0A2540] px-6 text-sm font-bold text-white hover:bg-[#13385e]"
          >
            Acessar Ferramentas Gratuitas
          </Link>
        </div>
      )}
    </main>
  );
}
