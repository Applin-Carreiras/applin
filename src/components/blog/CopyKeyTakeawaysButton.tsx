"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { showApplinToast } from "@/lib/ui/toast";

interface CopyKeyTakeawaysButtonProps {
  title: string;
  takeaways: readonly string[];
  slug?: string;
}

export default function CopyKeyTakeawaysButton({
  title,
  takeaways,
  slug,
}: CopyKeyTakeawaysButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!takeaways || takeaways.length === 0) return;

    const bullets = takeaways.map((t) => `• ${t}`).join("\n");
    const sourceUrl = slug ? `\n\nGuia completo no Applin: https://applin.com.br/blog/${slug}` : "";
    const textToCopy = `📋 Resumo Rápido — ${title}\n\n${bullets}${sourceUrl}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      showApplinToast("✓ Resumo copiado para o WhatsApp e Bloco de Notas!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback para navegadores sem permissão de clipboard
    }
  }, [title, takeaways, slug]);

  return (
    <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copiar os pontos principais deste resumo"
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
          copied
            ? "bg-emerald-700 text-white dark:bg-emerald-600 focus-visible:outline-emerald-700"
            : "bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-750 focus-visible:outline-zinc-900"
        }`}
      >
        {copied ? (
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-400" aria-hidden="true" />
        )}
        <span>{copied ? "Copiado para o seu celular!" : "Copiar resumo para o WhatsApp"}</span>
      </button>

      {copied && (
        <span
          role="status"
          className="text-xs font-medium text-emerald-800 dark:text-emerald-300"
        >
          ✓ Pronto para colar no WhatsApp ou Bloco de Notas
        </span>
      )}
    </div>
  );
}
