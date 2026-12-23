"use client";

import { MoreHorizontal, X } from "lucide-react";

export interface FunnelChatHeaderProps {
  compact?: boolean;
  onOpenMenu: () => void;
  onMinimize?: () => void;
}

/**
 * Cabeçalho dark gradiente do chat de diagnóstico Applin,
 * com avatar da atendente, menu de ações (•••) e botão de minimizar.
 */
export default function FunnelChatHeader({
  compact = false,
  onOpenMenu,
  onMinimize,
}: FunnelChatHeaderProps) {
  return (
    <header className="flex min-h-[66px] shrink-0 items-center justify-between bg-gradient-to-r from-[#071A2F] via-[#0D2B4E] to-[#1A2456] px-3 text-white">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menu da conversa"
        className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white"
      >
        <MoreHorizontal className="h-6 w-6" aria-hidden="true" />
      </button>

      <div className="flex items-center gap-2.5 px-1">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/assistente-applin.webp"
          alt=""
          aria-hidden="true"
          className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-emerald-400/60"
        />
        <div className="flex flex-col items-start text-left">
          <span className="font-sans text-[15px] font-extrabold tracking-tight text-white">
            Applin · Raio-X de Currículo
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-300">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
            <span>Diagnóstico ATS · Pagamento único R$ 9,90 no Pix</span>
          </span>
        </div>
      </div>

      {compact && onMinimize ? (
        <button
          type="button"
          onClick={onMinimize}
          aria-label="Minimizar janela de análise"
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl text-white/85 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : (
        <div className="w-11" aria-hidden="true" />
      )}
    </header>
  );
}
