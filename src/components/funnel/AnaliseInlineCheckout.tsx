"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Check, Copy, Loader2, Lock, RefreshCw } from "lucide-react";
import {
  simulateStagingPixApproval,
  type FunnelSessionDto,
  type TargetJobInput,
} from "@/lib/funnel/apiClient";
import { RESUME_ANALYSIS_OFFER } from "@/lib/funnel/catalog";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback?: (token: string) => void;
          "expired-callback"?: () => void;
          "error-callback"?: () => void;
          theme?: "light" | "dark" | "auto";
        }
      ) => string;
      reset: (widgetId?: string) => void;
      remove: (widgetId: string) => void;
    };
  }
}

export interface AnaliseInlineCheckoutProps {
  mode: "checkout" | "pix";
  session: FunnelSessionDto | null;
  targetJob: TargetJobInput;
  email: string;
  onEmailChange: (value: string) => void;
  analysisConsent: boolean;
  onAnalysisConsentChange: (value: boolean) => void;
  isSubmitting: boolean;
  pixExpired: boolean;
  copiedPix: boolean;
  errorMsg: string | null;
  onBackToPreview: () => void;
  onTurnstileTokenChange?: (token: string | undefined) => void;
  onSubmitAuthAndGeneratePix: (e: React.FormEvent) => void;
  onRegeneratePix: () => void;
  onCopyPix: () => void;
}

function formatCountdown(expiresAt?: string): { text: string; expired: boolean } {
  if (!expiresAt) return { text: "30:00", expired: false };
  const diffMs = Date.parse(expiresAt) - Date.now();
  if (!Number.isFinite(diffMs)) return { text: "30:00", expired: false };
  if (diffMs <= 0) return { text: "00:00", expired: true };
  const totalSec = Math.floor(diffMs / 1000);
  const min = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const sec = String(totalSec % 60).padStart(2, "0");
  return { text: `${min}:${sec}`, expired: false };
}

function isValidEmail(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
}

function formatSessionPrice(session: FunnelSessionDto | null): string {
  const amountBrl = session?.pixPayment?.amountBrl;
  if (typeof amountBrl === "number" && Number.isFinite(amountBrl) && amountBrl > 0) {
    return `R$ ${amountBrl.toFixed(2).replace(".", ",")}`;
  }
  const priceCents = session?.commercialTerms?.priceCents;
  if (typeof priceCents === "number" && Number.isFinite(priceCents) && priceCents > 0) {
    return `R$ ${(priceCents / 100).toFixed(2).replace(".", ",")}`;
  }
  return RESUME_ANALYSIS_OFFER.priceFormatted;
}

/**
 * Etapa 3 — Checkout integrado à página (sem modal) + Tela de Pagamento Pix.
 * - Sub-etapa A (checkout): campo único de e-mail + caixa única de consentimento LGPD + mensagem de confiança 45+.
 * - Sub-etapa B (pix): Pix Copia e Cola priorizado no celular (order-1 sm:order-2) e QR Code no desktop (order-2 sm:order-1).
 */
export default function AnaliseInlineCheckout({
  mode,
  session,
  targetJob,
  email,
  onEmailChange,
  analysisConsent,
  onAnalysisConsentChange,
  isSubmitting,
  pixExpired,
  copiedPix,
  errorMsg,
  onBackToPreview,
  onTurnstileTokenChange,
  onSubmitAuthAndGeneratePix,
  onRegeneratePix,
  onCopyPix,
}: AnaliseInlineCheckoutProps) {
  const [countdown, setCountdown] = useState(() =>
    formatCountdown(session?.pixPayment?.expiresAt)
  );
  const [isSimulatingPix, setIsSimulatingPix] = useState(false);
  const [simulateMsg, setSimulateMsg] = useState<string | null>(null);
  const isStagingHost =
    typeof window !== "undefined" &&
    window.location.hostname === "dev.applin.com.br";
  const displayPrice = formatSessionPrice(session);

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
  const turnstileContainerRef = useRef<HTMLDivElement | null>(null);
  const turnstileWidgetIdRef = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() || "";

  // Atualiza contador regressivo real do Pix a cada segundo
  useEffect(() => {
    if (mode !== "pix" || !session?.pixPayment?.expiresAt) return;
    const expiresAt = session.pixPayment.expiresAt;
    const tick = () => setCountdown(formatCountdown(expiresAt));
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [mode, session?.pixPayment?.expiresAt]);

  // Turnstile gerenciado/invisível opcional sem travar o fluxo
  useEffect(() => {
    if (mode !== "checkout" || !siteKey || typeof window === "undefined") return;
    let cancelled = false;

    const mountWidget = () => {
      if (cancelled || !turnstileContainerRef.current || !window.turnstile) return;
      if (turnstileWidgetIdRef.current) return;
      try {
        turnstileWidgetIdRef.current = window.turnstile.render(
          turnstileContainerRef.current,
          {
            sitekey: siteKey,
            theme: "light",
            callback: (token) => onTurnstileTokenChange?.(token),
            "expired-callback": () => {
              onTurnstileTokenChange?.(undefined);
              if (turnstileWidgetIdRef.current && window.turnstile) {
                window.turnstile.reset(turnstileWidgetIdRef.current);
              }
            },
            "error-callback": () => onTurnstileTokenChange?.(undefined),
          }
        );
      } catch {
        onTurnstileTokenChange?.(undefined);
      }
    };

    if (window.turnstile) {
      mountWidget();
    } else {
      const existing = document.querySelector<HTMLScriptElement>(
        'script[src*="challenges.cloudflare.com/turnstile"]'
      );
      if (!existing) {
        const script = document.createElement("script");
        script.src =
          "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.onload = mountWidget;
        document.head.appendChild(script);
      } else {
        existing.addEventListener("load", mountWidget);
      }
    }

    return () => {
      cancelled = true;
      if (turnstileWidgetIdRef.current && window.turnstile) {
        try {
          window.turnstile.remove(turnstileWidgetIdRef.current);
        } catch {
          // ignora erro de cleanup
        }
        turnstileWidgetIdRef.current = null;
      }
    };
  }, [mode, siteKey, onTurnstileTokenChange]);

  const emailOk = isValidEmail(email);
  const showEmailError = email.trim().length > 0 && !emailOk;
  const canSubmit = emailOk && analysisConsent && !isSubmitting;
  const effectiveExpired = pixExpired || countdown.expired;

  const jobNote =
    targetJob.mode === "role" && targetJob.role?.trim()
      ? `Comparação com "${targetJob.role.trim()}" · Pagamento único`
      : targetJob.mode === "description" && targetJob.description?.trim()
        ? "Com comparação da vaga informada · Pagamento único"
        : "Análise geral · Pagamento único";

  const shortOrderId = session?.funnelId
    ? session.funnelId.replace(/^fnl_/, "").slice(0, 8).toUpperCase()
    : null;

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 sm:py-12">
      {mode === "checkout" && (
        <button
          type="button"
          onClick={onBackToPreview}
          className="mb-6 inline-flex min-h-[44px] cursor-pointer items-center gap-1 text-sm font-medium text-[#0A2540] underline underline-offset-4 transition-colors hover:text-[#BA2221]"
        >
          ← Voltar para o resultado
        </button>
      )}

      {mode === "checkout" ? (
        <div className="rounded-xl border border-[#DCE3EC] bg-white p-6 sm:p-8">
          <h1
            id="heading-checkout"
            tabIndex={-1}
            className="mb-5 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
          >
            Receba sua análise completa
          </h1>

          {/* Resumo do Pedido */}
          <div className="mb-6 flex items-center justify-between gap-4 rounded-lg border border-[#DCE3EC] bg-[#F4F7FA] p-4">
            <div>
              <p className="text-sm font-semibold text-[#0A2540] sm:text-base">
                Análise de currículo Applin
              </p>
              <p className="text-xs text-[#526277]">{jobNote}</p>
            </div>
            <span className="whitespace-nowrap font-serif text-xl font-bold text-[#0A2540]">
              {displayPrice}
            </span>
          </div>

          <form
            onSubmit={onSubmitAuthAndGeneratePix}
            className="space-y-5"
            noValidate
          >
            {/* Campo único de E-mail */}
            <div>
              <label
                htmlFor="checkout-email"
                className="mb-1.5 block text-sm font-semibold text-[#0A2540]"
              >
                E-mail para receber o relatório
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="seuemail@exemplo.com.br"
                className="min-h-[48px] w-full rounded-lg border border-[#DCE3EC] bg-white px-4 py-2.5 text-base text-[#1E293B] focus:border-[#0A2540] focus:outline-none"
              />
              {showEmailError && (
                <p className="mt-1.5 text-xs font-medium text-[#BA2221]">
                  Digite um endereço de e-mail válido.
                </p>
              )}
            </div>

            {/* Caixa única obrigatória de consentimento */}
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-[#DCE3EC] bg-[#F4F7FA] p-4">
              <input
                id="checkout-consent"
                type="checkbox"
                checked={analysisConsent}
                onChange={(e) => onAnalysisConsentChange(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded accent-[#0A2540]"
              />
              <span className="text-sm leading-relaxed text-[#1E293B]">
                Autorizo o armazenamento do currículo e a análise por IA,
                conforme a{" "}
                <Link
                  href="/privacidade#analise-curriculo"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#0A2540] underline underline-offset-2 hover:text-[#BA2221]"
                >
                  Política de Privacidade
                </Link>
                .
              </span>
            </label>

            {siteKey && (
              <div
                ref={turnstileContainerRef}
                className="flex justify-center"
              />
            )}

            {errorMsg && (
              <div
                role="alert"
                className="rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-sm font-medium text-[#B45309]"
              >
                {errorMsg}
              </div>
            )}

            {/* Linha de segurança operacional (público 45+) */}
            <div className="flex items-start gap-2.5 text-xs text-[#526277] sm:text-sm">
              <Lock
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D]"
                aria-hidden="true"
              />
              <span>
                Após o pagamento, o relatório abre nesta mesma tela e também é
                enviado para o seu e-mail em poucos minutos.
              </span>
            </div>

            <button
              id="btn-generate-pix"
              type="submit"
              disabled={!canSubmit}
              className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-6 py-3.5 text-base font-semibold text-white transition-all hover:bg-[#16385C] disabled:cursor-not-allowed disabled:opacity-45"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Gerando Pix...</span>
                </>
              ) : (
                <span>
                  Autorizar análise e gerar Pix de{" "}
                  {displayPrice}
                </span>
              )}
            </button>
          </form>
        </div>
      ) : (
        <div className="rounded-xl border border-[#DCE3EC] bg-white p-6 text-center sm:p-8">
          <div className="mb-4 inline-flex flex-wrap items-center justify-center gap-2 rounded-full border border-[#DCE3EC] bg-[#F4F7FA] px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#0A2540]">
            {shortOrderId && <span>Pedido {shortOrderId}</span>}
            {shortOrderId && <span aria-hidden="true">·</span>}
            <span>
              {effectiveExpired ? (
                <span className="text-[#BA2221]">Pix expirado</span>
              ) : (
                <>
                  Expira em{" "}
                  <span className="font-mono text-[#BA2221]">
                    {countdown.text}
                  </span>
                </>
              )}
            </span>
          </div>

          <h1
            id="heading-pix"
            tabIndex={-1}
            className="mb-2 font-serif text-2xl font-bold text-[#0A2540] sm:text-3xl"
          >
            {effectiveExpired ? "Esse código Pix expirou" : "Seu Pix está pronto"}
          </h1>
          <p className="mb-6 text-sm text-[#526277] sm:text-base">
            {effectiveExpired ? (
              "Seu currículo continua salvo. Gere um novo código Pix sem precisar reenviar o arquivo."
            ) : (
              <>
                Pague{" "}
                <strong className="text-[#0A2540]">
                  {displayPrice}
                </strong>{" "}
                para receber a análise completa.
              </>
            )}
          </p>

          {errorMsg && (
            <div
              role="alert"
              className="mb-5 rounded-lg border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-left text-sm font-medium text-[#B45309]"
            >
              {errorMsg}
            </div>
          )}

          {effectiveExpired ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={onRegeneratePix}
              className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#16385C] disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Gerando novo Pix...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-5 w-5" aria-hidden="true" />
                  <span>
                    Gerar novo código Pix ({displayPrice})
                  </span>
                </>
              )}
            </button>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Ajuste #4: Pix Copia e Cola priorizado no celular (order-1 sm:order-2) */}
              <div className="order-1 space-y-3 sm:order-2">
                <button
                  id="btn-copy-pix"
                  type="button"
                  onClick={onCopyPix}
                  className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#0A2540] px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-[#16385C]"
                >
                  {copiedPix ? (
                    <>
                      <Check className="h-5 w-5" aria-hidden="true" />
                      <span>Código Pix copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-5 w-5" aria-hidden="true" />
                      <span>Copiar código Pix</span>
                    </>
                  )}
                </button>

                <div className="rounded-lg border border-[#DCE3EC] bg-[#F4F7FA] p-3 text-left">
                  <label
                    htmlFor="pix-code"
                    className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#526277]"
                  >
                    Código Pix Copia e Cola
                  </label>
                  <input
                    id="pix-code"
                    type="text"
                    readOnly
                    value={session?.pixPayment?.qrCode || ""}
                    onFocus={(e) => e.currentTarget.select()}
                    className="w-full truncate bg-transparent font-mono text-xs text-[#1E293B] focus:outline-none"
                  />
                </div>

                <p className="text-xs leading-relaxed text-[#526277]">
                  Abra o aplicativo do seu banco, escolha{" "}
                  <strong className="text-[#0A2540]">Pix Copia e Cola</strong> e
                  confirme o pagamento. A confirmação aparece aqui
                  automaticamente quando você voltar.
                </p>
              </div>

              {/* QR Code: em destaque no desktop (sm:order-1), abaixo no celular (order-2) */}
              {session?.pixPayment?.qrCodeBase64 && (
                <div className="order-2 flex flex-col items-center sm:order-1">
                  <div className="inline-block rounded-xl border-2 border-[#0A2540] bg-white p-3.5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={`data:image/png;base64,${session.pixPayment.qrCodeBase64}`}
                      alt={`QR Code Pix para pagamento de ${displayPrice}`}
                      className="h-40 w-40 sm:h-44 sm:w-44"
                    />
                  </div>
                  <p className="mt-2 text-xs text-[#526277]">
                    No computador, aponte a câmera do app do banco para o QR
                    Code.
                  </p>
                </div>
              )}

              <div
                role="status"
                aria-live="polite"
                className="order-3 flex items-center justify-center gap-2 rounded-lg border border-[#BBF7D0] bg-[#F0FDF4] px-3 py-2.5 text-xs font-semibold text-[#15803D]"
              >
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#15803D]" />
                <span>
                  Aguardando confirmação automática do pagamento Pix...
                </span>
              </div>

              {isStagingHost && (
                <div className="order-4 text-center">
                  <button
                    type="button"
                    disabled={isSimulatingPix}
                    onClick={() => void handleSimulateStagingPix()}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-lg border border-dashed border-amber-500 bg-amber-50 px-4 py-2 text-xs font-bold text-amber-900 transition-colors hover:bg-amber-100 disabled:opacity-50"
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
        </div>
      )}
    </div>
  );
}
