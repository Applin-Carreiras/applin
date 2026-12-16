"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { FileText } from "lucide-react";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

// Carregado sob demanda somente quando o leitor abre o drawer (zero impacto em Core Web Vitals)
const FunnelChat = dynamic(() => import("./FunnelChat"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center rounded-2xl border border-slate-300 bg-white p-6 text-sm font-semibold text-[#0A2540] shadow-2xl">
      Carregando assistente Applin...
    </div>
  ),
});

/**
 * Widget conversacional flutuante estilo RD Station ([Funil 18]).
 * - Controlado por feature flag (`NEXT_PUBLIC_FUNNEL_ENABLED`).
 * - Oculto automaticamente na página `/analise` (onde o chat já roda em tela cheia).
 * - Respeita safe-area e não colide com o botão "Voltar ao topo" nem com o player de podcast.
 */
export interface FunnelFloatingWidgetProps {
  /** Resolvido no Server Component para evitar hydration mismatch de env vars. */
  funnelEnabled?: boolean;
}

export default function FunnelFloatingWidget({
  funnelEnabled,
}: FunnelFloatingWidgetProps = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [calloutDismissed, setCalloutDismissed] = useState(false);

  const active = funnelEnabled ?? isFunnelEnabled();
  if (!active) return null;
  if (pathname?.startsWith("/analise")) return null;

  return (
    <div
      className="fixed right-4 z-50 sm:right-6"
      style={{
        bottom:
          "calc(16px + env(safe-area-inset-bottom) + var(--podcast-player-offset, 0px))",
      }}
    >
      {open ? (
        <div className="h-[84dvh] max-h-[650px] w-[calc(100vw-32px)] max-w-[420px] overflow-hidden rounded-2xl shadow-2xl">
          <FunnelChat compact onMinimize={() => setOpen(false)} />
        </div>
      ) : (
        <div className="flex items-center justify-end gap-3">
          {!calloutDismissed && (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="max-w-[236px] cursor-pointer rounded-2xl border border-slate-300 bg-white px-4 py-3 text-left text-[15px] font-bold leading-snug text-[#0A2540] shadow-xl transition hover:bg-slate-50"
              >
                Analise seu currículo grátis em 1 min
              </button>
              <button
                type="button"
                onClick={() => setCalloutDismissed(true)}
                aria-label="Fechar balão de convite"
                className="absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-300 bg-white text-xs font-bold text-slate-600 shadow hover:bg-slate-100"
              >
                ×
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir assistente de análise gratuita de currículo"
            className="relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0A2540] text-white shadow-xl ring-4 ring-white transition hover:scale-105 hover:bg-[#13385E] sm:h-16 sm:w-16"
          >
            <FileText className="h-7 w-7" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#BA2221]"
            />
          </button>
        </div>
      )}
    </div>
  );
}
