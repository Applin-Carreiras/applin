"use client";

import Link from "next/link";
import { Check, Copy, Loader2, X } from "lucide-react";
import type { FunnelSessionDto } from "@/lib/funnel/apiClient";

export interface AnaliseCheckoutModalProps {
  session: FunnelSessionDto | null;
  pixActive: boolean;
  email: string;
  onEmailChange: (v: string) => void;
  analysisConsent: boolean;
  onAnalysisConsentChange: (v: boolean) => void;
  marketingOptIn: boolean;
  onMarketingOptInChange: (v: boolean) => void;
  isSubmitting: boolean;
  copiedPix: boolean;
  errorMsg: string | null;
  onSubmit: (e: React.FormEvent) => void;
  onCopyPix: () => void;
  onClose: () => void;
}

/**
 * Etapa 4 — Modal de Checkout Pix (R$ 9,90) exclusivo da LP /analise.
 * Mobile-first: botão "Copiar código Pix (R$ 9,90)" acima do QR Code em telas pequenas.
 */
export default function AnaliseCheckoutModal({
  session,
  pixActive,
  email,
  onEmailChange,
  analysisConsent,
  onAnalysisConsentChange,
  marketingOptIn,
  onMarketingOptInChange,
  isSubmitting,
  copiedPix,
  errorMsg,
  onSubmit,
  onCopyPix,
  onClose,
}: AnaliseCheckoutModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-pix-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
    >
      <div className="max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 text-[#0A2540] shadow-2xl sm:p-7">
        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
              Pagamento único · Sem assinatura
            </p>
            <h2
              id="checkout-pix-modal-title"
              className="mt-1 font-sans text-xl font-extrabold text-[#0A2540]"
            >
              Falta só 1 passo para liberar seu Raio-X completo
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de pagamento"
            className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl text-slate-500 hover:bg-slate-100 hover:text-[#0A2540]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3 text-sm">
          <span className="font-bold text-[#0A2540]">
            Análise Completa de Currículo Applin
          </span>
          <span className="font-sans text-lg font-extrabold text-emerald-700">
            R$ 9,90
          </span>
        </div>

        {!pixActive ? (
          <form onSubmit={onSubmit} className="mt-4 space-y-3.5">
            <div>
              <label
                htmlFor="checkout-email"
                className="mb-1 block text-xs font-bold text-slate-700"
              >
                Seu melhor e-mail (para enviarmos uma cópia do seu relatório):
              </label>
              <input
                id="checkout-email"
                type="email"
                required
                value={email}
                onChange={(e) => onEmailChange(e.target.value)}
                placeholder="seuemail@exemplo.com"
                autoComplete="email"
                className="min-h-[48px] w-full rounded-xl border-2 border-slate-200 bg-white px-4 text-base text-[#0A2540] focus:border-[#0A2540] focus:outline-none"
              />
            </div>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-snug text-slate-800">
              <input
                type="checkbox"
                checked={analysisConsent}
                onChange={(e) => onAnalysisConsentChange(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#0A2540]"
              />
              <span>
                <strong className="text-[#BA2221]">(Obrigatório)</strong>{" "}
                Concordo em armazenar meu currículo em servidor privado e
                analisá-lo de forma automatizada com inteligência artificial,
                conforme a{" "}
                <Link
                  href="/privacidade#analise-curriculo"
                  target="_blank"
                  className="font-bold text-[#0A2540] underline"
                >
                  Política de Privacidade
                </Link>
                .
              </span>
            </label>

            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 text-xs leading-snug text-slate-600">
              <input
                type="checkbox"
                checked={marketingOptIn}
                onChange={(e) => onMarketingOptInChange(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer accent-[#0A2540]"
              />
              <span>
                <strong>(Opcional)</strong> Quero receber lembretes da análise e
                dicas do Applin (descadastro em 1 clique).
              </span>
            </label>

            {errorMsg && (
              <div
                role="alert"
                className="rounded-xl border border-amber-400 bg-amber-50 px-3.5 py-2.5 text-xs font-semibold text-amber-950"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400 disabled:opacity-60"
            >
              {isSubmitting ? (
                <>
                  <Loader2
                    className="h-5 w-5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Gerando código Pix...</span>
                </>
              ) : (
                <span>Gerar código Pix (R$ 9,90)</span>
              )}
            </button>
          </form>
        ) : (
          <div className="mt-4 space-y-4">
            <ol className="space-y-1 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700">
              <li>
                <strong>1.</strong> Escaneie o QR Code ou clique em{" "}
                <strong>“Copiar código Pix”</strong>.
              </li>
              <li>
                <strong>2.</strong> Pague no app do seu banco — a confirmação
                leva menos de <strong>5 segundos</strong>.
              </li>
              <li>
                <strong>3.</strong> Esta tela atualizará{" "}
                <strong>automaticamente</strong> com seu relatório completo
                liberado.
              </li>
            </ol>

            {/* Mobile-first: Botão Copiar acima do QR Code no celular */}
            <div className="flex flex-col gap-4">
              <div className="order-1 space-y-2.5 sm:order-2">
                <button
                  type="button"
                  onClick={onCopyPix}
                  className="inline-flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-extrabold text-slate-950 shadow-lg shadow-emerald-500/25 transition hover:bg-emerald-400"
                >
                  {copiedPix ? (
                    <>
                      <Check className="h-5 w-5" aria-hidden="true" />
                      <span>Código Pix copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-5 w-5" aria-hidden="true" />
                      <span>Copiar código Pix (R$ 9,90)</span>
                    </>
                  )}
                </button>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-2.5">
                  <p className="break-all font-mono text-[11px] text-slate-700">
                    {session?.pixPayment?.qrCode}
                  </p>
                </div>
              </div>

              <div className="order-2 flex flex-col items-center sm:order-1">
                {session?.pixPayment?.qrCodeBase64 && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`data:image/png;base64,${session.pixPayment.qrCodeBase64}`}
                    alt="QR Code Pix para pagamento de R$ 9,90"
                    className="h-44 w-44 rounded-xl border border-slate-200 p-2"
                  />
                )}
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-2 text-xs font-semibold text-emerald-800"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              <span>
                Aguardando confirmação automática do Pix (atualiza sozinho)...
              </span>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-[11px] text-slate-500">
          Não é assinatura. Você paga uma única vez e tem garantia total de 7
          dias se não gostar da análise.
        </p>
      </div>
    </div>
  );
}
