"use client";

import Link from "next/link";
import { Check, CheckCircle2, Copy, Lock } from "lucide-react";
import type { FunnelSessionDto } from "@/lib/funnel/apiClient";

export interface FunnelResultPixStepProps {
  session: FunnelSessionDto;
  activeName: string;
  activeEmail: string;
  isBusy: boolean;
  pixCopied: boolean;
  pixSecondsLeft: number;
  onGeneratePix: () => void;
  onCopyPix: () => void;
}

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function FunnelResultPixStep({
  session,
  activeName,
  activeEmail,
  isBusy,
  pixCopied,
  pixSecondsLeft,
  onGeneratePix,
  onCopyPix,
}: FunnelResultPixStepProps) {
  const preview = session.analysisPreview;
  if (!preview) return null;

  const isPaid =
    session.status === "pago" ||
    session.status === "em_revisao" ||
    session.status === "entregue";
  const isPixOpen =
    session.status === "aguardando_pix" && Boolean(session.pixPayment);
  const isPixExpired = isPixOpen && pixSecondsLeft <= 0;

  return (
    <div className="space-y-4">
      {/* Card Nota ATS */}
      <div className="rounded-2xl border border-slate-300 bg-slate-50 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              Diagnóstico Gratuito
            </span>
            <h3 className="mt-0.5 font-serif text-xl font-bold text-[#0A2540]">
              Nota do seu currículo
            </h3>
          </div>
          <div className="flex h-20 w-20 shrink-0 flex-col items-center justify-center rounded-2xl bg-[#0A2540] text-white">
            <span className="font-serif text-2xl font-bold leading-none">
              {preview.score}
            </span>
            <span className="mt-1 text-xs text-slate-200">de 100</span>
          </div>
        </div>
        <p className="mt-3 text-base leading-relaxed text-slate-800">
          {preview.summaryFeedback}
        </p>
      </div>

      {/* 2 Pontos Fortes */}
      <div className="rounded-2xl border border-emerald-700/25 bg-emerald-50/70 p-4">
        <h4 className="text-base font-bold text-emerald-950">
          2 Pontos fortes do seu currículo
        </h4>
        <ul className="mt-2 space-y-2 text-base text-emerald-950">
          {preview.strengths.map((s, idx) => (
            <li key={idx} className="flex items-start gap-2">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-emerald-700" />
              <span>{s}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* 3 Pontos para Corrigir */}
      <div className="rounded-2xl border border-amber-300 bg-amber-50/70 p-4">
        <h4 className="text-base font-bold text-amber-950">
          3 Pontos para corrigir agora
        </h4>
        <ol className="mt-2 list-decimal space-y-2 pl-5 text-base text-slate-900">
          {preview.painPoints.map((p, idx) => (
            <li key={idx}>{p}</li>
          ))}
        </ol>
      </div>

      {/* Aderência à vaga alvo */}
      {preview.jobMatch && (
        <div className="space-y-2.5 rounded-2xl border border-slate-300 bg-white p-4">
          <h4 className="font-serif text-[17px] font-bold text-[#0A2540]">
            Aderência à vaga alvo: {preview.jobMatch.adherenceScore}%
          </h4>
          {preview.jobMatch.matchedRequirements.length > 0 && (
            <div>
              <p className="text-sm font-bold text-emerald-800">
                Requisitos atendidos:
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-800">
                {preview.jobMatch.matchedRequirements.map((m, idx) => (
                  <li key={idx}>{m}</li>
                ))}
              </ul>
            </div>
          )}
          {preview.jobMatch.gaps.length > 0 && (
            <div>
              <p className="text-sm font-bold text-amber-900">
                Lacunas honestas para corrigir:
              </p>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-slate-700">
                {preview.jobMatch.gaps.map((g, idx) => (
                  <li key={idx}>{g}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Bloco Transacional: Confirmado | Pix Aberto | Oferta com Prévia Bloqueada */}
      {isPaid ? (
        <div
          role="status"
          className="space-y-2 rounded-2xl border-2 border-emerald-700 bg-emerald-50 p-5 text-emerald-950"
        >
          <p className="font-serif text-lg font-bold text-emerald-900">
            ✓ Pagamento confirmado! Nossa equipe já está revisando seu currículo
          </p>
          <p className="text-base leading-relaxed">
            Obrigado, <strong>{activeName}</strong>! Um especialista do{" "}
            <strong>Applin Carreiras</strong> está revisando seu currículo
            otimizado e enviará os arquivos finais em{" "}
            <strong>PDF profissional</strong> e <strong>Word (.docx)</strong>{" "}
            para <strong>{activeEmail}</strong>.
          </p>
        </div>
      ) : isPixOpen && session.pixPayment ? (
        isPixExpired ? (
          <div className="space-y-3 rounded-2xl border-2 border-amber-500 bg-amber-50 p-5 text-center">
            <p className="font-serif text-lg font-bold text-amber-950">
              Este código Pix expirou.
            </p>
            <p className="text-sm text-amber-900">
              Por segurança, cada código Pix vale por 30 minutos. Toque abaixo
              para gerar um novo:
            </p>
            <button
              type="button"
              disabled={isBusy}
              onClick={onGeneratePix}
              className="min-h-[50px] w-full cursor-pointer rounded-xl bg-[#BA2221] px-4 py-3 text-base font-bold text-white hover:bg-[#991B1B] disabled:opacity-60"
            >
              {isBusy ? "Gerando..." : "Gerar novo Pix (R$ 9,90)"}
            </button>
          </div>
        ) : (
          <div className="space-y-3.5 rounded-2xl border-2 border-[#0A2540] bg-white p-5 text-center shadow-sm">
            <p className="text-base font-bold text-[#0A2540]">
              Escaneie o QR Code ou copie o código Pix abaixo
            </p>
            <p className="text-sm text-slate-700">
              Válido por <strong>{formatCountdown(pixSecondsLeft)}</strong> ·
              Valor: <strong>R$ 9,90</strong>
            </p>

            {session.pixPayment.qrCodeBase64 && (
              <div className="mx-auto inline-flex flex-col items-center rounded-xl border border-slate-200 bg-slate-50 p-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`data:image/png;base64,${session.pixPayment.qrCodeBase64}`}
                  alt="QR Code Pix de R$ 9,90"
                  className="h-44 w-44"
                />
                <span className="mt-1.5 text-xs font-semibold text-slate-600">
                  Applin Carreiras · Confirmação automática
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onCopyPix}
              className={`flex min-h-[52px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl px-4 py-3 text-base font-bold text-white transition ${
                pixCopied
                  ? "bg-emerald-700"
                  : "bg-[#0A2540] hover:bg-[#13385E]"
              }`}
            >
              {pixCopied ? (
                <>
                  <Check className="h-5 w-5" aria-hidden="true" />
                  Código Pix Copiado!
                </>
              ) : (
                <>
                  <Copy className="h-5 w-5" aria-hidden="true" />
                  Copiar código Pix
                </>
              )}
            </button>
            <p className="text-xs text-slate-600">
              Assim que você pagar, esta tela confirma automaticamente.
            </p>
          </div>
        )
      ) : (
        <div className="space-y-4 rounded-2xl border-2 border-[#0A2540]/25 bg-slate-50 p-5">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0A2540] text-white">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <span className="block text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                Versão Otimizada Pronta para Revisão
              </span>
              <h4 className="font-serif text-[18px] font-bold text-[#0A2540]">
                Currículo Otimizado + Revisão Humana Applin
              </h4>
            </div>
          </div>

          {/* Prévia bloqueada (sem texto real do draft antes do pagamento) */}
          <div
            aria-hidden="true"
            className="select-none rounded-xl border border-slate-300 bg-white p-4"
          >
            <div className="h-3.5 w-2/5 rounded bg-slate-200" />
            <div className="mt-2 h-2.5 w-3/5 rounded bg-slate-100" />
            <div className="mt-4 space-y-2">
              <div className="h-2.5 w-full rounded bg-slate-100" />
              <div className="h-2.5 w-11/12 rounded bg-slate-100" />
              <div className="h-2.5 w-4/5 rounded bg-slate-100" />
            </div>
            <p className="mt-3 text-center text-xs font-bold text-slate-600">
              Conteúdo protegido até a confirmação do Pix
            </p>
          </div>

          <ul className="space-y-2 text-base text-slate-900">
            <li>
              ✓ Versão otimizada para triagem ATS em{" "}
              <strong>PDF profissional + Word (.docx)</strong>
            </li>
            <li>
              ✓ <strong>Revisão humana pela equipe Applin</strong> antes da
              entrega por e-mail
            </li>
            <li>
              ✓ <strong>Garantia de reembolso em 7 dias</strong> (
              <Link
                href="/termos#reembolso"
                target="_blank"
                className="font-bold text-[#0A2540] underline"
              >
                ver regras
              </Link>
              )
            </li>
          </ul>

          <button
            type="button"
            disabled={isBusy}
            onClick={onGeneratePix}
            className="flex min-h-[54px] w-full cursor-pointer items-center justify-center rounded-xl bg-[#BA2221] px-5 py-3 text-[17px] font-bold text-white shadow-sm transition hover:bg-[#991B1B] disabled:opacity-60"
          >
            {isBusy ? "Gerando Pix..." : "Desbloquear via Pix por R$ 9,90"}
          </button>
        </div>
      )}
    </div>
  );
}
