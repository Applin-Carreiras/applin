"use client";

import Link from "next/link";
import FunnelBotMessage from "./FunnelBotMessage";

export type OpenerIntent = "none" | "xray" | "how" | "recover";

export interface FunnelChatOpenerProps {
  showOptions: boolean;
  openerIntent: OpenerIntent;
  onSelectIntent: (intent: OpenerIntent) => void;
  onMinimize?: () => void;
}

/**
 * Abertura conversacional do chat com 3 pílulas de intenção rápida
 * (estilo RD Station / Wellhub) para reduzir atrito inicial no mobile.
 */
export default function FunnelChatOpener({
  showOptions,
  openerIntent,
  onSelectIntent,
  onMinimize,
}: FunnelChatOpenerProps) {
  return (
    <>
      <FunnelBotMessage>
        <p>
          Oi! Quer descobrir por que os robôs (ATS) podem estar barrando seu
          currículo — e como destravar isso em 1 minuto?
        </p>
      </FunnelBotMessage>

      {showOptions && openerIntent === "none" && (
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => onSelectIntent("xray")}
            className="max-w-[90%] cursor-pointer rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-right text-sm font-medium text-[#0A2540] shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:border-slate-300 hover:bg-slate-50"
          >
            Quero fazer o Raio-X do meu currículo
          </button>
          <button
            type="button"
            onClick={() => onSelectIntent("how")}
            className="max-w-[90%] cursor-pointer rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-right text-sm font-medium text-[#0A2540] shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:border-slate-300 hover:bg-slate-50"
          >
            Como funciona a análise por R$ 9,90?
          </button>
          <button
            type="button"
            onClick={() => onSelectIntent("recover")}
            className="max-w-[90%] cursor-pointer rounded-2xl border border-slate-200/90 bg-white px-4 py-2.5 text-right text-sm font-medium text-[#0A2540] shadow-[0_1px_2px_rgba(15,23,42,0.05)] transition hover:border-slate-300 hover:bg-slate-50"
          >
            Já paguei e quero recuperar meu diagnóstico
          </button>
        </div>
      )}

      {openerIntent === "how" && (
        <>
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs">
            Como funciona a análise por R$ 9,90?
          </div>
          <FunnelBotMessage className="space-y-2.5">
            <p>
              Você envia seu currículo (PDF ou Word) e fazemos uma{" "}
              <strong>verificação técnica no navegador</strong>. Para
              desbloquear o <strong>Raio-X completo por IA</strong> +{" "}
              <strong>3 reescritas prontas</strong> (objetivo, resumo e
              experiência), o valor único é <strong>R$ 9,90 no Pix</strong>.
            </p>
            {showOptions && (
              <button
                type="button"
                onClick={() => onSelectIntent("xray")}
                className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#133863]"
              >
                Começar meu Raio-X agora →
              </button>
            )}
          </FunnelBotMessage>
        </>
      )}

      {openerIntent === "recover" && (
        <>
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs">
            Já paguei e quero recuperar meu diagnóstico
          </div>
          <FunnelBotMessage className="space-y-2.5">
            <p>
              Sem problemas! Você pode reenviar o link do seu diagnóstico
              diretamente para o mesmo e-mail usado na compra:
            </p>
            <Link
              href="/servicos/analisar-curriculo?recuperar=1"
              onClick={() => onMinimize?.()}
              className="inline-flex min-h-[38px] items-center justify-center rounded-full bg-[#0A2540] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#133863]"
            >
              Recuperar meu diagnóstico →
            </Link>
          </FunnelBotMessage>
        </>
      )}

      {openerIntent === "xray" && (
        <>
          <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-semibold text-white shadow-xs">
            Quero fazer o Raio-X do meu currículo
          </div>
          <FunnelBotMessage>
            Perfeito! Vou te guiar em menos de 1 minuto.{" "}
            <strong>Como posso te chamar?</strong>
          </FunnelBotMessage>
        </>
      )}
    </>
  );
}
