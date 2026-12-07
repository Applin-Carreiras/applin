"use client";

import { useState, useCallback } from "react";
import { Copy, Check } from "lucide-react";
import { showApplinToast } from "@/lib/ui/toast";

interface CopyKeyTakeawaysButtonProps {
  title: string;
  takeaways: readonly string[];
  articleUrl: string;
}

function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}

export default function CopyKeyTakeawaysButton({
  title,
  takeaways,
  articleUrl,
}: CopyKeyTakeawaysButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!takeaways || takeaways.length === 0) return;

    const bullets = takeaways.map((t) => `• ${stripInlineMarkdown(t)}`).join("\n");
    const sourceUrl = `\n\nLeia no Applin Carreiras: ${articleUrl}`;
    const textToCopy = `📋 Resumo Rápido — ${title}\n\n${bullets}${sourceUrl}`;

    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      showApplinToast("✓ Resumo copiado para o WhatsApp e Bloco de Notas!");
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Fallback para navegadores sem permissão de clipboard
    }
  }, [title, takeaways, articleUrl]);

  return (
    <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-3">
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copiar os pontos principais deste resumo"
        className={`inline-flex min-h-[36px] items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
          copied
            ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300 focus-visible:outline-emerald-700"
            : "border-zinc-200 dark:border-zinc-700/80 bg-white/80 dark:bg-zinc-900/60 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:border-zinc-300 focus-visible:outline-zinc-900"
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
