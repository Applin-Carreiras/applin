"use client";

import { useState, useCallback } from "react";
import { Bookmark, BookmarkCheck } from "lucide-react";
import {
  useIsArticleSaved,
  toggleSaveArticleSlug,
} from "@/lib/editorial/savedArticles";
import { useCurrentUser } from "@/lib/auth/authStore";
import AuthModal from "@/components/auth/AuthModal";
import { showApplinToast } from "@/lib/ui/toast";

interface SaveArticleButtonProps {
  slug: string;
  title: string;
  variant?: "header" | "footer";
  className?: string;
}

export default function SaveArticleButton({
  slug,
  title,
  variant = "header",
  className = "",
}: SaveArticleButtonProps) {
  const isSaved = useIsArticleSaved(slug);
  const currentUser = useCurrentUser();
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [justToggled, setJustToggled] = useState(false);

  const handleToggle = useCallback(() => {
    // Bloqueio de login: leitor deslogado abre modal de cadastro/login
    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    const nextSaved = toggleSaveArticleSlug(slug);
    setJustToggled(true);
    if (nextSaved) {
      showApplinToast("✓ Guia salvo nos seus favoritos!");
    } else {
      showApplinToast("Guia removido dos salvos.", "info");
    }
    const timer = setTimeout(() => setJustToggled(false), 2400);
    return () => clearTimeout(timer);
  }, [slug, currentUser]);

  if (variant === "footer") {
    return (
      <div className={`flex flex-col gap-2 ${className}`}>
        <button
          type="button"
          onClick={handleToggle}
          aria-pressed={isSaved}
          aria-label={
            isSaved
              ? `Remover guia "${title}" dos seus artigos salvos`
              : `Salvar guia "${title}" para consultar depois`
          }
          className={`inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl px-5 py-3 text-base font-semibold transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
            isSaved
              ? "bg-emerald-700 text-white hover:bg-emerald-800 focus-visible:outline-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              : "border-2 border-zinc-900 bg-zinc-900 text-white hover:bg-zinc-800 focus-visible:outline-zinc-900 dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
          ) : (
            <Bookmark className="h-5 w-5 shrink-0" aria-hidden="true" />
          )}
          <span>{isSaved ? "Guia Salvo nos Seus Favoritos" : "Salvar Guia para Consultar Depois"}</span>
        </button>
        {justToggled && (
          <p
            role="status"
            className="text-center text-xs font-medium text-emerald-800 dark:text-emerald-300 animate-fade-in"
          >
            {isSaved
              ? "✓ Salvo na sua conta Applin! Acesse quando quiser pelo menu Salvos."
              : "Removido da sua lista de artigos salvos."}
          </p>
        )}

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          title="Crie sua conta para salvar guias"
          description="Cadastre-se gratuitamente para salvar tutoriais de currículo, modelos para sistemas ATS e tabelas salariais em qualquer aparelho."
        />
      </div>
    );
  }

  // Variant "header" (mais compacto, com alvo de toque WCAG min 44px)
  return (
    <div className={`relative inline-flex items-center ${className}`}>
      <button
        type="button"
        onClick={handleToggle}
        aria-pressed={isSaved}
        aria-label={
          isSaved
            ? `Remover guia "${title}" dos salvos`
            : `Salvar guia "${title}" para ler depois`
        }
        className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${
          isSaved
            ? "border-emerald-700 bg-emerald-50 text-emerald-900 hover:bg-emerald-100 focus-visible:outline-emerald-700 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-200"
            : "border-zinc-300 bg-white text-zinc-800 hover:bg-zinc-50 hover:border-zinc-400 focus-visible:outline-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800"
        }`}
      >
        {isSaved ? (
          <BookmarkCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
        ) : (
          <Bookmark className="h-4 w-4 shrink-0 text-zinc-600 dark:text-zinc-400" aria-hidden="true" />
        )}
        <span>{isSaved ? "Salvo" : "Salvar Guia"}</span>
      </button>

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        title="Crie sua conta para salvar guias"
        description="Cadastre-se gratuitamente para salvar tutoriais de currículo, modelos para sistemas ATS e tabelas salariais em qualquer aparelho."
      />
    </div>
  );
}
