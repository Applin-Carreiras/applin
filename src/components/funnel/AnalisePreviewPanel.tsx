"use client";

import { useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  FileText,
  Target,
} from "lucide-react";
import type { LocalTechnicalPreview } from "@/lib/funnel/localResumePreview";
import type { TargetJobInput } from "@/lib/funnel/apiClient";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";

interface AnalisePreviewPanelProps {
  preview: LocalTechnicalPreview;
  targetJob: TargetJobInput;
  onTargetJobChange: (next: TargetJobInput) => void;
  onUnlockClick: () => void;
  onResetFile: () => void;
}

/**
 * Etapa 2 — Prévia Gratuita Compacta + Oferta Hierarquizada (R$ 9,90).
 *
 * Ajustes finais V1 aplicados:
 * - #1: Prévia compacta no celular (diagnóstico enxuto → oferta direta, sem sticky bar poluidora).
 * - #2: Sugestões práticas priorizadas no topo da oferta comercial.
 * - #3: Zero afirmações sobre análises ainda não realizadas pela IA.
 * - #7: Diagnóstico 100% fundamentado no conteúdo real extraído no navegador.
 */
export default function AnalisePreviewPanel({
  preview,
  targetJob,
  onTargetJobChange,
  onUnlockClick,
  onResetFile,
}: AnalisePreviewPanelProps) {
  const [jobAccordionOpen, setJobAccordionOpen] = useState(false);

  const selectedMode: "none" | "role" | "desc" =
    targetJob.mode === "role"
      ? "role"
      : targetJob.mode === "description"
        ? "desc"
        : "none";

  const hasJobConfigured =
    (targetJob.mode === "role" && Boolean(targetJob.role?.trim())) ||
    (targetJob.mode === "description" && Boolean(targetJob.description?.trim()));

  const blocksSummary =
    preview.detectedBlocks.length > 0
      ? `${preview.detectedBlocks.join(", ")} identificados.`
      : "Texto extraído com sucesso.";

  const handleModeChange = (mode: "none" | "role" | "desc") => {
    if (mode === "none") {
      onTargetJobChange({ mode: "skip" });
    } else if (mode === "role") {
      onTargetJobChange({
        mode: "role",
        role: targetJob.mode === "role" ? targetJob.role ?? "" : "",
      });
    } else {
      onTargetJobChange({
        mode: "description",
        description:
          targetJob.mode === "description" ? targetJob.description ?? "" : "",
      });
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      {/* Cabeçalho do Arquivo */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#DCE3EC] pb-4">
        <div className="flex items-center gap-2 text-sm text-[#526277]">
          <FileText
            className="h-5 w-5 shrink-0 text-[#0A2540]"
            aria-hidden="true"
          />
          <span>
            Arquivo lido:{" "}
            <strong className="text-[#0A2540]">{preview.filename}</strong>
          </span>
        </div>
        <button
          type="button"
          onClick={onResetFile}
          className="min-h-[40px] cursor-pointer text-sm font-medium text-[#0A2540] underline underline-offset-4 transition-colors hover:text-[#BA2221]"
        >
          Trocar currículo
        </button>
      </div>

      {/* Grid 2 Colunas Desktop / Linear Compacto Celular */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-10">
        {/* COLUNA ESQUERDA: Diagnóstico Gratuito (compacto no celular) */}
        <div className="space-y-4 sm:space-y-5 lg:col-span-7">
          {/* Banner Verde Discreto */}
          <div className="flex items-start gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4 sm:p-5">
            <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white">
              <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
            </div>
            <div>
              <h1
                id="heading-preview"
                tabIndex={-1}
                className="font-serif text-lg font-bold leading-snug text-[#0A2540] sm:text-2xl"
              >
                Conseguimos ler seu currículo
              </h1>
              <p className="mt-1 text-sm text-[#1E293B] sm:text-base">
                {preview.wordCount} palavras · ~{preview.estimatedPages}{" "}
                {preview.estimatedPages === 1 ? "página" : "páginas"} ·{" "}
                {blocksSummary}
              </p>
            </div>
          </div>

          {/* 1 Descoberta real + 1 Melhoria prática gratuita (agrupado no mobile para compactar) */}
          <div
            className={`rounded-lg border p-4 sm:p-6 ${
              preview.freeFix.hasIssue
                ? "border-[#FDE68A] bg-[#FFFBEB]"
                : "border-[#BBF7D0] bg-[#F0FDF4]/60"
            }`}
          >
            <div
              className={`mb-1.5 flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${
                preview.freeFix.hasIssue ? "text-[#B45309]" : "text-[#15803D]"
              }`}
            >
              {preview.freeFix.hasIssue ? (
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Check className="h-4 w-4" aria-hidden="true" />
              )}
              <span>
                {preview.freeFix.hasIssue
                  ? "Um ponto que merece atenção"
                  : "Leitura inicial positiva"}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-[#1E293B] sm:text-base">
              {preview.freeFix.problem}
            </p>

            <div className="mt-3.5 border-t border-black/10 pt-3.5">
              <p className="mb-1 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
                Uma melhoria que você já pode fazer
              </p>
              <p className="text-sm leading-relaxed text-[#526277] sm:text-base">
                {preview.freeFix.howToFix}
              </p>
            </div>
          </div>

          {/* Ponte objetiva e honesta (Ajuste #3: sem afirmar análises ainda não realizadas) */}
          <div className="hidden rounded-r-lg border-l-4 border-[#BA2221] bg-[#F4F7FA] p-4 sm:block sm:p-5">
            <p className="text-sm leading-relaxed text-[#0A2540] sm:text-base">
              <strong>No relatório completo:</strong> nossa análise revisa cada
              seção do texto do seu currículo para apontar até 3 ajustes
              prioritários com sugestões prontas e medir a aderência à vaga, se
              você informar uma.
            </p>
          </div>
        </div>

        {/* COLUNA DIREITA: Oferta Comercial (R$ 9,90) — Ajuste #2: sugestões práticas primeiro */}
        <aside className="flex w-full flex-col gap-4 rounded-xl border border-[#DCE3EC] bg-[#F4F7FA] p-5 sm:p-7 lg:col-span-5">
          <span className="inline-block text-xs font-bold uppercase tracking-[0.12em] text-[#BA2221]">
            Relatório completo opcional
          </span>
          <h2 className="font-serif text-xl font-bold leading-snug text-[#0A2540] sm:text-2xl">
            Descubra o que melhorar primeiro no seu currículo.
          </h2>

          <ul className="w-full space-y-2.5 text-sm text-[#1E293B] sm:text-base">
            <li className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <span>
                <strong>Até 3 ajustes prioritários com sugestão pronta</strong>{" "}
                para copiar e aplicar
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <span>Dois pontos fortes identificados no seu histórico</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <span>Comparação com a vaga informada (opcional)</span>
            </li>
            <li className="flex items-start gap-2.5">
              <Check
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                strokeWidth={2.5}
                aria-hidden="true"
              />
              <span>Nota Applin de 0 a 100 e cópia por e-mail</span>
            </li>
          </ul>

          <hr className="w-full border-[#DCE3EC]" />

          {/* Acelerador opcional recolhido: Comparação com vaga específica */}
          <div className="w-full overflow-hidden rounded-xl border-2 border-dashed border-[#0A2540]/35 bg-[#EDF3F9] transition-colors hover:border-[#0A2540]/60">
            <button
              type="button"
              id="job-accordion-btn"
              onClick={() => setJobAccordionOpen((prev) => !prev)}
              aria-expanded={jobAccordionOpen}
              className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3.5 text-left transition-colors hover:bg-[#E4EDF6]"
            >
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#BA2221]/25 bg-white text-[#BA2221]">
                  <Target className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <div className="mb-0.5 flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold leading-snug text-[#0A2540]">
                      Quer comparar com uma vaga específica?
                    </span>
                    <span className="inline-block rounded-full border border-[#BA2221]/20 bg-[#FDF2F2] px-2 py-0.5 text-[11px] font-bold tracking-wide text-[#BA2221]">
                      Opcional
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-[#526277]">
                    Informe o cargo ou cole a descrição da vaga para receber a
                    comparação no relatório completo.
                  </p>
                </div>
              </div>
              <ChevronDown
                className={`mt-1 h-5 w-5 shrink-0 text-[#0A2540] transition-transform ${
                  jobAccordionOpen ? "rotate-180" : ""
                }`}
                aria-hidden="true"
              />
            </button>

            {hasJobConfigured && (
              <div className="flex items-center gap-1.5 px-4 pb-3 text-xs font-semibold text-[#15803D]">
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {targetJob.mode === "role" && targetJob.role?.trim()
                    ? `Comparação incluída: ${targetJob.role.trim()}`
                    : "Comparação com a descrição da vaga incluída"}
                </span>
              </div>
            )}

            {jobAccordionOpen && (
              <div className="space-y-3 border-t border-[#0A2540]/15 bg-white px-4 pb-4 pt-3 text-sm">
                <div className="space-y-2">
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="jobMode"
                      value="none"
                      checked={selectedMode === "none"}
                      onChange={() => handleModeChange("none")}
                      className="h-4 w-4 accent-[#0A2540]"
                    />
                    <span className="text-[#1E293B]">
                      Continuar com análise geral
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="jobMode"
                      value="role"
                      checked={selectedMode === "role"}
                      onChange={() => handleModeChange("role")}
                      className="h-4 w-4 accent-[#0A2540]"
                    />
                    <span className="text-[#1E293B]">
                      Informar cargo desejado
                    </span>
                  </label>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input
                      type="radio"
                      name="jobMode"
                      value="desc"
                      checked={selectedMode === "desc"}
                      onChange={() => handleModeChange("desc")}
                      className="h-4 w-4 accent-[#0A2540]"
                    />
                    <span className="text-[#1E293B]">
                      Colar descrição da vaga
                    </span>
                  </label>
                </div>

                {selectedMode === "role" && (
                  <div>
                    <label
                      htmlFor="job-role-input"
                      className="mb-1 block text-xs font-semibold text-[#526277]"
                    >
                      Cargo desejado (até 120 caracteres)
                    </label>
                    <input
                      id="job-role-input"
                      type="text"
                      maxLength={120}
                      value={targetJob.role ?? ""}
                      onChange={(e) =>
                        onTargetJobChange({
                          mode: "role",
                          role: e.target.value,
                        })
                      }
                      placeholder="Ex.: Assistente Administrativo"
                      className="min-h-[44px] w-full rounded-md border border-[#DCE3EC] px-3 py-2 text-sm text-[#1E293B] focus:border-[#0A2540] focus:outline-none"
                    />
                  </div>
                )}

                {selectedMode === "desc" && (
                  <div>
                    <label
                      htmlFor="job-desc-input"
                      className="mb-1 block text-xs font-semibold text-[#526277]"
                    >
                      Descrição da vaga (até 6.000 caracteres)
                    </label>
                    <textarea
                      id="job-desc-input"
                      rows={3}
                      maxLength={6000}
                      value={targetJob.description ?? ""}
                      onChange={(e) =>
                        onTargetJobChange({
                          mode: "description",
                          description: e.target.value,
                        })
                      }
                      placeholder="Cole aqui os requisitos da vaga..."
                      className="w-full rounded-md border border-[#DCE3EC] px-3 py-2 text-sm text-[#1E293B] focus:border-[#0A2540] focus:outline-none"
                    />
                  </div>
                )}
              </div>
            )}
          </div>

          <hr className="w-full border-[#DCE3EC]" />

          {/* Preço e CTA */}
          <div className="flex w-full flex-col gap-3">
            <div className="flex flex-wrap items-baseline gap-2">
              <span className="font-serif text-3xl font-bold text-[#0A2540]">
                {RESUME_ANALYSIS_OFFER.priceFormatted}
              </span>
              <span className="text-xs text-[#526277] sm:text-sm">
                Pagamento único via Pix. Sem assinatura.
              </span>
            </div>
            <button
              type="button"
              onClick={onUnlockClick}
              className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center rounded-lg bg-[#0A2540] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#16385C]"
            >
              Quero meu relatório completo
            </button>
            <p className="text-center text-xs text-[#526277]">
              Você tem {RESUME_ANALYSIS_OFFER.refundWindowDays} dias para
              solicitar o reembolso.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
