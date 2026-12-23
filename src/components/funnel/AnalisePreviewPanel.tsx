"use client";

import {
  ArrowRight,
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldCheck,
  Zap,
} from "lucide-react";
import type { LocalTechnicalPreview } from "@/lib/funnel/localResumePreview";

interface AnalisePreviewPanelProps {
  preview: LocalTechnicalPreview;
  onUnlockClick: () => void;
  onResetFile: () => void;
}

/**
 * Etapa 3 — Tela de Transição Calibrada (Checagem Técnica Gratuita + Paywall R$ 9,90).
 * Exibe apenas leitura técnica verificável e status qualitativos, reservando a nota Applin (0-100),
 * pontos fortes, 3 ajustes prioritários e comparação com a vaga para o relatório pago.
 */
export default function AnalisePreviewPanel({
  preview,
  onUnlockClick,
  onResetFile,
}: AnalisePreviewPanelProps) {
  const tierLabel =
    preview.scoreTier === "forte"
      ? "Boa legibilidade"
      : preview.scoreTier === "bom"
        ? "Atenção recomendada"
        : "Precisa melhorar";

  const tierBadgeClass =
    preview.scoreTier === "forte"
      ? "bg-emerald-100 text-emerald-900"
      : preview.scoreTier === "bom"
        ? "bg-amber-100 text-amber-900"
        : "bg-rose-100 text-rose-900";

  return (
    <div className="space-y-6 pb-24 sm:pb-0">
      {/* Bloco 3.1 — Resumo Técnico Verificável (Sem nota XX/100) */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0A2540] shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800 ring-1 ring-emerald-200">
            <FileCheck2 className="h-3.5 w-3.5" aria-hidden="true" />
            Leitura técnica concluída · {preview.filename}
          </span>
          <button
            type="button"
            onClick={onResetFile}
            className="min-h-[40px] cursor-pointer text-xs font-bold text-slate-600 underline hover:text-[#0A2540]"
          >
            Analisar outro arquivo
          </button>
        </div>

        <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <span
              className={`inline-block rounded-full px-3 py-1 text-xs font-extrabold ${tierBadgeClass}`}
            >
              {tierLabel}
            </span>
            <h2 className="mt-2 font-serif text-2xl font-extrabold text-[#0A2540]">
              {preview.criticalCount}{" "}
              {preview.criticalCount === 1
                ? "ponto de atenção encontrado"
                : "pontos de atenção encontrados"}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              {preview.wordCount} palavras · ~{preview.estimatedPages}{" "}
              {preview.estimatedPages === 1 ? "página" : "páginas"} ·{" "}
              {preview.detectedSectionsCount} de 3 blocos principais detectados
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-left sm:text-right">
            <p className="flex items-center gap-1.5 text-xs font-bold text-slate-600 sm:justify-end">
              <Lock className="h-3.5 w-3.5 text-[#BA2221]" aria-hidden="true" />
              <span>Nota Applin (0 a 100)</span>
            </p>
            <p className="mt-0.5 text-sm font-extrabold text-[#0A2540]">
              Liberada no relatório completo
            </p>
          </div>
        </div>
      </div>

      {/* Grid Principal: Checagem Compacta (Esquerda) + Card de Oferta (Direita) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Bloco 3.2 — 4 Categorias em Linhas Compactas (Sem % exato) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[#0A2540] shadow-md sm:p-6">
            <h3 className="font-sans text-base font-extrabold text-[#0A2540]">
              Verificação por categoria
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {preview.pillars.map((pillar) => {
                const pillClass =
                  pillar.status === "good"
                    ? "bg-emerald-100 text-emerald-900"
                    : pillar.status === "warning"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-rose-100 text-rose-900";

                return (
                  <div key={pillar.id} className="py-3.5 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-extrabold text-[#0A2540]">
                        {pillar.title}
                      </span>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-bold ${pillClass}`}
                      >
                        {pillar.statusLabel}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      {pillar.freeSummary}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bloco 3.3 — Sinal Técnico Verificado + O que entra no Pago (Sem fórmula nem blur) */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[#0A2540] shadow-md sm:p-6">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                <span>Verificação técnica gratuita</span>
              </p>
              <p className="mt-1.5 text-sm font-medium text-slate-800">
                {preview.highlights[0]}
              </p>
              <p className="mt-1.5 text-xs text-slate-700">
                <strong className="text-[#0A2540]">Ponto principal observado:</strong>{" "}
                {preview.freeFix.problem}
              </p>
            </div>

            <div className="mt-5 space-y-2.5">
              <p className="flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-slate-600">
                <Lock className="h-3.5 w-3.5 text-[#BA2221]" aria-hidden="true" />
                <span>O que o relatório pago entrega sobre o seu arquivo</span>
              </p>

              <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50 px-4">
                {preview.lockedIssues.map((issue, idx) => (
                  <li key={idx} className="py-3">
                    <p className="text-sm font-bold text-[#0A2540]">
                      {issue.title}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {issue.subtitle}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* Bloco 3.4 — Card de Oferta Único (Paywall R$ 9,90) */}
        <aside className="rounded-3xl border-2 border-emerald-400 bg-white p-6 text-[#0A2540] shadow-xl lg:sticky lg:top-6 lg:col-span-5">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
            Pagamento único · Sem mensalidade
          </span>
          <h3 className="mt-3 font-serif text-2xl font-extrabold tracking-tight text-[#0A2540]">
            Receba seu diagnóstico completo agora
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Receba a nota Applin de leitura, pontos fortes, 3 ajustes
            prioritários e a comparação com a vaga desejada.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>Nota Applin de leitura (0 a 100) e resumo geral</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>Pontos fortes reais identificados no seu histórico</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>3 ajustes prioritários e comparação com a vaga</span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
              <span>Cópia por e-mail e link de recuperação do relatório</span>
            </li>
          </ul>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-center">
            <p className="mt-0.5 font-sans text-4xl font-extrabold text-[#0A2540]">
              R$ 9,90
            </p>
            <p className="text-xs font-semibold text-emerald-800">
              Pagamento único no Pix, sem mensalidade
            </p>
          </div>

          <button
            type="button"
            onClick={onUnlockClick}
            className="mt-5 inline-flex min-h-[54px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
          >
            <span>Desbloquear Raio-X por R$ 9,90 (Pix)</span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>

          <div className="mt-4 space-y-1.5 text-xs text-slate-600">
            <p className="flex items-center gap-2">
              <Zap className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
              <span>Liberação imediata na tela após o Pix (Mercado Pago)</span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck
                className="h-3.5 w-3.5 text-emerald-600"
                aria-hidden="true"
              />
              <span>7 dias para pedir reembolso</span>
            </p>
            <p className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Dados protegidos conforme a LGPD</span>
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky CTA no Mobile (Sem nota numérica exposta) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-600">
              {preview.criticalCount}{" "}
              {preview.criticalCount === 1
                ? "ponto de atenção"
                : "pontos de atenção"}
            </p>
            <p className="text-sm font-extrabold text-emerald-800">
              Relatório por R$ 9,90
            </p>
          </div>
          <button
            type="button"
            onClick={onUnlockClick}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 shadow"
          >
            <span>Desbloquear Pix</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
