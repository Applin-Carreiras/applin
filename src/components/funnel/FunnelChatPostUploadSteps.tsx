"use client";

import { RefreshCw } from "lucide-react";
import {
  FunnelDiagnosticResultCard,
  FunnelPixCheckoutCard,
} from "./FunnelCheckoutAndResult";
import FunnelBotMessage from "./FunnelBotMessage";
import type { FunnelSessionDto } from "@/lib/funnel/apiClient";
import type { OnboardingStep } from "./funnelChatHelpers";

export interface FunnelChatPostUploadStepsProps {
  step: OnboardingStep;
  session: FunnelSessionDto | null;
  activeName: string;
  activeArea: string;
  activeEmail: string;
  pixExpired: boolean;
  isGeneratingPix: boolean;
  copiedPix: boolean;
  isResumedBanner: boolean;
  stageLabel: string;
  onGeneratePix: () => void;
  onCopyPixCode: () => void;
  onResetConversation: () => void;
  onRetryUpload: () => void;
}

export default function FunnelChatPostUploadSteps({
  step,
  session,
  activeName,
  activeArea,
  activeEmail,
  pixExpired,
  isGeneratingPix,
  copiedPix,
  isResumedBanner,
  stageLabel,
  onGeneratePix,
  onCopyPixCode,
  onResetConversation,
  onRetryUpload,
}: FunnelChatPostUploadStepsProps) {
  return (
    <>
      {/* Etapa 7: Transição Emocional -> Racional + Checkout Pix */}
      {step === "checkout" && (
        <>
          <FunnelBotMessage className="space-y-2">
            <p>
              <strong>{activeName || "Pronto"}</strong>, seu currículo já está
              pronto para o <strong>Raio-X Completo</strong>. Em menos de 1
              minuto após o pagamento, você recebe na tela e no e-mail{" "}
              <strong>{activeEmail}</strong>:
            </p>
            <ol className="list-decimal space-y-1 pl-4 text-slate-800">
              <li>
                <strong>Sua Nota ATS (0 a 100)</strong> para{" "}
                {activeArea || "sua área"};
              </li>
              <li>
                <strong>Os 3 erros exatos</strong> que estão travando suas
                entrevistas hoje;
              </li>
              <li>
                <strong>O que escrever no lugar</strong> (frases prontas e
                palavras-chave da área).
              </li>
            </ol>
            <p>
              É <strong>pagamento único de R$ 9,90 no Pix</strong> — sem
              mensalidade e sem cartão.
            </p>
          </FunnelBotMessage>

          <FunnelPixCheckoutCard
            session={session}
            fallbackEmail={activeEmail}
            pixExpired={pixExpired}
            isGeneratingPix={isGeneratingPix}
            copiedPix={copiedPix}
            onGeneratePix={onGeneratePix}
            onCopyPixCode={onCopyPixCode}
          />

          <div className="flex flex-col items-center gap-1 pt-1 text-center">
            {!isResumedBanner && (
              <p className="text-xs text-slate-600">
                Não quer continuar esta tentativa? Você pode enviar outro
                currículo do zero.
              </p>
            )}
            <button
              type="button"
              onClick={onResetConversation}
              className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] transition hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analisar outro currículo / Iniciar nova análise</span>
            </button>
          </div>
        </>
      )}

      {/* Etapa 8: Processamento assíncrono pós-Pix */}
      {step === "processing" && (
        <FunnelBotMessage>
          {session?.analysisStage === "failed" ? (
            <div className="space-y-3">
              <p className="font-bold text-[#BA2221]">
                Tivemos uma instabilidade rápida ao ler seu arquivo agora — mas
                seu pagamento já está garantido. Clique abaixo para tentar
                novamente sem pagar nada a mais.
              </p>
              <button
                type="button"
                onClick={onRetryUpload}
                className="inline-flex min-h-[48px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 text-sm font-extrabold text-slate-950 hover:bg-emerald-400"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Tentar análise novamente</span>
              </button>
            </div>
          ) : (
            <div role="status" className="space-y-1.5">
              <div className="flex items-center gap-3">
                <span className="inline-flex gap-1.5" aria-hidden="true">
                  <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 motion-reduce:animate-none" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:150ms] motion-reduce:animate-none" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-emerald-600 [animation-delay:300ms] motion-reduce:animate-none" />
                </span>
                <span className="font-bold text-[#0A2540]">{stageLabel}</span>
              </div>
            </div>
          )}
        </FunnelBotMessage>
      )}

      {/* Etapa 9: Resultado Completo */}
      {step === "result" && session?.analysisPreview && (
        <>
          <FunnelBotMessage variant="success" className="space-y-2">
            <p>
              <strong>Pronto, {activeName || "aqui está"}!</strong> Aqui está o
              seu <strong>Raio-X Completo</strong>.
            </p>
            <p className="text-slate-800">
              Comece aplicando os <strong>3 ajustes prioritários</strong> abaixo
              antes de enviar sua próxima candidatura — você não precisa refazer
              o currículo do zero, só corrigir o que os filtros estavam
              bloqueando. Também enviei uma cópia para{" "}
              <strong>{activeEmail}</strong>.
            </p>
          </FunnelBotMessage>

          <FunnelDiagnosticResultCard
            session={session}
            fallbackEmail={activeEmail}
          />

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onResetConversation}
              className="inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-[#0A2540] transition hover:bg-slate-100"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Analisar outro currículo / Iniciar nova análise</span>
            </button>
          </div>
        </>
      )}
    </>
  );
}
