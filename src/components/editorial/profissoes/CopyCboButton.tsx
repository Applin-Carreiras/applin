"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

interface CopyCboButtonProps {
  cboFormatado: string;
}

export default function CopyCboButton({ cboFormatado }: CopyCboButtonProps) {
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

  return (
    <button
      type="button"
      onClick={() => void handleCopy()}
      aria-label={`Copiar código CBO ${cboFormatado}`}
      className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-xl font-mono text-sm sm:text-base font-bold border transition-colors cursor-pointer ${
        copied
          ? "bg-emerald-600 text-white border-emerald-500"
          : "bg-white/10 text-white border-white/25 hover:bg-white hover:text-[#0A2540]"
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
