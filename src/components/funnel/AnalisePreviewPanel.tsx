"use client";

import {
  ArrowRight,
  CheckCircle2,
  Lock,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import type { LocalTechnicalPreview } from "@/lib/funnel/localResumePreview";

interface AnalisePreviewPanelProps {
  preview: LocalTechnicalPreview;
  onUnlockClick: () => void;
  onResetFile: () => void;
}

/**
 * Etapa 3 — Tela de Transição (Pré-Análise Gratuita + Paywall R$ 9,90)
 * Placar circular XX/100 + 4 pilares + 1 ajuste real aberto + itens borrados + Oferta R$ 9,90 + Sticky Bar Mobile.
 */
export default function AnalisePreviewPanel({
  preview,
  onUnlockClick,
  onResetFile,
}: AnalisePreviewPanelProps) {
  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (preview.estimatedScore / 100) * circumference;

  const scoreColor =
    preview.scoreTier === "forte"
      ? "#10B981"
      : preview.scoreTier === "bom"
        ? "#F59E0B"
        : "#EF4444";

  const tierLabel =
    preview.scoreTier === "forte"
      ? "Forte"
      : preview.scoreTier === "bom"
        ? "Bom, com ajustes"
        : "Zona de risco";

  const tierBadgeClass =
    preview.scoreTier === "forte"
      ? "bg-emerald-100 text-emerald-900"
      : preview.scoreTier === "bom"
        ? "bg-amber-100 text-amber-900"
        : "bg-rose-100 text-rose-900";

  return (
    <div className="space-y-6 pb-20 sm:pb-0">
      {/* Bloco 3.1 — Score Card */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 text-[#0A2540] shadow-xl sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-800 ring-1 ring-emerald-200">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Pré-análise concluída · {preview.filename}
          </span>
          <button
            type="button"
            onClick={onResetFile}
            className="cursor-pointer text-xs font-bold text-slate-500 underline hover:text-[#0A2540]"
          >
            Analisar outro arquivo
          </button>
        </div>

        <div className="mt-6 grid items-center gap-6 md:grid-cols-12">
          <div className="flex items-center gap-5 md:col-span-5">
            <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
              <svg
                className="h-32 w-32 -rotate-90"
                viewBox="0 0 108 108"
                aria-hidden="true"
              >
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke="#E2E8F0"
                  strokeWidth="10"
                />
                <circle
                  cx="54"
                  cy="54"
                  r={radius}
                  fill="none"
                  stroke={scoreColor}
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={offset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="font-sans text-4xl font-extrabold text-[#0A2540]">
                  {preview.estimatedScore}
                </span>
                <span className="text-xs font-bold text-slate-500">/ 100</span>
              </div>
            </div>

            <div>
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-extrabold ${tierBadgeClass}`}
              >
                {tierLabel}
              </span>
              <p className="mt-2 text-sm font-bold text-[#0A2540]">
                {preview.criticalCount} pontos críticos encontrados
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {preview.wordCount} palavras · ~{preview.estimatedPages}{" "}
                {preview.estimatedPages === 1 ? "página" : "páginas"}
              </p>
            </div>
          </div>

          <div className="space-y-3 md:col-span-7">
            <p className="text-sm leading-relaxed text-slate-700 sm:text-base">
              Seu currículo tem boa base, mas encontramos{" "}
              <strong className="text-[#0A2540]">
                {preview.criticalCount} pontos críticos
              </strong>{" "}
              que podem estar fazendo você ser barrado na triagem automática da
              Gupy e de outros portais.
            </p>

            {/* Régua de Interpretação */}
            <div className="grid gap-2 rounded-xl bg-slate-50 p-3 text-xs sm:grid-cols-3">
              <div>
                <strong className="text-emerald-800">85–100 · Forte:</strong>{" "}
                <span className="text-slate-600">passa na maioria dos ATS</span>
              </div>
              <div>
                <strong className="text-amber-800">70–84 · Bom:</strong>{" "}
                <span className="text-slate-600">ainda perde pontos</span>
              </div>
              <div>
                <strong className="text-rose-800">&lt; 70 · Risco:</strong>{" "}
                <span className="text-slate-600">alta chance de filtro</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Principal: Diagnóstico (Esquerda) + Card de Oferta (Direita) */}
      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          {/* Bloco 3.2 — Diagnóstico por 4 Categorias */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[#0A2540] shadow-md sm:p-6">
            <h3 className="font-sans text-lg font-extrabold text-[#0A2540]">
              Diagnóstico por Categoria
            </h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {preview.pillars.map((pillar) => {
                const barColor =
                  pillar.status === "good"
                    ? "bg-emerald-500"
                    : pillar.status === "warning"
                      ? "bg-amber-500"
                      : "bg-rose-500";
                const pillClass =
                  pillar.status === "good"
                    ? "bg-emerald-50 text-emerald-800"
                    : pillar.status === "warning"
                      ? "bg-amber-50 text-amber-800"
                      : "bg-rose-50 text-rose-800";

                return (
                  <div
                    key={pillar.id}
                    className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#0A2540]">
                        {pillar.title}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${pillClass}`}
                      >
                        {pillar.statusLabel} ({pillar.score}%)
                      </span>
                    </div>
                    <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${pillar.score}%` }}
                      />
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-700">
                      {pillar.freeSummary}
                    </p>
                    <p className="mt-2 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                      <Lock className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span>{pillar.lockedHint}</span>
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bloco 3.3 — Amostra Grátis Real + Itens Bloqueados com Blur */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-[#0A2540] shadow-md sm:p-6">
            <div className="rounded-xl border-2 border-emerald-300 bg-emerald-50/70 p-4 sm:p-5">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>
                  1 de {preview.criticalCount} ajustes liberado gratuitamente
                </span>
              </p>
              <p className="mt-2 text-sm text-slate-800">
                <strong className="text-[#0A2540]">Problema encontrado:</strong>{" "}
                {preview.freeFix.problem}
              </p>
              <p className="mt-2 text-sm text-emerald-950">
                <strong>Como corrigir agora:</strong> {preview.freeFix.howToFix}
              </p>
            </div>

            <div className="mt-5 space-y-3">
              <p className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Demais ajustes encontrados no seu arquivo (bloqueados)
              </p>

              {preview.lockedIssues.map((issue, idx) => (
                <div
                  key={idx}
                  className="relative overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-2 text-sm font-bold text-[#0A2540]">
                        <Lock
                          className="h-4 w-4 shrink-0 text-[#BA2221]"
                          aria-hidden="true"
                        />
                        <span>{issue.title}</span>
                      </p>
                      <p
                        aria-hidden="true"
                        className="mt-1.5 select-none text-xs text-slate-600 blur-[3px]"
                      >
                        {issue.subtitle} — Detalhamento personalizado com termos
                        exatos e exemplo de reescrita para o seu perfil.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={onUnlockClick}
                      className="shrink-0 cursor-pointer rounded-lg bg-[#0A2540] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#143960]"
                    >
                      {issue.ctaLabel}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bloco 3.4 — Card de Oferta (Paywall R$ 9,90) */}
        <aside className="rounded-3xl border-2 border-emerald-400 bg-white p-6 text-[#0A2540] shadow-xl lg:sticky lg:top-6 lg:col-span-5">
          <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-emerald-900">
            Oferta de lançamento · Pagamento único
          </span>
          <h3 className="mt-3 font-sans text-2xl font-extrabold tracking-tight text-[#0A2540]">
            Desbloqueie seu Raio-X Completo agora
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Veja todos os <strong>{preview.criticalCount} ajustes</strong>{" "}
            detalhados + textos prontos no formato{" "}
            <strong>Antes e Depois</strong> para atualizar seu currículo em 10
            minutos.
          </p>

          <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Lista exata de tudo que bloqueia seu currículo na Gupy, Kenoby e
                Workable
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Palavras-chave que estão faltando para sua área/vaga
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Sugestões prontas de <strong>Antes → Depois</strong> para suas
                experiências e resumo
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              <span>
                Checklist final + cópia enviada para o seu e-mail
              </span>
            </li>
          </ul>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-center">
            <p className="text-xs font-semibold text-slate-500">
              De <span className="line-through">R$ 29,90</span> por apenas
            </p>
            <p className="mt-0.5 font-sans text-4xl font-extrabold text-[#0A2540]">
              R$ 9,90
            </p>
            <p className="text-xs font-semibold text-emerald-800">
              Pagamento único no Pix — sem mensalidade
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
              <span>Garantia incondicional de 7 dias</span>
            </p>
            <p className="flex items-center gap-2">
              <Lock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              <span>Dados protegidos conforme a LGPD</span>
            </p>
          </div>
        </aside>
      </div>

      {/* Sticky CTA no Mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-2xl backdrop-blur sm:hidden">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-slate-500">
              Nota: <strong className="text-[#0A2540]">{preview.estimatedScore}/100</strong>
            </p>
            <p className="text-sm font-extrabold text-emerald-800">
              Raio-X por R$ 9,90
            </p>
          </div>
          <button
            type="button"
            onClick={onUnlockClick}
            className="inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 shadow"
          >
            <span>Desbloquear Pix</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
