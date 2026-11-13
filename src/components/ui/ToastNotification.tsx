"use client";

import { useEffect } from "react";
import { CheckCircle2, Info, X } from "lucide-react";
import { useApplinToast, clearApplinToast } from "@/lib/ui/toast";

export default function ToastNotification() {
  const toast = useApplinToast();

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => {
      clearApplinToast();
    }, 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 -translate-x-1/2 z-90 flex max-w-[90vw] sm:max-w-md items-center gap-3 rounded-2xl border border-zinc-700/80 bg-zinc-900/95 px-4 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md animate-fade-in dark:border-zinc-300/80 dark:bg-zinc-100 dark:text-zinc-900"
    >
      {toast.type === "success" ? (
        <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400 dark:text-emerald-600" aria-hidden="true" />
      ) : (
        <Info className="h-5 w-5 shrink-0 text-sky-400 dark:text-sky-600" aria-hidden="true" />
      )}

      <span className="flex-1 leading-snug">{toast.text}</span>

      <button
        type="button"
        onClick={() => clearApplinToast()}
        aria-label="Fechar notificação"
        className="flex h-7 w-7 items-center justify-center rounded-lg text-zinc-400 hover:text-white dark:text-zinc-500 dark:hover:text-zinc-900 transition-colors cursor-pointer"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
