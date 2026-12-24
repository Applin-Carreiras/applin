"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import type { SourcePageType } from "@/lib/funnel/leadService";

export interface NewsletterModalProps {
  open: boolean;
  onClose: () => void;
  sourcePageType?: SourcePageType;
  sourceSlug?: string;
}

export default function NewsletterModal({
  open,
  onClose,
  sourcePageType = "resource_modal",
  sourceSlug,
}: NewsletterModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus({ preventScroll: true });

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-80 flex items-center justify-center bg-black/65 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Receber novidades do Applin por e-mail"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-2 shadow-2xl dark:bg-zinc-950"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar janela de inscrição por e-mail"
          className="absolute right-3 top-3 z-10 flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-xs transition-colors hover:bg-slate-100 hover:text-slate-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <LeadCaptureCard
          variant="quick_alert"
          mode="updates"
          layout="compact"
          sourcePageType={sourcePageType}
          sourceSlug={sourceSlug}
          className="!my-0"
        />
      </div>
    </div>
  );
}
