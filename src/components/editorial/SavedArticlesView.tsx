"use client";

import { useState, useMemo, useEffect } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import {
  Bookmark,
  Trash2,
  ArrowRight,
  BookOpen,
  ShieldCheck,
  History,
  RotateCcw,
  LogIn,
  Sparkles,
} from "lucide-react";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import ArticleCard from "@/components/editorial/ArticleCard";
import {
  useSavedArticleSlugs,
  removeSavedArticleSlug,
  syncSavedArticlesWithServer,
} from "@/lib/editorial/savedArticles";
import {
  useReadingHistory,
  clearReadingHistory,
  removeReadingHistoryItem,
} from "@/lib/editorial/readingHistory";
import { useCurrentUser } from "@/lib/auth/authStore";
import { showApplinToast } from "@/lib/ui/toast";

const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

interface SavedArticlesViewProps {
  allArticles: readonly BlogRegistryPost[];
}

export default function SavedArticlesView({ allArticles }: SavedArticlesViewProps) {
  const [activeTab, setActiveTab] = useState<"saved" | "history">("saved");
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const currentUser = useCurrentUser();
  const savedSlugs = useSavedArticleSlugs();
  const historyItems = useReadingHistory();

  // Sincroniza em nuvem os artigos salvos do usuário ao abrir a tela
  useEffect(() => {
    if (currentUser?.id) {
      syncSavedArticlesWithServer(currentUser.id);
    }
  }, [currentUser?.id]);

  const handleRemoveSaved = (slug: string) => {
    removeSavedArticleSlug(slug);
    showApplinToast("Guia removido dos seus salvos.", "info");
  };

  const handleRemoveHistory = (slug: string) => {
    removeReadingHistoryItem(slug);
    showApplinToast("Item removido do histórico.", "info");
  };

  const handleClearHistory = () => {
    clearReadingHistory();
    showApplinToast("Histórico de leitura limpo com sucesso.", "info");
  };

  // Mapeamento rápido de artigos por slug
  const articleMap = useMemo(() => {
    const map = new Map<string, BlogRegistryPost>();
    for (const article of allArticles) {
      map.set(article.slug, article);
    }
    return map;
  }, [allArticles]);

  // Artigos Salvos (Favoritos) do usuário autenticado
  const savedArticles = useMemo(() => {
    if (savedSlugs.length === 0) return [];
    return savedSlugs
      .map((slug) => articleMap.get(slug))
      .filter((article): article is BlogRegistryPost => Boolean(article));
  }, [savedSlugs, articleMap]);

  // Artigos do Histórico de Leitura do usuário autenticado
  const historyArticles = useMemo(() => {
    if (historyItems.length === 0) return [];
    return historyItems
      .map((item) => {
        const article = articleMap.get(item.slug);
        return article ? { ...article, readAt: item.readAt } : null;
      })
      .filter((item): item is BlogRegistryPost & { readAt: string } => Boolean(item));
  }, [historyItems, articleMap]);

  // ─── GATE DE LOGIN / CADASTRO PARA USUÁRIOS DESLOGADOS ─────────────────────
  if (!currentUser) {
    return (
      <div className="py-8 sm:py-12">
        <div className="mx-auto max-w-xl rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-10 shadow-lg text-center space-y-6">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 mx-auto">
            <Bookmark className="h-8 w-8" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-zinc-50">
              Crie sua conta para acessar seus guias salvos
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Área exclusiva para leitores cadastrados. Guarde modelos de currículo, roteiros de entrevista e tabelas salariais para consultar quando quiser em qualquer aparelho.
            </p>
          </div>

          {/* Benefícios Claros de Conversão */}
          <div className="space-y-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950/60 p-4 border border-zinc-200/80 dark:border-zinc-800 text-left text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Salve guias e modelos de currículo para suas entrevistas</span>
            </div>
            <div className="flex items-center gap-2.5">
              <History className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>Acompanhe seu histórico de leitura em qualquer celular ou computador</span>
            </div>
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-400" aria-hidden="true" />
              <span>100% gratuito, sem senhas complicadas e sem spam</span>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <button
              type="button"
              onClick={() => setIsAuthModalOpen(true)}
              className="w-full inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-zinc-900 dark:bg-zinc-100 px-6 py-3.5 text-base font-semibold text-white dark:text-zinc-900 hover:bg-zinc-800 dark:hover:bg-zinc-200 transition-colors shadow-sm cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900"
            >
              <LogIn className="h-5 w-5" aria-hidden="true" />
              <span>Conectar ou Criar Conta Gratuita</span>
            </button>

            <div>
              <Link
                href="/#feed-artigos"
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100 transition-colors"
              >
                <span>Explorar Guias e Artigos no Portal</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>

        {isAuthModalOpen && (
          <AuthModal
            isOpen={isAuthModalOpen}
            onClose={() => setIsAuthModalOpen(false)}
            title="Crie sua conta no Applin"
            description="Cadastre-se gratuitamente para salvar modelos de currículo, guias salariais e sincronizar seus artigos."
          />
        )}
      </div>
    );
  }

  // ─── VISUALIZAÇÃO COMPLETA PARA LEITORES AUTENTICADOS ──────────────────────
  return (
    <div className="space-y-8 py-6 sm:py-8">
      {/* Aviso informativo de conta conectada */}
      <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400 mt-0.5" aria-hidden="true" />
          <div className="space-y-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
            <p className="font-semibold text-zinc-900 dark:text-zinc-100">
              Conta conectada com sucesso ({currentUser.email})
            </p>
            <p>
              Seus roteiros e artigos favoritos estão vinculados à sua conta Applin para consulta fácil em qualquer dispositivo.
            </p>
          </div>
        </div>
      </div>

      {/* Navegação por Abas (WCAG 2.2 AAA) */}
      <div className="border-b border-zinc-200 dark:border-zinc-800" role="tablist" aria-label="Navegação do Meu Painel">
        <div className="flex items-center gap-2 sm:gap-4 overflow-x-auto">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "saved"}
            onClick={() => setActiveTab("saved")}
            className={`flex min-h-[48px] items-center gap-2 border-b-2 px-4 py-3 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
              activeTab === "saved"
                ? "border-emerald-700 text-emerald-800 dark:border-emerald-500 dark:text-emerald-400"
                : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <Bookmark className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Artigos Salvos</span>
            <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-xs font-bold text-zinc-800 dark:text-zinc-200">
              {savedArticles.length}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            className={`flex min-h-[48px] items-center gap-2 border-b-2 px-4 py-3 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
              activeTab === "history"
                ? "border-emerald-700 text-emerald-800 dark:border-emerald-500 dark:text-emerald-400"
                : "border-transparent text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            <History className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Lidos Recentemente</span>
            <span className="inline-flex items-center justify-center h-5 px-1.5 rounded-full bg-zinc-200 dark:bg-zinc-800 text-xs font-bold text-zinc-800 dark:text-zinc-200">
              {historyArticles.length}
            </span>
          </button>
        </div>
      </div>

      {/* Conteúdo da Aba Ativa */}
      {activeTab === "saved" ? (
        <div>
          {savedArticles.length === 0 ? (
            /* Estado Vazio Acolhedor de Salvos */
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 p-8 sm:p-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 mb-4">
                <Bookmark className="h-8 w-8" aria-hidden="true" />
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Você ainda não tem artigos salvos
              </h2>

              <p className="mt-2 max-w-md text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Ao ler qualquer tutorial de currículo ou modelo para a Gupy, clique no botão{" "}
                <strong className="text-zinc-900 dark:text-zinc-100 font-semibold">&ldquo;Salvar Guia&rdquo;</strong> para consultá-lo facilmente antes de suas entrevistas.
              </p>

              <Link
                href="/#feed-artigos"
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                <span>Explorar Guias e Modelos Práticos</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                {savedArticles.map((article) => (
                  <div
                    key={article.slug}
                    className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs"
                  >
                    <ArticleCard article={article} headingLevel="h2" />

                    <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex justify-end">
                      <button
                        type="button"
                        onClick={() => handleRemoveSaved(article.slug)}
                        aria-label={`Remover guia "${article.title}" dos salvos`}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-zinc-600 hover:text-red-700 hover:bg-red-50 dark:text-zinc-400 dark:hover:text-red-400 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        <span>Remover dos salvos</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Aba de Histórico de Leitura */
        <div className="space-y-6">
          <div className="flex items-center justify-between border-b border-zinc-100 dark:border-zinc-800/80 pb-3">
            <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-300">
              Últimos {historyArticles.length} {historyArticles.length === 1 ? "artigo visualizado" : "artigos visualizados"} na sua conta
            </span>

            {historyArticles.length > 0 && (
              <button
                type="button"
                onClick={handleClearHistory}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 py-1 text-xs font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-400 dark:hover:text-zinc-200 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Limpar histórico</span>
              </button>
            )}
          </div>

          {historyArticles.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-zinc-200 dark:border-zinc-800 p-8 sm:p-14 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 mb-4">
                <History className="h-8 w-8" aria-hidden="true" />
              </div>

              <h2 className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100">
                Seu histórico de leitura está vazio
              </h2>

              <p className="mt-2 max-w-md text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Conforme você navega pelos guias e notícias do Applin, os artigos recentes aparecerão aqui para você retomar a leitura rapidamente.
              </p>

              <Link
                href="/#feed-artigos"
                className="mt-6 inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-base font-semibold text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <BookOpen className="h-5 w-5" aria-hidden="true" />
                <span>Começar a Ler</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {historyArticles.map((article) => (
                <div
                  key={article.slug}
                  className="group relative flex flex-col justify-between rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 transition-all hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-xs"
                >
                  <ArticleCard article={article} headingLevel="h2" />

                  <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Aberto recentemente</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveHistory(article.slug)}
                      aria-label={`Remover guia "${article.title}" do histórico`}
                      className="inline-flex min-h-[44px] items-center gap-1 rounded-md px-2 py-1 text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Remover</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
