"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import { Check, Share2, Bookmark, BookmarkCheck } from "lucide-react";
import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS } from "@/lib/seo/blog";
import { useIsArticleSaved, toggleSaveArticleSlug } from "@/lib/editorial/savedArticles";
import { useCurrentUser } from "@/lib/auth/authStore";
import { showApplinToast } from "@/lib/ui/toast";

const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

// Ícone Oficial do Facebook (Vetor com 'f' clássico)
function FacebookIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
    </svg>
  );
}

// Ícone Oficial do WhatsApp (Vetor com balão de conversa e auscultador telefônico)
function WhatsAppIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.746.953 3.71 1.456 5.711 1.457h.005c6.554 0 11.89-5.335 11.893-11.893a11.82 11.82 0 00-3.488-8.416" />
    </svg>
  );
}

interface BlogShareBarProps {
  title: string;
  locale: BlogLocale;
  postSlug?: string;
  compact?: boolean;
  className?: string;
}

export default function BlogShareBar({
  title,
  locale,
  postSlug,
  compact = false,
  className = "",
}: BlogShareBarProps) {
  const [copied, setCopied] = useState(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const currentUser = useCurrentUser();
  const isSaved = useIsArticleSaved(postSlug ?? "");
  const labels = BLOG_LOCALE_HUB_LABELS[locale];

  const handleToggleSave = useCallback(() => {
    if (!postSlug) return;

    // Bloqueio de login para salvar: leitor deslogado abre modal de cadastro/login
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    const nextSaved = toggleSaveArticleSlug(postSlug);
    if (nextSaved) {
      showApplinToast("✓ Guia salvo nos seus favoritos!");
    } else {
      showApplinToast("Guia removido dos salvos.", "info");
    }
  }, [postSlug, currentUser]);

  const handleShareFacebook = () => {
    const url = encodeURIComponent(window.location.href);
    window.open(
      `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleShareWhatsApp = () => {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(`${labels.shareText}: ${title}`);
    window.open(
      `https://api.whatsapp.com/send?text=${text}%20${url}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyToClipboard = async () => {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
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
      // Falha silenciosa
    }
  };

  const handleShareGeneral = async () => {
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title,
          text: `${labels.shareText}: ${title}`,
          url: window.location.href,
        });
        return;
      } catch (err: unknown) {
        if (err instanceof Error && err.name === "AbortError") {
          return;
        }
      }
    }

    await copyToClipboard();
  };

  return (
    <div
      role="group"
      aria-label="Opções de compartilhamento do artigo"
      className={`w-full ${className}`}
    >
      <div
        className={`grid gap-2 sm:gap-3 ${
          postSlug
            ? compact
              ? "grid-cols-4 sm:grid-cols-[repeat(3,minmax(48px,1fr))_auto]"
              : "grid-cols-4"
            : "grid-cols-3"
        }`}
      >
        {/* Botão Facebook */}
        <button
          type="button"
          onClick={handleShareFacebook}
          className={`inline-flex ${compact ? "h-9 min-h-[36px] rounded-lg px-2.5" : "min-h-[48px] sm:min-h-[50px] rounded-xl sm:rounded-2xl px-2"} w-full items-center justify-center border border-[#E2E8F0] dark:border-zinc-800 bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-zinc-900/80 dark:hover:bg-zinc-800 text-blue-600 dark:text-blue-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 cursor-pointer active:scale-[0.99]`}
          aria-label="Compartilhar no Facebook"
          title="Compartilhar no Facebook"
        >
          <FacebookIcon className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-[#1877F2]`} />
        </button>

        {/* Botão WhatsApp */}
        <button
          type="button"
          onClick={handleShareWhatsApp}
          className={`inline-flex ${compact ? "h-9 min-h-[36px] rounded-lg px-2.5" : "min-h-[48px] sm:min-h-[50px] rounded-xl sm:rounded-2xl px-2"} w-full items-center justify-center border border-[#E2E8F0] dark:border-zinc-800 bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-zinc-900/80 dark:hover:bg-zinc-800 text-emerald-600 dark:text-emerald-400 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 cursor-pointer active:scale-[0.99]`}
          aria-label="Compartilhar no WhatsApp"
          title="Compartilhar no WhatsApp"
        >
          <WhatsAppIcon className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-[#25D366]`} />
        </button>

        {/* Botão Geral / Mais Opções — Aciona Web Share nativa ou copia link */}
        <button
          type="button"
          onClick={handleShareGeneral}
          className={`inline-flex ${compact ? "h-9 min-h-[36px] rounded-lg px-2.5 sm:px-3" : "min-h-[48px] sm:min-h-[50px] rounded-xl sm:rounded-2xl px-2 sm:px-3"} w-full items-center justify-center gap-1.5 whitespace-nowrap border transition-colors focus:outline-none focus-visible:ring-2 cursor-pointer active:scale-[0.99] ${
            copied
              ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 focus-visible:ring-emerald-600"
              : "border-[#E2E8F0] dark:border-zinc-800 bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-zinc-900/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
          }`}
          aria-label={copied ? labels.copied : "Mais opções de compartilhamento"}
          title={copied ? labels.copied : "Compartilhar link"}
        >
          {copied ? (
            <>
              <Check className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-emerald-700 dark:text-emerald-400`} />
              <span className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 hidden sm:inline">
                {labels.copied}
              </span>
            </>
          ) : (
            <Share2 className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-zinc-700 dark:text-zinc-200`} strokeWidth={2.2} />
          )}
        </button>

        {/* Botão Salvar Guia — Integrado na mesma grade em 4 colunas simétricas (mobile & desktop) */}
        {postSlug && (
          <button
            type="button"
            onClick={handleToggleSave}
            aria-pressed={isSaved}
            aria-label={
              isSaved
                ? `Remover guia "${title}" dos seus artigos salvos`
                : `Salvar guia "${title}" para consultar depois`
            }
            title={
              !currentUser
                ? "Conecte sua conta para salvar este guia"
                : isSaved
                ? "Guia salvo nos favoritos"
                : "Salvar guia para ler depois"
            }
            className={`inline-flex ${compact ? "h-9 min-h-[36px] rounded-lg px-2.5 sm:px-3.5" : "min-h-[48px] sm:min-h-[50px] rounded-xl sm:rounded-2xl px-2.5 sm:px-3.5"} w-full items-center justify-center gap-1.5 whitespace-nowrap border transition-colors focus:outline-none focus-visible:ring-2 cursor-pointer active:scale-[0.99] ${
              isSaved
                ? "border-emerald-300 dark:border-emerald-800 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 focus-visible:ring-emerald-600"
                : "border-[#E2E8F0] dark:border-zinc-800 bg-[#FFFFFF] hover:bg-[#F8FAFC] dark:bg-zinc-900/80 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-200 focus-visible:ring-zinc-900 dark:focus-visible:ring-zinc-100"
            }`}
          >
            {isSaved ? (
              <>
                <BookmarkCheck className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-emerald-700 dark:text-emerald-400`} />
                <span className="text-xs sm:text-sm font-bold text-emerald-800 dark:text-emerald-300 hidden sm:inline">
                  Salvo
                </span>
              </>
            ) : (
              <>
                <Bookmark className={`${compact ? "h-4 w-4" : "h-5 w-5 sm:h-6 sm:w-6"} text-zinc-700 dark:text-zinc-200`} strokeWidth={2.2} />
                <span className="text-xs sm:text-sm font-semibold text-zinc-700 dark:text-zinc-200 hidden sm:inline">
                  Salvar
                </span>
              </>
            )}
          </button>
        )}
      </div>

      {/* Anúncio acessível para leitores de tela em caso de cópia */}
      <div aria-live="polite" className="sr-only">
        {copied ? labels.copied : ""}
      </div>

      {/* Modal de Autenticação / Cadastro para Salvar */}
      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          title="Crie sua conta para salvar guias"
          description="Cadastre-se gratuitamente para salvar tutoriais de currículo, modelos para sistemas ATS e tabelas salariais em qualquer aparelho."
        />
      )}
    </div>
  );
}
