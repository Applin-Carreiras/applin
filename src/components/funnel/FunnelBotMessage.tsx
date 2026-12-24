"use client";

import type { ReactNode } from "react";

export interface FunnelBotMessageProps {
  children: ReactNode;
  variant?: "default" | "success" | "warning" | "info";
  showAvatar?: boolean;
  className?: string;
}

const VARIANT_CLASSES: Record<
  NonNullable<FunnelBotMessageProps["variant"]>,
  string
> = {
  default:
    "bg-white text-[#0A2540] shadow-[0_1px_3px_rgba(15,23,42,0.06)]",
  success:
    "bg-emerald-50/90 text-emerald-950 shadow-[0_1px_3px_rgba(16,185,129,0.10)]",
  warning:
    "bg-amber-50 text-amber-950 shadow-[0_1px_3px_rgba(245,158,11,0.14)]",
  info: "bg-cyan-50/90 text-slate-800 shadow-[0_1px_3px_rgba(6,182,212,0.10)]",
};

/**
 * Bolha de mensagem do bot acompanhada pelo ícone da atendente à esquerda,
 * seguindo o padrão minimalista de chats modernos (RD Station / Typebot).
 */
export default function FunnelBotMessage({
  children,
  variant = "default",
  showAvatar = true,
  className = "",
}: FunnelBotMessageProps) {
  return (
    <div className="flex items-start gap-2.5">
      {showAvatar ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src="/images/assistente-applin.webp"
          alt=""
          aria-hidden="true"
          className="mt-0.5 h-7 w-7 shrink-0 rounded-full object-cover shadow-xs"
        />
      ) : (
        <span className="w-7 shrink-0" aria-hidden="true" />
      )}
      <div
        className={`max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 text-[14px] leading-relaxed ${VARIANT_CLASSES[variant]} ${className}`.trim()}
      >
        {children}
      </div>
    </div>
  );
}
