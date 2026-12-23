"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { FileSearch } from "lucide-react";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";
import { resolveFloatingCallout } from "./funnelChatCopy";

// Carregado sob demanda somente quando o leitor abre o drawer (zero impacto em Core Web Vitals)
const FunnelChat = dynamic(() => import("./FunnelChat"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full flex-col items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-[#071A2F] p-6 text-sm font-bold text-white shadow-2xl">
      <FileSearch className="h-6 w-6 animate-pulse text-emerald-300" aria-hidden="true" />
      <span>Abrindo Raio-X ATS...</span>
    </div>
  ),
});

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

  // Trava rolagem do artigo por trás quando o chat ocupa 100% da tela no smartphone
  useEffect(() => {
    if (!active || !open || typeof window === "undefined") return;
    if (window.innerWidth >= 640) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [active, open]);

  if (!active) return null;
  if (
    pathname?.startsWith("/analise") ||
    pathname?.startsWith("/servicos/analisar-curriculo")
  ) {
    return null;
  }

  const hideCalloutOnTools = Boolean(pathname?.startsWith("/ferramentas"));
  const calloutText = resolveFloatingCallout(pathname);

  return (
    <div
      className={
        open
          ? "fixed inset-0 z-50 h-[100dvh] w-screen sm:inset-auto sm:right-6 sm:h-[84dvh] sm:max-h-[660px] sm:w-[420px] sm:overflow-hidden sm:rounded-3xl sm:shadow-2xl sm:ring-1 sm:ring-slate-900/15"
          : "fixed right-4 z-50 sm:right-6"
      }
      style={
        open
          ? {
              bottom:
                "calc(24px + env(safe-area-inset-bottom) + var(--podcast-player-offset, 0px))",
            }
          : {
              bottom:
                "calc(16px + env(safe-area-inset-bottom) + var(--podcast-player-offset, 0px))",
            }
      }
    >
      {open ? (
        <FunnelChat compact onMinimize={() => setOpen(false)} />
      ) : (
        <div className="flex items-center justify-end gap-3">
          {!calloutDismissed && !hideCalloutOnTools && (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="group max-w-[260px] cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-3 text-left shadow-xl shadow-slate-900/10 transition hover:-translate-y-0.5 hover:border-emerald-400"
              >
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" aria-hidden="true" />
                  Assistente Applin · Raio-X (R$ 9,90)
                </span>
                <span className="mt-1 block font-sans text-[14px] font-extrabold leading-snug text-[#0A2540] group-hover:text-emerald-900">
                  {calloutText}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCalloutDismissed(true)}
                aria-label="Fechar balão de convite"
                className="absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-slate-200 bg-white text-xs font-bold text-slate-500 shadow hover:bg-slate-100 hover:text-[#0A2540]"
              >
                ×
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir assistente de Raio-X de currículo Applin"
            className="relative flex h-14 w-14 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#071A2F] shadow-xl shadow-slate-900/25 ring-4 ring-white transition hover:scale-105 sm:h-16 sm:w-16"
          >
            <span className="h-full w-full overflow-hidden rounded-full">
              <img
                src="/images/assistente-applin.webp"
                alt="Atendente Applin"
                className="h-full w-full object-cover"
              />
            </span>
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5"
            >
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75 motion-reduce:animate-none" />
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500" />
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
