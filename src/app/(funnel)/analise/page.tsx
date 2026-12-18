import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  ShieldCheck,
  Sparkles,
  Target,
} from "lucide-react";
import FunnelChat from "@/components/funnel/FunnelChat";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const metadata: Metadata = {
  title: "Seu currículo passa na triagem? Raio-X ATS | Applin Carreiras",
  description:
    "Envie seu currículo em PDF ou Word, veja uma prévia técnica gratuita na hora e desbloqueie sua nota ATS, pontos fortes e 3 ajustes prioritários por R$ 9,90 no Pix.",
  alternates: {
    canonical: "https://applin.com.br/analise",
  },
};

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  return (
    <div className="px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        {enabled ? (
          <>
            {/* Primeira dobra em 2 colunas estilo Enhancv */}
            <div className="grid items-start gap-8 lg:grid-cols-12">
              {/* Coluna Esquerda: Promessa + Chat/Upload aberto */}
              <div className="lg:col-span-7">
                <div className="mb-5">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2540]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
                    <Sparkles className="h-3.5 w-3.5 text-[#BA2221]" aria-hidden="true" />
                    Diagnóstico de Currículo para Sistemas ATS
                  </span>
                  <h1 className="mt-3 font-serif text-3xl font-bold leading-tight tracking-tight text-[#0A2540] sm:text-4xl">
                    Descubra por que seu currículo não passa na triagem das
                    empresas
                  </h1>
                  <p className="mt-3 text-base leading-relaxed text-slate-700">
                    Envie seu PDF ou Word para uma leitura inicial gratuita. Veja
                    se o arquivo está legível para robôs de seleção (Gupy,
                    Kenoby, Workable) e receba sua nota ATS com os{" "}
                    <strong className="text-[#0A2540]">
                      3 ajustes prioritários
                    </strong>{" "}
                    em linguagem simples.
                  </p>
                </div>

                <FunnelChat />
              </div>

              {/* Coluna Direita: Mockup Visual Realista do Relatório */}
              <aside
                aria-labelledby="mockup-raio-x-titulo"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6 lg:sticky lg:top-6 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                      Exemplo real do relatório
                    </p>
                    <h2
                      id="mockup-raio-x-titulo"
                      className="mt-0.5 font-serif text-lg font-bold text-[#0A2540]"
                    >
                      O que você recebe na tela + e-mail
                    </h2>
                  </div>
                  <span className="rounded-full bg-[#0A2540] px-2.5 py-1 text-[11px] font-bold text-white">
                    R$ 9,90 único
                  </span>
                </div>

                {/* Card simulado de Nota */}
                <div className="mt-4 rounded-xl bg-[#0A2540] p-4 text-white">
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-white/75">
                      Nota de Aderência ATS
                    </span>
                    <span className="rounded bg-white/15 px-2 py-0.5 text-[11px] font-semibold">
                      Exemplo ilustrativo
                    </span>
                  </div>
                  <p className="mt-1 text-3xl font-extrabold">
                    74<span className="text-base font-normal text-white/75">/100</span>
                  </p>
                  <p className="mt-1.5 text-xs leading-relaxed text-white/90">
                    “Seu histórico prático está claro, mas o cabeçalho com
                    tabela e a falta de palavras-chave do cargo reduzem a
                    leitura automática na Gupy.”
                  </p>
                </div>

                {/* Exemplo de Pontos Fortes e Ajustes */}
                <div className="mt-4 space-y-3">
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-950">
                      2 Pontos Fortes Reais
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-emerald-900">
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        <span>
                          Experiência de 6 anos em controle de estoque e
                          conferência bem datada.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700" />
                        <span>
                          Objetivo profissional direto, sem textos genéricos.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3.5">
                    <p className="text-xs font-bold uppercase tracking-wider text-rose-950">
                      3 Ajustes Prioritários (Passo a Passo)
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-rose-900">
                      <li className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BA2221]" />
                        <span>
                          Remova duas colunas no topo para o sistema ler seu
                          telefone e cidade na ordem certa.
                        </span>
                      </li>
                      <li className="flex items-start gap-2">
                        <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#BA2221]" />
                        <span>
                          Inclua sistemas e rotinas usadas (ex.: Excel, NF-e,
                          inventário) na primeira experiência.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-[#0A2540]">
                      <Target className="h-3.5 w-3.5 text-[#BA2221]" />
                      Bônus: Aderência à Vaga Alvo (%)
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Se você informar o cargo ou colar a vaga, mostramos quais
                      requisitos você já atende e o que falta destacar.
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 rounded-xl border border-emerald-700/20 bg-emerald-50/60 px-3 py-2.5 text-xs font-semibold text-emerald-950">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700" />
                  <span>
                    Pagamento único de R$ 9,90 · Sem assinatura · Garantia de 7
                    dias
                  </span>
                </div>
              </aside>
            </div>

            {/* Bloco inferior de quebra de objeções — FAQ nativo HTML (<details>/<summary>) */}
            <section
              aria-labelledby="faq-analise-titulo"
              className="mx-auto mt-12 max-w-4xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
            >
              <h2
                id="faq-analise-titulo"
                className="font-serif text-2xl font-bold text-[#0A2540]"
              >
                Dúvidas frequentes antes de começar
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Transparência total sobre como funciona o Raio-X do Applin.
              </p>

              <div className="mt-5 divide-y divide-slate-200">
                <details className="group py-4" open>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                    <span>É assinatura mensal ou cobrança única?</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    <strong>Pagamento único de R$ 9,90 no Pix.</strong> Não há
                    mensalidade, não pedimos cartão de crédito e você não fica
                    preso a nenhum plano. Se houver qualquer falha técnica ou
                    você não ficar satisfeito, há garantia de reembolso integral
                    em até 7 dias conforme nossos{" "}
                    <a
                      href="/termos#reembolso"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-[#0A2540] underline"
                    >
                      Termos de Uso
                    </a>
                    .
                  </p>
                </details>

                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                    <span>Meu currículo e meus dados ficam expostos?</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    <strong>Não.</strong> Seu arquivo é armazenado em servidor
                    privado criptografado, usado apenas para gerar o seu
                    diagnóstico e removido automaticamente após 30 dias, em
                    conformidade com a LGPD.
                  </p>
                </details>

                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                    <span>
                      Funciona para currículo simples, autônomo ou trabalho
                      informal?
                    </span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    <strong>Sim.</strong> Nossa análise foi calibrada para a
                    realidade do mercado brasileiro — valorizando experiência
                    prática, trabalho autônomo, bicos e transição de carreira,
                    sem inventar dados que não estão no seu currículo.
                  </p>
                </details>

                <details className="group py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                    <span>Quanto tempo demora para receber o diagnóstico?</span>
                    <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="mt-2 text-sm leading-relaxed text-slate-700">
                    A leitura inicial do arquivo acontece na hora, antes mesmo
                    de qualquer pagamento. Após a confirmação automática do Pix,
                    o Raio-X completo aparece na própria tela em poucos
                    instantes e uma cópia permanente vai para o seu e-mail.
                  </p>
                </details>
              </div>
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
