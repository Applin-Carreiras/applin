"use client";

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
import type { FunnelSessionDto } from "@/lib/funnel/apiClient";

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
            R$ 9,90 · Pagamento único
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
              className="mt-4 inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 text-base font-extrabold text-slate-950 shadow-md shadow-emerald-500/20 transition hover:bg-emerald-400 disabled:opacity-60"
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
                  className="inline-flex min-h-[50px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 shadow-md shadow-emerald-500/20 transition hover:bg-emerald-400"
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
                    alt="QR Code Pix para pagamento de R$ 9,90"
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
          </div>
        )}

        <p className="mt-4 flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-slate-600">
          <Lock className="h-3.5 w-3.5 shrink-0 text-emerald-700" aria-hidden="true" />
          <span>
            Pagamento processado pelo Mercado Pago · Seu arquivo é apagado em 30
            dias (LGPD)
          </span>
        </p>
      </div>
    </div>
  );
}

export function FunnelDiagnosticResultCard(props: {
  session: FunnelSessionDto;
  fallbackEmail: string;
}) {
  const { session, fallbackEmail } = props;
  const preview = session.analysisPreview;
  if (!preview) return null;

  const scoreTierLabel =
    preview.score >= 85
      ? "Forte para triagem"
      : preview.score >= 65
        ? "No caminho certo"
        : "Precisa de atenção";

  const scoreTierClass =
    preview.score >= 85
      ? "bg-emerald-400/20 text-emerald-200 ring-emerald-400/40"
      : preview.score >= 65
        ? "bg-amber-400/20 text-amber-200 ring-amber-400/40"
        : "bg-rose-400/20 text-rose-200 ring-rose-400/40";

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#0A2540]/15 bg-gradient-to-br from-[#071A2F] to-[#13365E] p-5 text-white">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-xs font-bold uppercase tracking-wider text-white/80">
            Nota de Aderência ATS
          </p>
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ring-1 ${scoreTierClass}`}
          >
            {scoreTierLabel}
          </span>
        </div>
        <p className="mt-1 text-4xl font-extrabold">
          {preview.score}
          <span className="text-lg font-normal text-white/75">/100</span>
        </p>
        <p className="mt-2 text-sm leading-relaxed text-white/90">
          {preview.summaryFeedback}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
          <h3 className="mb-2 text-sm font-bold text-emerald-950">
            2 Pontos Fortes
          </h3>
          <ul className="space-y-2 text-sm text-emerald-900">
            {preview.strengths.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-4">
          <h3 className="mb-2 text-sm font-bold text-rose-950">
            3 Ajustes Prioritários
          </h3>
          <ul className="list-disc space-y-1.5 pl-4 text-sm text-rose-900">
            {preview.painPoints.map((item, idx) => (
              <li key={idx}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      {preview.jobMatch && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm">
          <p className="font-bold text-[#0A2540]">
            Compatibilidade com a vaga: {preview.jobMatch.adherenceScore}%
          </p>
          {preview.jobMatch.matchedRequirements.length > 0 && (
            <p className="mt-2 text-slate-700">
              <strong>Atendidos:</strong>{" "}
              {preview.jobMatch.matchedRequirements.join(" · ")}
            </p>
          )}
          {preview.jobMatch.gaps.length > 0 && (
            <p className="mt-1 text-slate-700">
              <strong>Lacunas identificadas:</strong>{" "}
              {preview.jobMatch.gaps.join(" · ")}
            </p>
          )}
        </div>
      )}

      <div className="flex items-start gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-950">
        <Mail className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
        <span>
          Enviamos uma cópia deste Raio-X com link de acesso permanente para{" "}
          <strong>{session.email || fallbackEmail}</strong>.
        </span>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-base font-bold text-[#0A2540]">
          Pronto para aplicar os ajustes no seu currículo?
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">
          Use nosso Gerador de Currículo ATS 100% gratuito no navegador para
          atualizar seu arquivo aplicando os 3 pontos prioritários do seu
          Raio-X.
        </p>
        <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
          <Link
            href="/ferramentas"
            className="inline-flex min-h-[48px] flex-1 items-center justify-center rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white hover:bg-[#13385e]"
          >
            Abrir Ferramentas Gratuitas do Applin
          </Link>
          <button
            type="button"
            onClick={() => {
              if (typeof window !== "undefined") window.print();
            }}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-[#0A2540] hover:bg-slate-100"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            <span>Expandir relatório / Imprimir</span>
          </button>
        </div>
      </div>
    </div>
  );
}
