"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

export interface FloatingActionProps {
  /** Mode preserved for backward compatibility; always behaves as 'top' scroll. */
  mode?: "top" | "whatsapp";
  /** Resolvido no Server Component para evitar hydration mismatch de env vars. */
  funnelEnabled?: boolean;
}

export default function FloatingAction({
  mode: _mode,
  funnelEnabled,
}: FloatingActionProps = {}) {
  const pathname = usePathname();
  const [visible, setVisible] = useState(false);
  const isLauncherHiddenOnRoute =
    Boolean(pathname?.startsWith("/blog")) ||
    Boolean(pathname?.startsWith("/noticias")) ||
    Boolean(pathname?.startsWith("/analise")) ||
    Boolean(pathname?.startsWith("/servicos/analisar-curriculo"));
  const funnelActive = (funnelEnabled ?? isFunnelEnabled()) && !isLauncherHiddenOnRoute;

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Voltar ao topo"
      className={`fixed right-5 z-40 inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-[#0C2340] shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C2340] focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${
        funnelActive ? "bottom-[92px] sm:right-7" : "bottom-4 right-4"
      }`}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  );
}
