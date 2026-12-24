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
    <header className="flex min-h-[50px] shrink-0 items-center justify-between bg-[#071A2F] px-3 text-white">
      <button
        type="button"
        onClick={onOpenMenu}
        aria-label="Abrir menu da conversa"
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
      </button>

      <span className="font-sans text-[15px] font-bold tracking-tight text-white">
        Assistente Applin
      </span>

      {compact && onMinimize ? (
        <button
          type="button"
          onClick={onMinimize}
          aria-label="Minimizar janela de análise"
          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-white/80 transition hover:bg-white/10 hover:text-white"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      ) : (
        <div className="w-9" aria-hidden="true" />
      )}
    </header>
  );
}
