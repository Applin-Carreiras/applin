"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Lock,
  Mail,
  Printer,
  QrCode,
  RefreshCw,
} from "lucide-react";
import {
  FunnelApiError,
  resendFunnelReportEmail,
  simulateStagingPixApproval,
  updateFunnelMarketingOptIn,
  type AnalysisActionItemDto,
  type FunnelSessionDto,
} from "@/lib/funnel/apiClient";
import { trackFunnelEvent } from "@/lib/funnel/telemetry";

function formatSessionPrice(session: FunnelSessionDto | null): string {
  const amountBrl = session?.pixPayment?.amountBrl;
  if (typeof amountBrl === "number" && Number.isFinite(amountBrl) && amountBrl > 0) {
    return `R$ ${amountBrl.toFixed(2).replace(".", ",")}`;
  }
  const priceCents = session?.commercialTerms?.priceCents;
  if (typeof priceCents === "number" && Number.isFinite(priceCents) && priceCents > 0) {
    return `R$ ${(priceCents / 100).toFixed(2).replace(".", ",")}`;
  }
  return "R$ 9,90";
}

async function copyTextWithFallback(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // segue para fallback
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    return true;
  } catch {
    return false;
  }
}

export function FunnelPixCheckoutCard(props: {
  session: FunnelSessionDto | null;
  fallbackEmail: string;
  pixExpired: boolean;
  isGeneratingPix: boolean;
  copiedPix: boolean;
  onGeneratePix: () => void;
  onCopyPixCode: () => void;
}) {
  const {
    session,
    pixExpired,
    isGeneratingPix,
    copiedPix,
    onGeneratePix,
    onCopyPixCode,
  } = props;
  const displayPrice = formatSessionPrice(session);
  const [isSimulatingPix, setIsSimulatingPix] = useState(false);
  const [simulateMsg, setSimulateMsg] = useState<string | null>(null);
  const isStagingHost =
    typeof window !== "undefined" &&
    window.location.hostname === "dev.applin.com.br";

  async function handleSimulateStagingPix() {
    setIsSimulatingPix(true);
    setSimulateMsg(null);
    try {
      await simulateStagingPixApproval();
      setSimulateMsg("Pagamento simulado! Atualizando sua análise...");
    } catch (err) {
      setSimulateMsg(
        err instanceof Error ? err.message : "Não foi possível simular o Pix."
      );
    } finally {
      setIsSimulatingPix(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#0A2540] bg-slate-50 p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              Currículo pronto para análise
            </p>
            <h2 className="mt-1 font-sans text-lg font-extrabold text-[#0A2540]">
              Desbloqueie seu Raio-X Completo
            </h2>
          </div>
          <span className="rounded-full bg-[#0A2540] px-3 py-1 text-xs font-extrabold text-emerald-300">
            {displayPrice} · Pagamento único
          </span>
        </div>

        {pixExpired && (
          <p className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-semibold text-amber-950">
            O tempo desse código Pix acabou, mas seu currículo continua salvo
            aqui. Quer gerar um novo código para concluir?
          </p>
        )}

        {!session?.pixPayment || pixExpired ? (
          isGeneratingPix ? (
            <div
              role="status"
              className="mt-4 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl border border-[#0A2540]/20 bg-white px-4 text-sm font-bold text-[#0A2540]"
            >
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Gerando seu código Pix...</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={isGeneratingPix}
              onClick={onGeneratePix}
              className="mt-4 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-5 text-base font-bold text-white transition hover:bg-[#16385C] disabled:opacity-60"
            >
              <QrCode className="h-5 w-5" aria-hidden="true" />
              <span>
                {pixExpired
                  ? "Gerar novo código Pix"
                  : "Gerar Pix e ver minha nota agora"}
              </span>
            </button>
          )
        ) : (
          <div className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-4">
              {/* Mobile-first: Copiar código Pix aparece primeiro no celular */}
              <div className="order-1 space-y-3 sm:order-2">
                <p className="text-xs font-bold text-[#0A2540]">
                  Copie o código abaixo e pague no aplicativo do seu banco (Pix
                  Copia e Cola):
                </p>

                <button
                  type="button"
                  onClick={onCopyPixCode}
                  className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-4 text-sm font-bold text-white transition hover:bg-[#16385C]"
                >
                  {copiedPix ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Código copiado! Abra o app do seu banco</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>Copiar código Pix</span>
                    </>
                  )}
                </button>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <p className="break-all font-mono text-[11px] text-slate-700">
                    {session.pixPayment.qrCode}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingPix}
                  onClick={onGeneratePix}
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#0A2540] hover:bg-slate-50 disabled:opacity-60"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Gerar novo código Pix</span>
                </button>
              </div>

              {/* QR Code: acima no desktop (sm:order-1), abaixo no celular (order-2) */}
              <div className="order-2 flex flex-col items-center text-center sm:order-1">
                {session.pixPayment.qrCodeBase64 ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`data:image/png;base64,${session.pixPayment.qrCodeBase64}`}
                    alt={`QR Code Pix para pagamento de ${displayPrice}`}
                    className="h-40 w-40 rounded-lg border border-slate-200 p-2 sm:h-44 sm:w-44"
                  />
                ) : null}
                <p className="mt-2 text-xs font-semibold text-slate-600">
                  Ou aponte a câmera do celular para o QR Code
                </p>
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-800"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span>Aguardando confirmação automática do pagamento...</span>
            </div>

            {isStagingHost && (
              <div className="pt-1 text-center">
                <button
                  type="button"
                  disabled={isSimulatingPix}
                  onClick={() => void handleSimulateStagingPix()}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-lg border border-dashed border-amber-500 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50"
                >
                  {isSimulatingPix
                    ? "Simulando pagamento..."
                    : "Simular pagamento Pix (Staging)"}
                </button>
                {simulateMsg && (
                  <p className="mt-1.5 text-xs font-medium text-amber-900">
                    {simulateMsg}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-600">
          <Lock
            className="h-3.5 w-3.5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <span>
            Pagamento processado pelo Mercado Pago · Seu arquivo é apagado em 30
            dias (LGPD)
          </span>
        </p>
      </div>
    </div>
  );
}

const ACTION_TYPE_LABELS: Record<AnalysisActionItemDto["type"], string> = {
  rewrite: "Reescrita sugerida",
  missing_info: "Informação não identificada",
  guidance: "Orientação prática",
};

/**
 * Etapa 4 — Entrega do Relatório e Retenção (V1).
 *
 * Ordem de leitura (Ajuste #6 + Plano V1):
 * 1. Banner de sucesso + status de e-mail (com reenvio sem nova cobrança/IA se necessário)
 * 2. Resumo do diagnóstico
 * 3. Ações prioritárias (com botão "Copiar sugestão" — Ajuste #5)
 * 4. Dois pontos fortes identificados
 * 5. Nota Applin (0 a 100) com explicação (após as recomendações)
 * 6. Comparação com a vaga (somente quando informada)
 * 7. Gerador de Currículo ATS gratuito ANTES da inscrição opcional em novidades
 */
export function FunnelDiagnosticResultCard(props: {
  session: FunnelSessionDto;
  fallbackEmail: string;
  onResetFlow?: () => void;
}) {
  const { session, fallbackEmail, onResetFlow } = props;
  const preview = session.analysisPreview;

  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [optInChecked, setOptInChecked] = useState(
    Boolean(session.consentimento?.marketingOptIn)
  );
  const [optInSaved, setOptInSaved] = useState(
    Boolean(session.consentimento?.marketingOptIn)
  );
  const [optInBusy, setOptInBusy] = useState(false);
  const [optInMessage, setOptInMessage] = useState<string | null>(null);

  const [resendBusy, setResendBusy] = useState(false);
  const [resendStatus, setResendStatus] = useState<string | null>(null);

  if (!preview) return null;

  const activeEmail = session.email || fallbackEmail;
  const shortOrderId = session.funnelId
    .replace(/^fnl_/, "")
    .slice(0, 8)
    .toUpperCase();

  const scoreTierLabel =
    preview.score >= 85
      ? "Boa base para triagem"
      : preview.score >= 65
        ? "Boa base estrutural. Ajustes simples podem aumentar sua clareza."
        : "Vale aplicar as recomendações prioritárias antes de enviar.";

  const hasStructuredItems =
    Array.isArray(preview.actionItems) && preview.actionItems.length > 0;

  const handleCopySuggestion = async (index: number, text: string) => {
    const ok = await copyTextWithFallback(text);
    if (ok) {
      setCopiedIdx(index);
      window.setTimeout(() => {
        setCopiedIdx((curr) => (curr === index ? null : curr));
      }, 2400);
    }
  };

  const handleSaveOptIn = async () => {
    if (!optInChecked || optInSaved || optInBusy) return;
    setOptInBusy(true);
    setOptInMessage(null);
    try {
      await updateFunnelMarketingOptIn({
        marketingOptIn: true,
        source: "post_purchase_report",
        version: "v1-2026-12",
      });
      setOptInSaved(true);
      setOptInMessage("Pronto! Avisaremos você por e-mail sobre novidades.");
      trackFunnelEvent("funil_optin_pos_venda", {
        funnel_step: "retencao",
      });
    } catch (err) {
      setOptInMessage(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos salvar sua preferência agora."
      );
    } finally {
      setOptInBusy(false);
    }
  };

  const handleResendEmail = async () => {
    if (resendBusy) return;
    setResendBusy(true);
    setResendStatus(null);
    try {
      await resendFunnelReportEmail();
      setResendStatus(`Cópia reenviada para ${activeEmail}.`);
    } catch (err) {
      setResendStatus(
        err instanceof FunnelApiError
          ? err.message
          : "Não conseguimos reenviar agora. Seu relatório segue disponível nesta tela."
      );
    } finally {
      setResendBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Banner de Sucesso + Confirmação de E-mail */}
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-start gap-3.5">
          <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#15803D] text-white">
            <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
          </div>
          <div>
            <h1
              id="heading-report"
              tabIndex={-1}
              className="font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
            >
              Sua análise está pronta
            </h1>
            <p className="mt-1 text-sm text-[#1E293B] sm:text-base">
              {session.emailDeliveryStatus === "failed" ? (
                <>
                  Seu relatório já está liberado abaixo, mas houve uma falha ao
                  enviar a cópia para <strong>{activeEmail}</strong>.
                </>
              ) : session.emailDeliveryStatus === "suppressed" ? (
                <>
                  Seu relatório está liberado abaixo. O envio por e-mail para{" "}
                  <strong>{activeEmail}</strong> está bloqueado por descadastro.
                </>
              ) : (
                <>
                  Enviamos uma cópia com link de acesso para{" "}
                  <strong>{activeEmail}</strong>.
                </>
              )}
            </p>
            {session.emailDeliveryStatus !== "suppressed" && (
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  disabled={resendBusy}
                  onClick={() => void handleResendEmail()}
                  className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0A2540] underline underline-offset-4 hover:text-[#BA2221] disabled:opacity-50"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {resendBusy
                      ? "Reenviando e-mail..."
                      : "Reenviar cópia por e-mail"}
                  </span>
                </button>
                {resendStatus && (
                  <span className="text-xs font-medium text-[#15803D]">
                    {resendStatus}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
        <span className="self-start whitespace-nowrap rounded-full border border-[#BBF7D0] bg-white px-3 py-1.5 text-xs font-semibold text-[#15803D] sm:self-center">
          Pedido {shortOrderId}
        </span>
      </div>

      {/* 2. Resumo do Diagnóstico */}
      <section
        aria-labelledby="report-summary-heading"
        className="rounded-xl border border-[#DCE3EC] bg-[#F4F7FA] p-6"
      >
        <h2
          id="report-summary-heading"
          className="mb-2 font-serif text-xl font-bold text-[#0A2540] sm:text-2xl"
        >
          Resumo do diagnóstico
        </h2>
        <p className="text-sm leading-relaxed text-[#1E293B] sm:text-base">
          {preview.summaryFeedback}
        </p>
      </section>

      {/* 3. Ações Prioritárias (ANTES da Nota — Ajuste #6; com botão Copiar — Ajuste #5) */}
      <section aria-labelledby="report-actions-heading">
        <h2
          id="report-actions-heading"
          className="mb-4 font-serif text-2xl font-bold text-[#0A2540]"
        >
          {hasStructuredItems
            ? preview.actionItems!.length === 1
              ? "Ação prioritária"
              : "Ações prioritárias"
            : preview.painPoints.length > 0
              ? "Ajustes prioritários"
              : "Revisão de ajustes"}
        </h2>

        {hasStructuredItems ? (
          <div className="space-y-4">
            {preview.actionItems!.map((item, idx) => (
              <article
                key={`${item.title}-${idx}`}
                className="rounded-xl border border-[#DCE3EC] bg-white p-5 sm:p-6"
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                    Prioridade {idx + 1} · {item.section}
                  </span>
                  <span className="rounded-full border border-[#DCE3EC] bg-[#F4F7FA] px-2.5 py-0.5 text-[11px] font-semibold text-[#0A2540]">
                    {ACTION_TYPE_LABELS[item.type]}
                  </span>
                </div>

                <h3 className="mb-2 text-base font-semibold text-[#0A2540] sm:text-lg">
                  {item.title}
                </h3>
                <p className="mb-4 text-sm leading-relaxed text-[#526277]">
                  {item.explanation}
                </p>

                <div
                  className={`grid grid-cols-1 gap-4 text-sm sm:text-base ${
                    item.evidence ? "md:grid-cols-2" : ""
                  }`}
                >
                  {item.evidence && (
                    <div className="rounded-lg border border-[#DCE3EC] bg-[#F4F7FA] p-4">
                      <span className="mb-1 block text-xs font-bold uppercase text-[#526277]">
                        {item.type === "missing_info"
                          ? "O que observamos"
                          : "Como está no seu currículo"}
                      </span>
                      <p className="italic text-[#526277]">
                        “{item.evidence}”
                      </p>
                    </div>
                  )}

                  <div className="flex flex-col justify-between gap-3 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] p-4">
                    <div>
                      <span className="mb-1 block text-xs font-bold uppercase text-[#15803D]">
                        {item.type === "rewrite"
                          ? "Sugestão pronta"
                          : "Modelo prático sugerido"}
                      </span>
                      <p className="font-medium text-[#0A2540]">
                        {item.suggestedText}
                      </p>
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopySuggestion(idx, item.suggestedText)
                        }
                        className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-lg border border-[#0A2540]/25 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-[#0A2540] hover:text-white"
                      >
                        {copiedIdx === idx ? (
                          <>
                            <Check className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiado!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Copiar sugestão</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : preview.painPoints.length > 0 ? (
          <div className="space-y-4">
            {preview.painPoints.map((point, idx) => (
              <article
                key={idx}
                className="flex flex-col justify-between gap-3 rounded-xl border border-[#DCE3EC] bg-white p-5 sm:flex-row sm:items-center"
              >
                <div>
                  <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                    Prioridade {idx + 1}
                  </span>
                  <p className="text-sm font-medium leading-relaxed text-[#1E293B] sm:text-base">
                    {point}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void handleCopySuggestion(idx, point)}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-[#0A2540]/25 bg-[#F4F7FA] px-3.5 py-1.5 text-xs font-semibold text-[#0A2540] transition-colors hover:bg-[#0A2540] hover:text-white"
                >
                  {copiedIdx === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar sugestão</span>
                    </>
                  )}
                </button>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-[#BBF7D0] bg-[#F0FDF4] p-5 text-sm text-[#1E293B]">
            Não identificamos problemas prioritários no texto enviado. Seu
            currículo já apresenta uma estrutura clara e consistente.
          </div>
        )}
      </section>

      {/* 4. Pontos Fortes Identificados */}
      <section aria-labelledby="report-strengths-heading">
        <h2
          id="report-strengths-heading"
          className="mb-4 font-serif text-2xl font-bold text-[#0A2540]"
        >
          Pontos fortes identificados
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {preview.strengths.map((item, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3 rounded-xl border border-[#DCE3EC] bg-white p-5"
            >
              <CheckCircle2
                className="mt-0.5 h-5 w-5 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <p className="text-sm leading-relaxed text-[#1E293B] sm:text-base">
                {item}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Nota Applin (após recomendações e pontos fortes — Ajuste #6) */}
      <section
        aria-labelledby="report-score-heading"
        className="grid grid-cols-1 items-center gap-6 rounded-xl border border-[#DCE3EC] bg-[#F4F7FA] p-6 sm:p-8 md:grid-cols-12"
      >
        <div className="text-center md:col-span-4 md:border-r md:border-[#DCE3EC] md:pr-6 md:text-left">
          <span
            id="report-score-heading"
            className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#526277]"
          >
            Nota Applin
          </span>
          <div className="flex items-baseline justify-center gap-1 md:justify-start">
            <span className="font-serif text-5xl font-bold text-[#0A2540]">
              {preview.score}
            </span>
            <span className="text-lg font-medium text-[#526277]">/ 100</span>
          </div>
          <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full border border-[#DCE3EC] bg-white">
            <div
              className="h-full rounded-full bg-[#0A2540]"
              style={{ width: `${Math.max(0, Math.min(100, preview.score))}%` }}
            />
          </div>
        </div>
        <div className="md:col-span-8">
          <p className="text-sm font-semibold text-[#0A2540] sm:text-base">
            O que essa nota indica
          </p>
          <p className="mt-1 text-sm leading-relaxed text-[#526277] sm:text-base">
            {scoreTierLabel} A pontuação resume clareza estrutural, leitura por
            sistemas de triagem e objetividade das experiências encontradas no
            arquivo enviado.
          </p>
        </div>
      </section>

      {/* 6. Comparação com a vaga (exibida somente se preenchida) */}
      {preview.jobMatch && (
        <section
          aria-labelledby="report-job-heading"
          className="rounded-xl border border-[#DCE3EC] bg-[#F4F7FA] p-6"
        >
          <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-[#BA2221]">
            Comparação com a vaga
          </span>
          <h2
            id="report-job-heading"
            className="mb-2 font-serif text-xl font-bold text-[#0A2540] sm:text-2xl"
          >
            Aderência estimada: {preview.jobMatch.adherenceScore}%
          </h2>
          {preview.jobMatch.matchedRequirements.length > 0 && (
            <div className="mt-3">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                Requisitos atendidos no seu currículo
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-medium sm:text-sm">
                {preview.jobMatch.matchedRequirements.map((req, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-1 text-[#15803D]"
                  >
                    ✓ {req}
                  </span>
                ))}
              </div>
            </div>
          )}
          {preview.jobMatch.gaps.length > 0 && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-wider text-[#B45309]">
                Pontos pedidos na vaga não identificados no currículo
              </p>
              <div className="flex flex-wrap gap-2 text-xs font-medium sm:text-sm">
                {preview.jobMatch.gaps.map((gap, idx) => (
                  <span
                    key={idx}
                    className="rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-3 py-1 text-[#B45309]"
                  >
                    + {gap}
                  </span>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* 7. Próximos Passos: Gerador ATS ANTES da inscrição em novidades (Ajuste #6) */}
      <div className="grid grid-cols-1 items-stretch gap-6 border-t border-[#DCE3EC] pt-8 md:grid-cols-2">
        {/* Gerador gratuito + Imprimir + Nova análise (PRIMEIRO) */}
        <div className="flex flex-col justify-between rounded-xl border border-[#DCE3EC] bg-white p-6">
          <div>
            <h3 className="mb-2 font-serif text-xl font-bold text-[#0A2540]">
              Próximo passo
            </h3>
            <p className="mb-4 text-sm leading-relaxed text-[#526277]">
              Use nosso Gerador de Currículo ATS gratuito para aplicar as
              sugestões em um novo arquivo pronto para envio.
            </p>
          </div>
          <div className="space-y-2.5">
            <Link
              href="/ferramentas"
              className="inline-flex min-h-[48px] w-full items-center justify-center rounded-lg bg-[#0A2540] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#16385C]"
            >
              Usar o Gerador de Currículo ATS gratuito
            </Link>
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") window.print();
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 text-xs font-semibold text-[#0A2540] underline underline-offset-4 hover:text-[#BA2221]"
              >
                <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Imprimir relatório</span>
              </button>
              {onResetFlow && (
                <button
                  type="button"
                  onClick={onResetFlow}
                  className="min-h-[40px] cursor-pointer text-xs text-[#526277] underline underline-offset-4 hover:text-[#0A2540]"
                >
                  Fazer nova análise
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Retenção pós-venda: Opt-in voluntário e desmarcado por padrão (SEGUNDO) */}
        <div className="flex flex-col justify-between rounded-xl border border-[#DCE3EC] bg-[#F4F7FA] p-6">
          <div>
            <h3 className="mb-2 font-serif text-xl font-bold text-[#0A2540]">
              Gostou da análise?
            </h3>
            <label className="mb-4 flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-[#1E293B]">
              <input
                type="checkbox"
                checked={optInChecked}
                disabled={optInSaved || optInBusy}
                onChange={(e) => setOptInChecked(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#0A2540]"
              />
              <span>
                Quero ser avisado por e-mail sobre novidades e revisões para
                outras vagas (opcional, descadastro em 1 clique).
              </span>
            </label>
          </div>
          <div className="space-y-2">
            <button
              id="btn-optin"
              type="button"
              disabled={!optInChecked || optInSaved || optInBusy}
              onClick={() => void handleSaveOptIn()}
              className={`min-h-[48px] w-full rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition-colors ${
                optInSaved
                  ? "cursor-default bg-[#15803D]"
                  : "cursor-pointer bg-[#0A2540] hover:bg-[#16385C] disabled:cursor-not-allowed disabled:opacity-45"
              }`}
            >
              {optInSaved
                ? "✓ Avisos ativados"
                : optInBusy
                  ? "Salvando..."
                  : "Confirmar inscrição em novidades"}
            </button>
            {optInMessage && (
              <p className="text-xs font-medium text-[#526277]">
                {optInMessage}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
