"use client";

import { useState, useCallback } from "react";
import { MessageSquare, Copy, Check } from "lucide-react";

export interface WhatsAppMessageCopyBoxProps {
  title?: string;
  roleContext?: string;
  messageText: string;
  instructions?: string;
  className?: string;
}

export default function WhatsAppMessageCopyBox({
  title = "Mensagem Pronta para Enviar no WhatsApp",
  roleContext = "Modelo para Contratante ou Recrutador",
  messageText,
  instructions = "Toque no botão abaixo para copiar a mensagem pronta. Depois, abra o WhatsApp e cole na conversa com o recrutador.",
  className = "",
}: WhatsAppMessageCopyBoxProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(messageText);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
        return;
      }
    } catch {
      // Fallback para ambientes sem Clipboard API
    }

    try {
      const textArea = document.createElement("textarea");
      textArea.value = messageText;
      textArea.setAttribute("readonly", "");
      textArea.style.position = "absolute";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.select();
      if (typeof document.execCommand === "function") {
        document.execCommand("copy");
      }
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      // Falha silenciosa
    }
  }, [messageText]);

  return (
    <section
      aria-label={title}
      className={`my-6 rounded-r-xl border-l-4 border-[#0A2540] dark:border-blue-400 bg-zinc-50/90 dark:bg-zinc-900/50 p-5 sm:p-6 shadow-xs ${className}`}
    >
      <div className="flex items-start gap-3">
        <div
          className="mt-0.5 flex h-8 w-8 sm:h-9 sm:w-9 shrink-0 items-center justify-center rounded-lg bg-[#0A2540] text-white shadow-xs dark:bg-zinc-800 dark:text-zinc-100"
          aria-hidden="true"
        >
          <MessageSquare className="h-4 w-4 sm:h-4.5 sm:w-4.5" />
        </div>
        <div className="min-w-0 flex-1">
          {roleContext && (
            <span className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
              {roleContext}
            </span>
          )}
          <h3 className="text-base sm:text-lg font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
            {title}
          </h3>
          {instructions && (
            <p className="mt-1 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              {instructions}
            </p>
          )}
        </div>
      </div>

      {/* Caixa de visualização da mensagem com tipografia confortável e alto contraste (AAA) */}
      <div className="mt-4 rounded-lg border border-zinc-200 bg-white p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-900/90 shadow-2xs">
        <div className="font-sans text-base sm:text-lg leading-relaxed text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap break-words select-all">
          {messageText}
        </div>
      </div>

      {/* Botão discreto de cópia com 1 toque */}
      <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] dark:focus-visible:ring-zinc-400 focus-visible:ring-offset-2 ${
            copied
              ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-zinc-200 bg-white/80 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
          aria-label={copied ? "Mensagem copiada para o celular" : "Copiar Mensagem para WhatsApp"}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Mensagem Copiada!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Copiar Mensagem Pronta</span>
            </>
          )}
        </button>

        {/* Anúncio acessível para leitores de tela com aria-live */}
        <div
          role="status"
          aria-live="polite"
          className="text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300 min-h-[20px] flex items-center"
        >
          {copied && <span>Mensagem copiada para o seu celular! Abra seu WhatsApp e cole.</span>}
        </div>
      </div>
    </section>
  );
}
