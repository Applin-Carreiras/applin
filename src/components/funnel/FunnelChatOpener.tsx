"use client";

import Link from "next/link";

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
      <div className="max-w-[94%] space-y-1.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-[#0A2540]">
        <p>
          Oi! Quer descobrir por que os robôs (ATS) podem estar barrando seu
          currículo — e como destravar isso em 1 minuto?
        </p>
      </div>

      {showOptions && openerIntent === "none" && (
        <div className="flex flex-col items-end gap-2">
          <button
            type="button"
            onClick={() => onSelectIntent("xray")}
            className="max-w-[92%] cursor-pointer rounded-2xl border border-[#0A2540]/25 bg-white px-4 py-2.5 text-right text-sm font-semibold text-[#0A2540] shadow-2xs transition hover:border-[#0A2540] hover:bg-slate-50"
          >
            Quero fazer o Raio-X do meu currículo
          </button>
          <button
            type="button"
            onClick={() => onSelectIntent("how")}
            className="max-w-[92%] cursor-pointer rounded-2xl border border-[#0A2540]/25 bg-white px-4 py-2.5 text-right text-sm font-semibold text-[#0A2540] shadow-2xs transition hover:border-[#0A2540] hover:bg-slate-50"
          >
            Como funciona a análise por R$ 9,90?
          </button>
          <button
            type="button"
            onClick={() => onSelectIntent("recover")}
            className="max-w-[92%] cursor-pointer rounded-2xl border border-[#0A2540]/25 bg-white px-4 py-2.5 text-right text-sm font-semibold text-[#0A2540] shadow-2xs transition hover:border-[#0A2540] hover:bg-slate-50"
          >
            Já paguei e quero recuperar meu diagnóstico
          </button>
        </div>
      )}

      {openerIntent === "how" && (
        <>
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
            Como funciona a análise por R$ 9,90?
          </div>
          <div className="max-w-[94%] space-y-2.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-[#0A2540]">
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
                className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#0A2540] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0f3459]"
              >
                Começar meu Raio-X agora →
              </button>
            )}
          </div>
        </>
      )}

      {openerIntent === "recover" && (
        <>
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
            Já paguei e quero recuperar meu diagnóstico
          </div>
          <div className="max-w-[94%] space-y-2.5 rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-[#0A2540]">
            <p>
              Sem problemas! Você pode reenviar o link do seu diagnóstico
              diretamente para o mesmo e-mail usado na compra:
            </p>
            <Link
              href="/servicos/analisar-curriculo?recuperar=1"
              onClick={() => onMinimize?.()}
              className="inline-flex min-h-[40px] items-center justify-center rounded-full bg-[#0A2540] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0f3459]"
            >
              Recuperar meu diagnóstico →
            </Link>
          </div>
        </>
      )}

      {openerIntent === "xray" && (
        <>
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-[#0D2B4E] px-4 py-2.5 text-sm font-bold text-white">
            Quero fazer o Raio-X do meu currículo
          </div>
          <div className="max-w-[94%] rounded-2xl rounded-tl-sm border border-slate-200 bg-slate-50 p-3.5 text-sm leading-relaxed text-[#0A2540]">
            Perfeito! Vou te guiar em menos de 1 minuto.{" "}
            <strong>Como posso te chamar?</strong>
          </div>
        </>
      )}
    </>
  );
}
