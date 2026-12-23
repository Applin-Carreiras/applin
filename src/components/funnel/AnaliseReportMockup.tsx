import { AlertTriangle, CheckCircle2, Sparkles, XCircle } from "lucide-react";

/**
 * Seção 2 — Preview Visual do Produto ("Antes vs. Depois")
 * Mockup estilo dashboard interativo (Resume Worded / Enhancv / Jobscan) em HTML/SVG puro.
 */
export default function AnaliseReportMockup() {
  const score = 74;
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  return (
    <section
      aria-labelledby="preview-produto-titulo"
      className="bg-white px-4 py-16 sm:px-6 sm:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cyan-50 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-cyan-800 ring-1 ring-cyan-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Preview do relatório
          </span>
          <h2
            id="preview-produto-titulo"
            className="mt-4 font-sans text-3xl font-extrabold tracking-tight text-[#0A2540] sm:text-4xl"
          >
            Veja exatamente o que está impedindo seu currículo de chegar ao
            recrutador
          </h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600 sm:text-lg">
            Em vez de dicas genéricas, você recebe um diagnóstico visual do seu
            arquivo e exemplos práticos de como reescrever seus pontos fracos.
          </p>
        </div>

        {/* Janela estilo Dashboard de Produto */}
        <div className="mt-10 overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 shadow-xl shadow-slate-900/5">
          {/* Barra superior de navegador/app */}
          <div className="flex items-center justify-between border-b border-slate-200 bg-white px-5 py-3">
            <div className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-full bg-rose-400" />
              <span className="h-3 w-3 rounded-full bg-amber-400" />
              <span className="h-3 w-3 rounded-full bg-emerald-400" />
              <span className="ml-2 text-xs font-bold text-slate-500">
                applin.com.br · Raio-X ATS (Exemplo Ilustrativo)
              </span>
            </div>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800 ring-1 ring-emerald-200">
              Pronto em segundos
            </span>
          </div>

          <div className="grid gap-6 p-5 sm:p-8 lg:grid-cols-12">
            {/* Bloco Esquerdo — Termômetro ATS */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Termômetro ATS
              </p>

              <div className="mt-4 flex items-center gap-5">
                <div className="relative flex h-28 w-28 shrink-0 items-center justify-center">
                  <svg
                    className="h-28 w-28 -rotate-90"
                    viewBox="0 0 100 100"
                    aria-hidden="true"
                  >
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="none"
                      stroke="#E2E8F0"
                      strokeWidth="9"
                    />
                    <circle
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={offset}
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="font-sans text-3xl font-extrabold text-[#0A2540]">
                      74
                    </span>
                    <span className="text-[11px] font-bold text-slate-500">
                      / 100
                    </span>
                  </div>
                </div>

                <div>
                  <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                    Compatibilidade Média
                  </span>
                  <p className="mt-1.5 text-sm font-semibold text-[#0A2540]">
                    Atenção necessária
                  </p>
                  <p className="mt-0.5 text-xs text-slate-600">
                    Seu arquivo passa em checagens básicas, mas perde pontos
                    importantes na Gupy.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 border-t border-slate-100 pt-5">
                <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Alertas Críticos Encontrados
                </p>

                <div className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50/70 p-3">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                  <p className="text-xs leading-relaxed text-slate-800">
                    <strong className="text-rose-950">
                      Layout em 2 colunas:
                    </strong>{" "}
                    Sistemas como a Gupy podem embaralhar a ordem das suas
                    experiências.
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                  <p className="text-xs leading-relaxed text-slate-800">
                    <strong className="text-amber-950">
                      Palavras-chave ausentes:
                    </strong>{" "}
                    Faltam 4 termos técnicos comuns para a sua área.
                  </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <p className="text-xs leading-relaxed text-slate-800">
                    <strong className="text-emerald-950">
                      Dados de contato:
                    </strong>{" "}
                    E-mail e LinkedIn legíveis pelo leitor automático.
                  </p>
                </div>
              </div>
            </div>

            {/* Bloco Direito — Card "Como Ajustar" (Antes vs. Depois) */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                    Card “Como Ajustar” — Antes vs. Depois
                  </p>
                  <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-800">
                    Impacto alto na triagem
                  </span>
                </div>

                <div className="mt-5 space-y-4">
                  {/* Antes */}
                  <div className="rounded-2xl border border-rose-200 bg-rose-50/60 p-4 sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-rose-800">
                      <XCircle className="h-4 w-4 text-rose-600" />
                      <span>Antes (Texto vago — reprovado na triagem)</span>
                    </div>
                    <p className="mt-2.5 text-sm italic leading-relaxed text-slate-700 sm:text-base">
                      “Responsável pelo atendimento ao cliente, controle de
                      planilhas e apoio à equipe comercial.”
                    </p>
                  </div>

                  {/* Depois */}
                  <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50/70 p-4 shadow-sm sm:p-5">
                    <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      <span>Depois (Sugestão com foco em impacto)</span>
                    </div>
                    <p className="mt-2.5 text-sm font-medium leading-relaxed text-slate-900 sm:text-base">
                      “Atendimento consultivo a carteira de{" "}
                      <mark className="rounded bg-emerald-200/80 px-1 font-bold text-emerald-950">
                        +120 clientes/mês
                      </mark>
                      , mantendo{" "}
                      <mark className="rounded bg-emerald-200/80 px-1 font-bold text-emerald-950">
                        95% de resolução
                      </mark>{" "}
                      no primeiro contato e atualização diária de pipeline em{" "}
                      <mark className="rounded bg-emerald-200/80 px-1 font-bold text-emerald-950">
                        Excel
                      </mark>
                      .”
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3 text-xs text-slate-600">
                <span>
                  <strong className="text-[#0A2540]">Resultado:</strong> texto
                  direto, escaneável por robôs ATS e pronto para o recrutador
                  bater o olho em 6 segundos.
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
