"use client";

import { useState } from "react";
import { MapPin, X, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useCurrentUser } from "@/lib/auth/authStore";
import { BRAZIL_STATES } from "@/lib/geo/brazilStates";

interface RegionalCareerNoticeProps {
  className?: string;
}

export default function RegionalCareerNotice({
  className = "",
}: RegionalCareerNoticeProps) {
  const user = useCurrentUser();
  const [dismissed, setDismissed] = useState(false);

  if (dismissed || !user || !user.state) {
    return null;
  }

  const stateObj = BRAZIL_STATES.find((s) => s.uf === user.state);
  const stateLabel = stateObj ? `${stateObj.name} (${stateObj.uf})` : user.state;
  const locationText = user.city ? `${user.city} - ${user.state}` : stateLabel;

  return (
    <aside
      aria-label="Recomendações regionais para sua carreira"
      className={`relative rounded-2xl border border-emerald-200/90 dark:border-emerald-800/60 bg-gradient-to-r from-emerald-50/70 via-white to-emerald-50/40 dark:from-emerald-950/30 dark:via-zinc-900 dark:to-emerald-950/20 p-4 sm:p-5 shadow-xs transition-all ${className}`}
    >
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dispensar aviso regional"
        className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="flex items-start gap-3.5 pr-8">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300">
          <MapPin className="h-5 w-5" aria-hidden="true" />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center rounded-md bg-emerald-100 dark:bg-emerald-950 px-2 py-0.5 text-xs font-bold text-emerald-800 dark:text-emerald-300">
              Guia Regional • {locationText}
            </span>
          </div>

          <p className="text-xs sm:text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
            Pisos salariais e convenções coletivas (CCT/MTE) variam conforme a região.
            Ao navegar pelo Applin, destacamos referências válidas para o mercado de trabalho em{" "}
            <strong className="text-zinc-900 dark:text-zinc-100">{stateLabel}</strong>.
          </p>

          <div className="pt-1">
            <Link
              href="/#feed-artigos"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300 hover:text-emerald-900 dark:hover:text-emerald-200 underline underline-offset-4 cursor-pointer"
            >
              <span>Explorar guias e análises salariais</span>
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}
