import type { Metadata } from "next";
import Link from "next/link";
import FunnelChat from "@/components/funnel/FunnelChat";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const metadata: Metadata = {
  title: "Raio-X Profissional do seu Currículo ATS — R$ 9,90 no Pix | Applin Carreiras",
  description:
    "Envie seu currículo em PDF ou Word, pague R$ 9,90 no Pix e receba em instantes sua nota ATS, pontos fortes, 3 ajustes prioritários e aderência à vaga.",
  alternates: {
    canonical: "https://applin.com.br/analise",
  },
};

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  return (
    <div className="bg-[#F8FAFC] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-block rounded-full bg-[#0A2540]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
            Raio-X de Currículo ATS · R$ 9,90 no Pix
          </span>
          <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-[#0A2540] sm:text-4xl">
            Raio-X Profissional do seu Currículo ATS — R$ 9,90 no Pix
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Envie seu currículo em PDF ou Word, pague R$ 9,90 no Pix e receba em
            instantes sua nota ATS, pontos fortes, 3 ajustes prioritários e
            aderência à vaga.
          </p>
        </div>

        {enabled ? (
          <>
            <FunnelChat />

            <section
              aria-labelledby="exemplo-raio-x-titulo"
              className="mx-auto mt-10 max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                    Exemplo ilustrativo do relatório
                  </p>
                  <h2
                    id="exemplo-raio-x-titulo"
                    className="mt-1 font-serif text-xl font-bold text-[#0A2540]"
                  >
                    O que você recebe por R$ 9,90 no Pix
                  </h2>
                </div>
                <span className="rounded-full bg-[#0A2540] px-3 py-1 text-xs font-bold text-white">
                  Entrega imediata na tela + e-mail
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    1. Nota de Aderência ATS
                  </p>
                  <p className="mt-1 text-2xl font-extrabold text-[#0A2540]">
                    74<span className="text-sm font-normal text-slate-500">/100</span>
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Diagnóstico direto em linguagem simples sobre como os sistemas
                    de triagem (Gupy, Kenoby, Workable) leem o seu arquivo.
                  </p>
                </div>

                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    2. Aderência à Vaga Alvo
                  </p>
                  <p className="mt-1 text-sm font-bold text-[#0A2540]">
                    Requisitos atendidos × Lacunas
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600">
                    Comparação honesta com o cargo ou descrição da vaga informada,
                    sem inventar experiência que você não possui.
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-emerald-900">
                    3. 2 Pontos Fortes Reais
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-900">
                    O que já valoriza sua trajetória (incluindo experiência prática
                    ou autônoma) e deve ser mantido em destaque.
                  </p>
                </div>

                <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-rose-900">
                    4. 3 Ajustes Prioritários
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-rose-900">
                    O que mais trava sua triagem hoje e o passo prático para
                    corrigir no seu currículo (você pode editar grátis em{" "}
                    <Link href="/ferramentas" className="font-semibold underline">
                      /ferramentas
                    </Link>
                    ).
                  </p>
                </div>
              </div>

              <p className="mt-4 text-center text-xs text-slate-600">
                Pagamento único · Sem assinatura · Garantia de reembolso integral
                em 7 dias (
                <Link href="/termos#reembolso" className="font-semibold underline">
                  Termos
                </Link>
                ) · Arquivo removido automaticamente após 30 dias.
              </p>
            </section>
          </>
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
