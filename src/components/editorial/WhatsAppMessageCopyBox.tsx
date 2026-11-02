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
      className={`my-8 rounded-2xl border-2 border-emerald-700/30 bg-emerald-50/40 p-5 sm:p-7 dark:border-emerald-500/30 dark:bg-emerald-950/20 shadow-xs ${className}`}
    >
      <div className="flex items-start gap-3 sm:gap-4">
        <div
          className="mt-1 flex h-10 w-10 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-700 text-white shadow-xs dark:bg-emerald-600"
          aria-hidden="true"
        >
          <MessageSquare className="h-5 w-5 sm:h-6 sm:w-6" />
        </div>
        <div className="min-w-0 flex-1">
          {roleContext && (
            <span className="inline-block text-xs sm:text-sm font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
              {roleContext}
            </span>
          )}
          <h3 className="mt-0.5 text-xl sm:text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
            {title}
          </h3>
          {instructions && (
            <p className="mt-1 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
              {instructions}
            </p>
          )}
        </div>
      </div>

      {/* Caixa de visualização da mensagem com tipografia confortável (>= 18px) e alto contraste (AAA) */}
      <div className="mt-5 rounded-xl border border-zinc-300 bg-white p-4 sm:p-5 dark:border-zinc-700 dark:bg-zinc-900 shadow-inner">
        <div className="font-sans text-lg sm:text-xl leading-relaxed text-zinc-900 dark:text-zinc-100 whitespace-pre-wrap break-words select-all">
          {messageText}
        </div>
      </div>

      {/* Botão ergonômico acessível (alvo de toque generoso >= 48px) */}
      <div className="mt-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <button
          type="button"
          onClick={handleCopy}
          className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-6 py-3.5 text-base sm:text-lg font-semibold transition-all duration-200 cursor-pointer shadow-sm focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-600 focus-visible:ring-offset-2 ${
            copied
              ? "bg-emerald-700 text-white hover:bg-emerald-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
              : "bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          }`}
          aria-label={copied ? "Mensagem copiada para o celular" : "Copiar Mensagem para WhatsApp"}
        >
          {copied ? (
            <>
              <Check className="h-5 w-5 text-emerald-200 dark:text-emerald-100" aria-hidden="true" />
              <span>Mensagem Copiada!</span>
            </>
          ) : (
            <>
              <Copy className="h-5 w-5" aria-hidden="true" />
              <span>Copiar Mensagem Pronta</span>
            </>
          )}
        </button>

        {/* Anúncio acessível para leitores de tela com aria-live */}
        <div
          role="status"
          aria-live="polite"
          className="text-sm sm:text-base font-medium text-emerald-800 dark:text-emerald-300 min-h-[24px] flex items-center"
        >
          {copied && <span>Mensagem copiada para o seu celular! Abra seu WhatsApp e cole.</span>}
        </div>
      </div>
    </section>
  );
}
