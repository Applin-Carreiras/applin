"use client";

import { useState } from "react";
import { Check, Copy, MessageCircle, Share2 } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";

function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M14 8h3V4h-3c-3.3 0-5 1.9-5 5v3H6v4h3v8h4v-8h3.2l.8-4H13V9c0-.7.3-1 1-1Z" />
    </svg>
  );
}

interface BlogShareBarProps {
  title: string;
  locale: BlogLocale;
  compact?: boolean;
}

export default function BlogShareBar({ title, locale, compact = false }: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  const handleCopyLink = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(window.location.href);
      } else {
        const input = document.createElement("textarea");
        input.value = window.location.href;
        input.setAttribute("readonly", "");
        input.style.position = "fixed";
        input.style.opacity = "0";
        document.body.appendChild(input);
        input.select();
        document.execCommand("copy");
        input.remove();
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleShareFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}`, "_blank", "noopener,noreferrer");
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${labels.shareText}: ${title}`);
    window.open(`https://api.whatsapp.com/send?text=${text}%20${url}`, "_blank", "noopener,noreferrer");
  };

  return (
    <div className={compact ? "flex items-center" : "border-t border-zinc-200 dark:border-zinc-800 pt-5"} aria-label={labels.share}>
      <div className={compact ? "sr-only" : "flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300"}>
        <Share2 className="h-4 w-4 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        <span>{labels.share}</span>
      </div>

      <div className={compact ? "flex items-center gap-2" : "mt-3 flex flex-wrap items-center gap-2.5"}>
        <button
          type="button"
          onClick={handleCopyLink}
          className={
            compact
              ? `inline-flex min-h-[38px] sm:min-h-[42px] items-center justify-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 shadow-2xs transition hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-950 dark:hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900 cursor-pointer ${
                  copied ? "gap-1.5 px-3 bg-emerald-50 border-emerald-300 text-emerald-800" : "min-w-[38px] sm:min-w-[42px] px-2.5"
                }`
              : "inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 shadow-2xs transition hover:bg-zinc-100 hover:text-zinc-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-zinc-900"
          }
          aria-label={copied ? labels.copied : labels.copyLink}
          title={copied ? labels.copied : labels.copyLink}
        >
          {copied ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
          {compact && copied && <span className="text-xs font-bold text-emerald-800">{labels.copied}</span>}
          {!compact && <span>{copied ? labels.copied : labels.copyLink}</span>}
        </button>

        <button
          type="button"
          onClick={handleShareFacebook}
          className={
            compact
              ? "blog-share-facebook inline-flex min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] items-center justify-center rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/40 text-blue-800 dark:text-blue-300 shadow-2xs transition hover:bg-blue-100 hover:text-blue-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer"
              : "inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-blue-200 dark:border-blue-900/60 bg-blue-50/80 dark:bg-blue-950/40 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-blue-800 dark:text-blue-300 shadow-2xs transition hover:bg-blue-100 hover:text-blue-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          }
          aria-label="Compartilhar no Facebook"
          title="Compartilhar no Facebook"
        >
          <FacebookIcon className="h-4 w-4" />
          {!compact && <span>Facebook</span>}
        </button>

        <button
          type="button"
          onClick={handleShareWhatsApp}
          className={
            compact
              ? "blog-share-whatsapp inline-flex min-h-[38px] min-w-[38px] sm:min-h-[42px] sm:min-w-[42px] items-center justify-center rounded-lg border border-emerald-300 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 shadow-2xs transition hover:bg-emerald-100 hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer"
              : "inline-flex min-h-[38px] items-center gap-2 rounded-lg border border-emerald-300 dark:border-emerald-800/60 bg-emerald-50/80 dark:bg-emerald-950/40 px-3.5 py-1.5 text-xs sm:text-sm font-semibold text-emerald-800 dark:text-emerald-300 shadow-2xs transition hover:bg-emerald-100 hover:text-emerald-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
          }
          aria-label="Compartilhar no WhatsApp"
          title="Compartilhar no WhatsApp"
        >
          <MessageCircle className="h-4 w-4" strokeWidth={2.25} />
          {!compact && <span>WhatsApp</span>}
        </button>
      </div>
    </div>
  );
}
