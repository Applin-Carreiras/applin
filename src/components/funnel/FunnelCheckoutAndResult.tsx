"use client";

import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Copy,
  Mail,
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
    fallbackEmail,
    pixExpired,
    isGeneratingPix,
    copiedPix,
    onGeneratePix,
    onCopyPixCode,
  } = props;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#0A2540] bg-slate-50 p-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
              Currículo salvo com sucesso
            </p>
            <h2 className="mt-1 text-xl font-bold text-[#0A2540]">
              Raio-X Profissional de Currículo ATS
            </h2>
          </div>
          <div className="text-right">
            <p className="text-2xl font-extrabold text-[#0A2540]">R$ 9,90</p>
            <p className="text-xs text-slate-600">Pagamento único Pix</p>
          </div>
        </div>

        <ul className="mt-4 space-y-2 text-sm text-slate-700">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>Nota de Aderência ATS (0 a 100)</strong> explicando como
              os sistemas de triagem leem seu arquivo.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>2 pontos fortes reais</strong> e os{" "}
              <strong>3 ajustes prioritários</strong> que mais travam suas
              entrevistas.
            </span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              <strong>Aderência à vaga alvo</strong> (quando informada) + cópia
              enviada para seu e-mail ({session?.email || fallbackEmail}).
            </span>
          </li>
        </ul>

        <p className="mt-4 text-xs text-slate-600">
          Garantia de reembolso integral em 7 dias (
          <Link href="/termos#reembolso" className="font-semibold underline">
            Termos
          </Link>
          ). Assim que o Pix compensar, o diagnóstico é gerado em segundos
          automaticamente nesta tela.
        </p>

        {!session?.pixPayment || pixExpired ? (
          isGeneratingPix ? (
            <div
              role="status"
              className="mt-5 flex min-h-[56px] w-full items-center justify-center gap-2 rounded-xl border border-[#0A2540]/20 bg-white px-5 text-sm font-bold text-[#0A2540]"
            >
              <RefreshCw className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Gerando seu código Pix automaticamente...</span>
            </div>
          ) : (
            <button
              type="button"
              disabled={isGeneratingPix}
              onClick={onGeneratePix}
              className="mt-5 inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#BA2221] px-5 text-base font-bold text-white hover:bg-[#9d1a19] disabled:opacity-60"
            >
              <QrCode className="h-5 w-5" aria-hidden="true" />
              <span>
                {pixExpired
                  ? "Gerar novo Pix (R$ 9,90)"
                  : "Gerar QR Code Pix (R$ 9,90)"}
              </span>
            </button>
          )
        ) : (
          <div className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-white p-4">
            <div className="flex flex-col gap-4">
              {/* Mobile-first: Copiar código Pix aparece primeiro no celular */}
              <div className="order-1 space-y-3 sm:order-2">
                <p className="text-center text-sm font-semibold text-[#0A2540] sm:hidden">
                  Copie o código abaixo e pague no app do seu banco:
                </p>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={onCopyPixCode}
                    className="inline-flex min-h-[50px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-4 text-base font-bold text-white hover:bg-[#13385e]"
                  >
                    {copiedPix ? (
                      <>
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Código Pix copiado!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-4 w-4" aria-hidden="true" />
                        <span>Copiar código Pix</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    disabled={isGeneratingPix}
                    onClick={onGeneratePix}
                    className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-[#0A2540] hover:bg-slate-50 disabled:opacity-60"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    <span>Gerar novo Pix</span>
                  </button>
                </div>

                <div className="rounded-lg border border-slate-200 bg-slate-50 p-3">
                  <p className="break-all font-mono text-xs text-slate-700">
                    {session.pixPayment.qrCode}
                  </p>
                </div>
              </div>

              {/* QR Code: primeiro no desktop (sm:order-1), secundário no mobile (order-2) */}
              <div className="order-2 flex flex-col items-center text-center sm:order-1">
                {session.pixPayment.qrCodeBase64 ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    src={`data:image/png;base64,${session.pixPayment.qrCodeBase64}`}
                    alt="QR Code Pix para pagamento de R$ 9,90"
                    className="h-40 w-40 rounded-lg border border-slate-200 p-2 sm:h-48 sm:w-48"
                  />
                ) : null}
                <p className="mt-2 hidden text-sm font-semibold text-[#0A2540] sm:block">
                  Escaneie o QR Code no app do seu banco ou copie o código abaixo:
                </p>
              </div>
            </div>

            <div
              role="status"
              aria-live="polite"
              className="flex items-center justify-center gap-2 text-xs font-medium text-slate-600"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-600" />
              <span>
                Aguardando confirmação automática do Pix (atualiza sozinho)...
              </span>
            </div>
          </div>
        )}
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

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-[#0A2540]/15 bg-[#0A2540] p-5 text-white">
        <p className="text-xs font-bold uppercase tracking-wider text-white/80">
          Nota de Aderência ATS
        </p>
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
            Aderência à vaga alvo: {preview.jobMatch.adherenceScore}%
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

      {/* Próximo passo editorial (sem upsell/otimização paga na v1) */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
        <h3 className="text-base font-bold text-[#0A2540]">
          Pronto para aplicar os ajustes no seu currículo?
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-slate-700">
          Use nosso Gerador de Currículo ATS 100% gratuito no navegador para
          atualizar seu arquivo aplicando os 3 pontos prioritários do seu
          Raio-X.
        </p>
        <Link
          href="/ferramentas"
          className="mt-4 inline-flex min-h-[48px] w-full items-center justify-center rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white hover:bg-[#13385e]"
        >
          Abrir Ferramentas Gratuitas do Applin
        </Link>
      </div>
    </div>
  );
}
