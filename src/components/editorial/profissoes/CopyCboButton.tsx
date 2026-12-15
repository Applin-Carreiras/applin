"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCboButtonProps {
  cboFormatado: string;
  variant?: "light" | "dark";
}

export default function CopyCboButton({ cboFormatado, variant = "light" }: CopyCboButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cboFormatado);
    } catch {
      // Fallback silencioso em ambientes sem Clipboard API
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const idleClasses =
    variant === "dark"
      ? "bg-white/10 text-white border-white/25 hover:bg-white hover:text-[#0A2540]"
      : "bg-[#F8FAFC] text-[#0A2540] border-slate-300 hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540]";

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copiar código CBO ${cboFormatado}`}
      className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl font-mono text-sm sm:text-base font-bold border transition-colors cursor-pointer ${
        copied ? "bg-emerald-700 text-white border-emerald-700" : idleClasses
      }`}
    >
      <span>CBO {cboFormatado}</span>
      {copied ? (
        <>
          <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span className="font-sans text-xs font-semibold">Copiado!</span>
        </>
      ) : (
        <Copy className="w-4 h-4 shrink-0 opacity-85" aria-hidden="true" />
      )}
    </button>
  );
}
