"use client";

import Link from "next/link";
import { ArrowLeft, RotateCcw, X } from "lucide-react";

export interface FunnelChatMenuOverlayProps {
  compact: boolean;
  canGoBack: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onMinimize?: () => void;
  onResetConversation: () => void;
  onBackStep: () => void;
  onToggleSound: () => void;
}

export default function FunnelChatMenuOverlay({
  compact,
  canGoBack,
  soundEnabled,
  onClose,
  onMinimize,
  onResetConversation,
  onBackStep,
  onToggleSound,
}: FunnelChatMenuOverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Opções da conversa"
      className="absolute inset-0 z-30 flex flex-col bg-white text-[#0A2540]"
    >
      <div className="flex min-h-[60px] shrink-0 items-center justify-between border-b border-slate-200 px-3">
        <button
          type="button"
          onClick={onClose}
          aria-label="Voltar para a conversa"
          className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="font-sans text-lg font-extrabold text-[#0A2540]">
          Applin Carreiras
        </span>
        {compact && onMinimize ? (
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimizar chat"
            className="flex h-12 w-12 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="w-12" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4">
        <button
          type="button"
          onClick={onResetConversation}
          className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-base font-bold text-[#0A2540] hover:bg-slate-100"
        >
          <RotateCcw className="h-5 w-5 text-[#BA2221]" aria-hidden="true" />
          <span>Iniciar nova conversa</span>
        </button>

        <button
          type="button"
          disabled={!canGoBack}
          onClick={() => {
            onClose();
            onBackStep();
          }}
          className="flex min-h-[52px] w-full cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-left text-base font-bold text-[#0A2540] hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-45"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          <span>Voltar uma etapa</span>
        </button>

        <div className="flex min-h-[54px] items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-4 py-3">
          <span className="text-base font-bold text-[#0A2540]">
            Notificações sonoras de conversas
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Notificações sonoras de conversas"
            onClick={onToggleSound}
            className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              soundEnabled ? "bg-emerald-600" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-6 w-6 transform rounded-full bg-white shadow transition-transform ${
                soundEnabled ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        {compact && (
          <Link
            href="/servicos/analisar-curriculo"
            onClick={onClose}
            className="flex min-h-[52px] w-full items-center justify-between rounded-xl border-2 border-[#0A2540]/20 bg-white px-4 py-3 text-base font-bold text-[#0A2540] hover:bg-slate-50"
          >
            <span>Abrir análise em tela cheia</span>
            <span aria-hidden="true">↗</span>
          </Link>
        )}
      </div>
    </div>
  );
}
