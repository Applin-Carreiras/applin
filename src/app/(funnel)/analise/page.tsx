import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowUp,
  Check,
  ChevronDown,
  FileWarning,
  Heading,
  KeyRound,
  ShieldCheck,
  TrendingDown,
  X,
  Zap,
} from "lucide-react";
import AnaliseHeroExperience from "@/components/funnel/AnaliseHeroExperience";
import AnaliseReportMockup from "@/components/funnel/AnaliseReportMockup";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export const metadata: Metadata = {
  title:
    "Análise Completa de Currículo ATS por R$ 9,90 (Pix) | Applin",
  description:
    "Confira grátis se o texto do seu PDF ou Word pode ser lido no navegador. Por R$ 9,90 no Pix, receba a nota Applin, 3 ajustes prioritários e a comparação com a vaga.",
  alternates: {
    canonical: "https://applin.com.br/analise",
  },
};

const COMPARISON_ROWS = [
  {
    feature: "Verificação técnica de leitura do arquivo (texto, páginas e seções)",
    free: "Grátis",
    paid: "Incluso",
    freeIncluded: true,
  },
  {
    feature: "Sinalização básica de formato (contato, seções e extensão)",
    free: "Resumo",
    paid: "Detalhado",
    freeIncluded: true,
  },
  {
    feature: "Nota Applin de leitura e diagnóstico geral",
    free: null,
    paid: "Incluso",
    freeIncluded: false,
  },
  {
    feature: "Pontos fortes reais e 3 ajustes prioritários",
    free: null,
    paid: "Incluso",
    freeIncluded: false,
  },
  {
    feature: "Comparação com a vaga desejada (requisitos e lacunas)",
    free: null,
    paid: "Incluso",
    freeIncluded: false,
  },
  {
    feature: "Cópia por e-mail e link de recuperação do relatório",
    free: null,
    paid: "Incluso",
    freeIncluded: false,
  },
] as const;

export default function AnalisePage() {
  const enabled = isFunnelEnabled();

  if (!enabled) {
    return (
      <div className="bg-slate-50 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="font-sans text-2xl font-extrabold text-[#0A2540]">
            Análise temporariamente indisponível
          </h1>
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
      </div>
    );
  }

  return (
    <div className="font-sans">
      {/* SEÇÃO 1: HERO ESCURO GRADIENTE (ESTILO RESUME WORDED + ENHANCV) */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A2F] via-[#0D2B4E] to-[#1A2456] px-4 pb-16 pt-10 text-white sm:px-6 sm:pb-20 sm:pt-14">
        {/* Glow decorativo sutil */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-100">
              Análise de Currículo Applin · Pix único R$ 9,90
            </span>

            <h1 className="mt-4 font-serif text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl">
              Veja o que ajustar no seu currículo antes de enviar
            </h1>

            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Confira grátis se o texto do seu PDF ou Word pode ser lido. Por{" "}
              <strong className="text-emerald-300">R$ 9,90 no Pix</strong>,
              receba a nota Applin, 3 ajustes prioritários e a comparação com a
              vaga (você informa a vaga na etapa seguinte).
            </p>
            <p className="mt-2 text-xs font-semibold text-slate-300">
              Sem assinatura. 7 dias para pedir reembolso.
            </p>
          </div>

          <div className="mx-auto mt-8 max-w-3xl">
            <AnaliseHeroExperience />
          </div>
        </div>
      </section>

      {/* SEÇÃO 2: PREVIEW VISUAL DO PRODUTO ("ANTES VS. DEPOIS") */}
      <AnaliseReportMockup />

      {/* SEÇÃO 3: COMO FUNCIONA (3 PASSOS SIMPLES) */}
      <section
        aria-labelledby="como-funciona-titulo"
        className="bg-slate-50 px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <h2
              id="como-funciona-titulo"
              className="font-serif text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
            >
              Do envio do arquivo ao relatório completo
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 font-sans text-xl font-extrabold text-emerald-800">
                1
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-[#0A2540]">
                Envie seu arquivo para conferência
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Faça o upload do seu PDF ou Word. A checagem gratuita roda no
                próprio navegador para confirmar se o texto está legível.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-100 font-sans text-xl font-extrabold text-cyan-800">
                2
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-[#0A2540]">
                Informe a vaga e veja o resumo técnico
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Na etapa seguinte você pode colar a vaga ou cargo desejado e ver
                a checagem técnica do arquivo antes de decidir pelo pagamento.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 font-sans text-xl font-extrabold text-indigo-800">
                3
              </div>
              <h3 className="mt-4 font-sans text-lg font-extrabold text-[#0A2540]">
                Desbloqueie o relatório completo por R$ 9,90
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Receba a nota Applin, pontos fortes, 3 ajustes prioritários e a
                comparação com a vaga em um pagamento único via Pix.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 4: POR QUE O ATS REPROVA */}
      <section
        aria-labelledby="por-que-reprova-titulo"
        className="bg-white px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-6xl">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#BA2221]">
              O que pode deixar seu currículo difícil de ler e de encontrar
            </p>
            <h2
              id="por-que-reprova-titulo"
              className="mt-3 font-serif text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
            >
              Quatro problemas que atrapalham a leitura do seu currículo
            </h2>
          </div>

          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-100 text-rose-700">
                <FileWarning className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-sans text-base font-extrabold text-[#0A2540]">
                Tabelas, ícones e gráficos
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                O visual pode parecer bonito para você, mas muitos softwares de
                triagem leem esses elementos como texto em branco ou código
                quebrado.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                <KeyRound className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-sans text-base font-extrabold text-[#0A2540]">
                Falta de palavras-chave da vaga
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Se o recrutador busca por termos específicos da função e eles
                não estão no seu texto, você fica no fim da fila.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700">
                <TrendingDown className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-sans text-base font-extrabold text-[#0A2540]">
                Descrições sem resultado
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Listar apenas “obrigações do cargo” sem mostrar volume,
                ferramentas ou conquistas reduz sua nota de relevância.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-cyan-100 text-cyan-800">
                <Heading className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 font-sans text-base font-extrabold text-[#0A2540]">
                Títulos fora do padrão
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Seções criativas demais (ex.: “Minha Jornada”) confundem o
                sistema na hora de identificar sua “Experiência Profissional”.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 5: VERIFICAÇÃO TÉCNICA VS. DIAGNÓSTICO COMPLETO (R$ 9,90) */}
      <section
        aria-labelledby="comparativo-planos-titulo"
        className="bg-[#EEF6FF]/70 px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-4xl">
          <div className="text-center">
            <h2
              id="comparativo-planos-titulo"
              className="font-serif text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
            >
              Confira a leitura do arquivo antes. Pague apenas R$ 9,90 pelo relatório completo.
            </h2>
          </div>

          <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="px-5 py-4 font-extrabold text-[#0A2540]">
                      O que está incluído
                    </th>
                    <th className="px-5 py-4 text-center font-extrabold text-slate-600">
                      Verificação Técnica
                    </th>
                    <th className="bg-[#0A2540] px-5 py-4 text-center font-extrabold text-white">
                      Raio-X Completo
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-4 font-medium text-slate-800">
                        {row.feature}
                      </td>
                      <td className="px-5 py-4 text-center">
                        {row.freeIncluded ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                            <Check className="h-4 w-4" aria-hidden="true" />
                            {row.free}
                          </span>
                        ) : (
                          <span className="inline-flex items-center justify-center text-slate-400">
                            <X className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only">Não incluso</span>
                          </span>
                        )}
                      </td>
                      <td className="bg-emerald-50/40 px-5 py-4 text-center font-bold text-emerald-900">
                        <span className="inline-flex items-center gap-1">
                          <Check
                            className="h-4 w-4 text-emerald-600"
                            aria-hidden="true"
                          />
                          {row.paid}
                        </span>
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-slate-50/80">
                    <td className="px-5 py-5 font-extrabold text-[#0A2540]">
                      Investimento
                    </td>
                    <td className="px-5 py-5 text-center font-extrabold text-slate-700">
                      R$ 0,00
                    </td>
                    <td className="bg-[#0A2540] px-5 py-5 text-center text-white">
                      <span className="block font-sans text-xl font-extrabold text-emerald-300">
                        R$ 9,90
                      </span>
                      <span className="text-[11px] font-semibold text-slate-200">
                        pagamento único no Pix
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <Zap className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
              <p className="text-xs leading-relaxed text-slate-700">
                <strong className="text-[#0A2540]">
                  Pagamento único no Pix (via Mercado Pago):
                </strong>{" "}
                Sem assinatura, sem cobrança recorrente e sem pegadinha no
                cartão.
              </p>
            </div>
            <div className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <p className="text-xs leading-relaxed text-slate-700">
                <strong className="text-[#0A2540]">
                  Garantia de 7 dias:
                </strong>{" "}
                7 dias para pedir o dinheiro de volta, sem precisar justificar.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* SEÇÃO 6: FAQ (5 PERGUNTAS — HTML NATIVO <details>/<summary>) */}
      <section
        aria-labelledby="faq-analise-titulo"
        className="bg-white px-4 py-16 sm:px-6 sm:py-20"
      >
        <div className="mx-auto max-w-3xl">
          <h2
            id="faq-analise-titulo"
            className="text-center font-serif text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
          >
            Dúvidas frequentes
          </h2>

          <div className="mt-8 divide-y divide-slate-200 rounded-3xl border border-slate-200 bg-slate-50/50 px-6">
            <details className="group py-5" open>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                <span>
                  1. Funciona para currículo simples, primeiro emprego ou
                  trabalho informal?
                </span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                Sim. A análise avalia clareza, estrutura e palavras-chave
                independentemente do seu nível de experiência. Inclusive,
                currículos simples e diretos costumam ter leitura melhor nos
                robôs de triagem do que modelos cheios de gráficos.
              </p>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                <span>2. Os R$ 9,90 são uma assinatura mensal?</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                Não. É um <strong>pagamento único</strong> via Pix (processado
                pelo Mercado Pago). Você não terá nenhuma cobrança futura ou
                renovação automática.
              </p>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                <span>3. Preciso criar conta antes de testar?</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                Não. Você envia o currículo direto no topo da página para
                conferir a leitura técnica do arquivo e só informa seu e-mail no
                momento de gerar o Pix do diagnóstico completo.
              </p>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                <span>4. Meus dados ficam seguros?</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                Sim. A checagem gratuita roda no seu navegador. No relatório
                pago, o texto é enviado à DeepSeek (provedor de IA) e armazenado
                em servidor privado AWS para análise, seguindo a nossa Política
                de Privacidade.
              </p>
            </details>

            <details className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-[#0A2540]">
                <span>5. E se eu não gostar do relatório completo?</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-slate-500 transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                Você conta com <strong>garantia de 7 dias</strong>. Basta entrar
                em contato com nosso suporte que reembolsamos o valor integral
                de R$ 9,90.
              </p>
            </details>
          </div>
        </div>
      </section>

      {/* SEÇÃO 7: CTA FINAL */}
      <section className="bg-gradient-to-br from-[#071A2F] via-[#0D2B4E] to-[#1A2456] px-4 py-16 text-center text-white sm:px-6 sm:py-20">
        <div className="mx-auto max-w-3xl">
          <h2 className="font-serif text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Deixe seu currículo mais claro antes de se candidatar
          </h2>
          <p className="mt-3 text-base text-slate-200 sm:text-lg">
            Verifique se o seu arquivo está legível e receba a nota Applin com 3
            ajustes prioritários e comparação com a vaga.
          </p>
          <a
            href="#upload-box"
            className="mt-7 inline-flex min-h-[54px] items-center justify-center gap-2 rounded-xl bg-emerald-500 px-8 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/30 transition hover:bg-emerald-400"
          >
            <span>Verificar meu currículo grátis</span>
            <ArrowUp className="h-5 w-5" aria-hidden="true" />
          </a>
        </div>
      </section>
    </div>
  );
}
