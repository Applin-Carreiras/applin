"use client";

import { useEffect, useState } from "react";
import { Check, Copy, HeartHandshake, MessageCircle, Share2, X } from "lucide-react";

interface ToolSharePromptProps {
  toolSlug: string;
  toolName: string;
  visible: boolean;
  headline?: string;
  description?: string;
  shareMessage?: string;
}

const SITE_URL = "https://applin.com.br";

export default function ToolSharePrompt({
  toolSlug,
  toolName,
  visible,
  headline = "Deu certo? Compartilhe com quem também precisa",
  description = "Muita gente ainda paga caro ou perde tempo por não conhecer esta ferramenta gratuita. Mande para um amigo ou grupo.",
  shareMessage,
}: ToolSharePromptProps) {
  const [dismissed, setDismissed] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [canNativeShare, setCanNativeShare] = useState(false);

  const storageKey = `applin_share_dismissed_${toolSlug}`;
  const cleanUrl = `${SITE_URL}/ferramentas/${toolSlug}`;
  const whatsappUrlWithUtm = `${cleanUrl}?utm_source=whatsapp&utm_medium=tool_share&utm_campaign=${encodeURIComponent(toolSlug)}`;
  const finalText =
    shareMessage ||
    `Olha essa ferramenta gratuita do Applin Carreiras (${toolName}) — funciona direto no celular e sem cadastro: ${whatsappUrlWithUtm}`;

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        if (sessionStorage.getItem(storageKey) === "1") {
          setDismissed(true);
        }
      } catch {
        // ignora ambientes sem sessionStorage
      }
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        setCanNativeShare(true);
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [storageKey]);

  if (!visible || dismissed) return null;

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem(storageKey, "1");
    } catch {
      // ignora erro de storage
    }
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(cleanUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2500);
    } catch {
      // fallback silencioso
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === "undefined" || typeof navigator.share !== "function") return;
    try {
      await navigator.share({
        title: toolName,
        text: headline,
        url: cleanUrl,
      });
    } catch {
      // usuário cancelou o share nativo
    }
  };

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(finalText)}`;

  return (
    <aside
      aria-label="Compartilhar ferramenta"
      className="rounded-xl border border-[#0A2540]/15 bg-slate-50/90 p-4 sm:p-5 shadow-2xs transition-all"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="rounded-lg bg-[#0A2540]/10 p-2 text-[#0A2540] shrink-0 mt-0.5">
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="space-y-1">
            <p className="font-heading text-sm sm:text-base font-bold text-slate-900 leading-snug">
              {headline}
            </p>
            <p className="text-xs text-slate-600 leading-relaxed">{description}</p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Agora não, fechar aviso de compartilhamento"
          className="rounded-md p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors shrink-0"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="mt-3.5 flex flex-wrap items-center gap-2">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#25D366] hover:bg-[#1fb858] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors shadow-2xs"
        >
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          Enviar no WhatsApp
        </a>

        {canNativeShare ? (
          <button
            type="button"
            onClick={handleNativeShare}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-800 transition-colors"
          >
            <Share2 className="h-3.5 w-3.5 text-[#0A2540]" aria-hidden="true" />
            Compartilhar
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleCopyLink}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors"
        >
          {copiedLink ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
              Link copiado!
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
              Copiar link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={handleDismiss}
          className="ml-auto text-[11px] font-medium text-slate-500 hover:text-slate-800 px-2 py-1"
        >
          Agora não
        </button>
      </div>
    </aside>
  );
}
