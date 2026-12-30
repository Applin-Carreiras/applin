"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { MessageSquare, Copy, Check, ArrowUpRight } from "lucide-react";

const WHATSAPP_TEMPLATE = `Olá, [Nome do Recrutador ou Empresa]!

Me chamo [Seu Nome] e me candidatei à vaga de [Nome do Cargo]. Tenho experiência na área, residência próxima e disponibilidade de início imediato.

Enviei meu currículo em PDF pelo canal oficial da vaga e fico à disposição para esclarecer qualquer dúvida ou agendar uma conversa.

Obrigado pela oportunidade!`;

interface WhatsAppQuickCopyProps {
  className?: string;
}

export default function WhatsAppQuickCopy({ className = "" }: WhatsAppQuickCopyProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(WHATSAPP_TEMPLATE);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
        return;
      }
    } catch {
      // Fallback
    }

    try {
      const textArea = document.createElement("textarea");
      textArea.value = WHATSAPP_TEMPLATE;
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
      // Silencioso
    }
  }, []);

  return (
    <section
      id="mensagens-prontas-whatsapp"
      aria-label="Modelo de mensagem para WhatsApp"
      className={`my-10 sm:my-14 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-xs dark:border-zinc-800 dark:bg-zinc-900 ${className}`}
    >
      {/* Cabeçalho Limpo */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-zinc-100 dark:border-zinc-800">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-heading text-lg sm:text-xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Mensagem Pronta para WhatsApp
            </h2>
            <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400">
              Copie, substitua seus dados e envie logo após submeter o currículo.
            </p>
          </div>
        </div>

        <Link
          href="/blog/como-enviar-curriculo-pelo-whatsapp"
          className="inline-flex items-center gap-1 text-xs sm:text-sm font-bold text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 self-start sm:self-center transition-colors"
        >
          <span>Ler guia completo de WhatsApp</span>
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      {/* Caixa de Texto Simples e Direta */}
      <div className="mt-5 rounded-xl border border-zinc-200/80 bg-zinc-50 p-4 sm:p-5 dark:border-zinc-800 dark:bg-zinc-950">
        <div className="font-sans text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-wrap select-all font-normal">
          {WHATSAPP_TEMPLATE}
        </div>
      </div>

      {/* Ação discreta de cópia com 1 Clique */}
      <div className="mt-4 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copiar mensagem para o WhatsApp"
          className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-lg border px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors active:scale-[0.98] ${
            copied
              ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-zinc-200 bg-white/80 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-800"
          }`}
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

        <span className="text-xs text-zinc-500 dark:text-zinc-400 hidden sm:inline">
          Toque para copiar e cole no app do seu celular
        </span>
      </div>
    </section>
  );
}
