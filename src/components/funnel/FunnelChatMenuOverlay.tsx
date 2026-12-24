"use client";

import { ArrowLeft, Sparkles, X } from "lucide-react";

export interface FunnelChatMenuOverlayProps {
  compact: boolean;
  soundEnabled: boolean;
  onClose: () => void;
  onMinimize?: () => void;
  onResetConversation: () => void;
  onToggleSound: () => void;
}

export default function FunnelChatMenuOverlay({
  compact,
  soundEnabled,
  onClose,
  onMinimize,
  onResetConversation,
  onToggleSound,
}: FunnelChatMenuOverlayProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Opções da conversa"
      className="absolute inset-0 z-30 flex flex-col bg-white text-[#0A2540]"
    >
      <div className="flex min-h-[52px] shrink-0 items-center justify-between border-b border-slate-100 px-3 shadow-[0_1px_3px_rgba(15,23,42,0.06)]">
        <button
          type="button"
          onClick={onClose}
          aria-label="Voltar para a conversa"
          className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] transition hover:bg-slate-100"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <span className="font-sans text-[15px] font-bold text-[#0A2540]">
          Assistente Applin
        </span>
        {compact && onMinimize ? (
          <button
            type="button"
            onClick={onMinimize}
            aria-label="Minimizar chat"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl text-[#0A2540] transition hover:bg-slate-100"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        ) : (
          <div className="w-10" aria-hidden="true" />
        )}
      </div>

      <div className="flex-1 space-y-2.5 overflow-y-auto p-4">
        <button
          type="button"
          onClick={onResetConversation}
          className="flex min-h-[46px] w-full cursor-pointer items-center gap-3 rounded-xl bg-slate-100/90 px-4 py-2.5 text-left text-[14px] font-medium text-[#0A2540] transition hover:bg-slate-200/70"
        >
          <Sparkles className="h-4.5 w-4.5 text-emerald-600" aria-hidden="true" />
          <span>Iniciar nova conversa</span>
        </button>

        <div className="flex min-h-[46px] items-center justify-between rounded-xl bg-slate-100/90 px-4 py-2.5">
          <span className="text-[14px] font-medium text-[#0A2540]">
            Notificações sonoras de conversas
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={soundEnabled}
            aria-label="Notificações sonoras de conversas"
            onClick={onToggleSound}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
              soundEnabled ? "bg-emerald-500" : "bg-slate-300"
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                soundEnabled ? "translate-x-5.5" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <div className="pt-1">
          <div className="border-t border-slate-200/80" />
        </div>
      </div>
    </div>
  );
}
