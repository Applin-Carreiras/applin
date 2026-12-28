"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { FileSearch } from "lucide-react";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";
import { getFloatingCalloutPool, resolveFloatingCallout } from "./funnelChatCopy";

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
  const [calloutIndex, setCalloutIndex] = useState<number>(0);

  const active = funnelEnabled ?? isFunnelEnabled();

  useEffect(() => {
    const pool = getFloatingCalloutPool(pathname);
    const nextIndex = Math.floor(Math.random() * pool.length);
    const id = window.setTimeout(() => {
      setCalloutIndex(nextIndex);
    }, 0);
    return () => window.clearTimeout(id);
  }, [pathname]);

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
    pathname?.startsWith("/servicos/analisar-curriculo") ||
    pathname?.startsWith("/blog") ||
    pathname?.startsWith("/noticias")
  ) {
    return null;
  }

  const hideCalloutOnTools = Boolean(pathname?.startsWith("/ferramentas"));
  const calloutPool = getFloatingCalloutPool(pathname);
  const calloutText =
    calloutPool[calloutIndex % calloutPool.length] ??
    resolveFloatingCallout(pathname);

  return (
    <div
      className={
        open
          ? "fixed inset-0 z-50 h-[100dvh] w-screen sm:inset-auto sm:right-6 sm:h-[min(587px,calc(100dvh-24px))] sm:w-[440px] sm:overflow-hidden sm:rounded-xl sm:shadow-2xl sm:ring-1 sm:ring-slate-900/15"
          : "fixed right-6 z-50"
      }
      style={
        open
          ? {
              bottom:
                "calc(24px + env(safe-area-inset-bottom) + var(--podcast-player-offset, 0px))",
            }
          : {
              bottom:
                "calc(24px + env(safe-area-inset-bottom) + var(--podcast-player-offset, 0px))",
            }
      }
    >
      {open ? (
        <FunnelChat compact onMinimize={() => setOpen(false)} />
      ) : (
        <div className="flex items-center justify-end gap-2">
          {!calloutDismissed && !hideCalloutOnTools && (
            <div className="group/callout relative hidden sm:block">
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="max-w-[296px] cursor-pointer rounded-2xl rounded-br-none bg-[#F1F3F5] px-6 py-4 text-left shadow-[0_4px_12px_rgba(0,0,0,0.18)] transition hover:-translate-y-0.5 hover:bg-[#E9ECEF]"
              >
                <span className="block font-sans text-[15.5px] font-medium leading-snug text-slate-800">
                  {calloutText}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCalloutDismissed(true)}
                aria-label="Fechar balão de convite"
                className="absolute -right-1.5 -top-1.5 flex h-5 w-5 cursor-pointer items-center justify-center rounded-full bg-white/95 text-[11px] font-semibold text-slate-400 opacity-0 shadow-sm ring-1 ring-slate-200/80 transition group-hover/callout:opacity-100 focus:opacity-100 hover:bg-slate-100 hover:text-slate-700"
              >
                ×
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label="Abrir assistente de Raio-X de currículo Applin"
            className="group relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center rounded-full shadow-[0_4px_8px_rgba(0,0,0,0.25)] transition hover:scale-105 sm:h-20 sm:w-20 sm:shadow-none"
          >
            <span
              aria-hidden="true"
              className="animate-applin-bot-ring absolute -inset-1.5 rounded-full bg-gradient-to-tr from-[#0D2B4E] via-emerald-400 to-cyan-400 opacity-85 sm:-inset-2"
            />
            <span className="animate-applin-bot-breathe relative z-10 h-full w-full overflow-hidden rounded-full bg-white ring-2 ring-white">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/assistente-applin.webp"
                alt="Atendente Applin"
                className="h-full w-full object-cover"
              />
            </span>
            <span
              aria-hidden="true"
              className="absolute bottom-0 right-0 z-20 flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-500"
            />
          </button>
        </div>
      )}
    </div>
  );
}
