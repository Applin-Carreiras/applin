"use client";

import { useState, useEffect, useSyncExternalStore, type FormEvent } from "react";
import dynamic from "next/dynamic";
import { MessageSquare, Send, CheckCircle2, User, ShieldCheck, AlertCircle, LogIn } from "lucide-react";
import { useCurrentUser } from "@/lib/auth/authStore";
import { showApplinToast } from "@/lib/ui/toast";
import type { ArticleComment } from "@/lib/editorial/comments";

const AuthModal = dynamic(() => import("@/components/auth/AuthModal"), { ssr: false });

interface CommentItem {
  id: string;
  authorName: string;
  date: string;
  text: string;
  isPendingModeration?: boolean;
  isEditorial?: boolean;
}

interface ArticleCommentsSectionProps {
  articleSlug: string;
  articleTitle: string;
  initialComments?: readonly ArticleComment[];
}

const COMMENTS_CHANGED_EVENT = "applin:comments-changed";

function subscribeComments(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener(COMMENTS_CHANGED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(COMMENTS_CHANGED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

let cachedCommentsRaw: string | null = null;
let cachedCommentsParsed: CommentItem[] = [];

function formatCommentDate(isoOrDateStr: string): string {
  try {
    const d = new Date(isoOrDateStr);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
      });
    }
  } catch {
    // fallback
  }
  return isoOrDateStr || "Hoje";
}

function getCommentsSnapshot(storageKey: string, fallback: CommentItem[]): () => CommentItem[] {
  return () => {
    if (typeof window === "undefined") return fallback;
    try {
      const stored = window.localStorage.getItem(storageKey);
      if (!stored) {
        cachedCommentsRaw = null;
        cachedCommentsParsed = fallback;
        return fallback;
      }
      if (stored === cachedCommentsRaw) {
        return cachedCommentsParsed;
      }
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        cachedCommentsRaw = stored;
        cachedCommentsParsed = parsed;
        return parsed;
      }
    } catch {
      // storage restrito
    }
    return fallback;
  };
}

export default function ArticleCommentsSection({
  articleSlug,
  articleTitle: _articleTitle,
  initialComments,
}: ArticleCommentsSectionProps) {
  const storageKey = `applin_comments_v1_${articleSlug}`;
  const currentUser = useCurrentUser();

  const baselineComments: CommentItem[] =
    initialComments && initialComments.length > 0
      ? initialComments.map((c) => ({
          id: c.id,
          authorName: c.authorName,
          date: formatCommentDate(c.createdAt),
          text: c.text,
          isPendingModeration: c.status === "pending",
          isEditorial: c.isEditorial,
        }))
      : [];

  const comments = useSyncExternalStore(
    subscribeComments,
    getCommentsSnapshot(storageKey, baselineComments),
    () => baselineComments
  );

  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  // Sincroniza em segundo plano os comentários remotos mais recentes do DynamoDB
  useEffect(() => {
    let isCancelled = false;
    fetch(`/api/articles/${articleSlug}/comments`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (isCancelled || !data?.comments || !Array.isArray(data.comments) || data.comments.length === 0) return;

        const remoteMapped: CommentItem[] = data.comments.map((c: ArticleComment) => ({
          id: c.id,
          authorName: c.authorName,
          date: formatCommentDate(c.createdAt),
          text: c.text,
          isPendingModeration: false,
          isEditorial: c.isEditorial,
        }));

        try {
          const raw = window.localStorage.getItem(storageKey);
          const localList: CommentItem[] = raw ? JSON.parse(raw) : [];
          const localPending = localList.filter((c) => c.isPendingModeration);

          const seen = new Set<string>();
          const unified: CommentItem[] = [];

          for (const item of [...localPending, ...remoteMapped]) {
            if (!seen.has(item.id)) {
              seen.add(item.id);
              unified.push(item);
            }
          }

          if (unified.length > 0) {
            window.localStorage.setItem(storageKey, JSON.stringify(unified));
            cachedCommentsRaw = JSON.stringify(unified);
            cachedCommentsParsed = unified;
            window.dispatchEvent(new CustomEvent(COMMENTS_CHANGED_EVENT));
          }
        } catch {
          // ignore
        }
      })
      .catch(() => {});

    return () => {
      isCancelled = true;
    };
  }, [articleSlug, storageKey]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!currentUser) {
      setIsAuthModalOpen(true);
      return;
    }

    if (!commentText.trim()) return;

    setIsSubmitting(true);

    try {
      const response = await fetch(`/api/articles/${articleSlug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: currentUser.name,
          authorEmail: currentUser.email,
          authorId: currentUser.id,
          text: commentText.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.approved) {
        if (response.status === 401 || data.requireAuth) {
          setIsAuthModalOpen(true);
          setErrorMessage("Faça login com sua conta para poder publicar seu comentário.");
        } else {
          setErrorMessage(data.error || "O comentário não atende às diretrizes editoriais.");
        }
        setIsSubmitting(false);
        return;
      }

      // Comentário aprovado instantaneamente pelo sistema
      const approvedComment: CommentItem = {
        id: data.comment?.id || `local-${Date.now()}`,
        authorName: currentUser.name,
        date: "Agora mesmo",
        text: commentText.trim(),
        isPendingModeration: false,
      };

      const updated = [approvedComment, ...comments];

      try {
        window.localStorage.setItem(storageKey, JSON.stringify(updated));
        cachedCommentsRaw = JSON.stringify(updated);
        cachedCommentsParsed = updated;
        window.dispatchEvent(new CustomEvent(COMMENTS_CHANGED_EVENT));
      } catch {
        // ignore
      }

      showApplinToast("Comentário aprovado e publicado com sucesso!", "success");
      setCommentText("");
      setErrorMessage(null);
      setSubmittedSuccess(true);
      setTimeout(() => setSubmittedSuccess(false), 5000);
    } catch (err) {
      console.warn("[comments] Erro ao enviar comentário:", err);
      setErrorMessage("Erro de conexão ao enviar comentário. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="comentarios"
      aria-labelledby="article-comments-heading"
      className="pt-8 pb-4 border-t border-zinc-200 dark:border-zinc-800 scroll-mt-20"
    >
      {/* Cabeçalho da seção */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5">
          <MessageSquare className="h-5 w-5 text-zinc-700 dark:text-zinc-300 shrink-0" aria-hidden="true" />
          <h2
            id="article-comments-heading"
            className="text-lg sm:text-xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100"
          >
            Dúvidas e Comentários
          </h2>
        </div>

        {comments.length > 0 && (
          <span className="inline-flex items-center rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            {comments.length} {comments.length === 1 ? "interação" : "interações"}
          </span>
        )}
      </div>

      <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4 leading-relaxed">
        Tem dúvidas sobre como aplicar este modelo ou quer compartilhar sua experiência? Escreva sua pergunta abaixo. Nossa equipe editorial responde diretamente aqui.
      </p>

      {/* Formulário Aberto e Direto (Sem Caixas Aninhadas) */}
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="comment-message" className="sr-only">
            Sua pergunta ou experiência prática
          </label>
          <textarea
            id="comment-message"
            required
            rows={3}
            value={commentText}
            onChange={(e) => {
              setCommentText(e.target.value);
              if (errorMessage) setErrorMessage(null);
            }}
            placeholder="Escreva sua dúvida com clareza. Evite incluir números de documentos, telefones ou links..."
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 shadow-2xs resize-y"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="w-full sm:w-auto">
            {currentUser ? (
              <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 py-1">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-bold">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="font-semibold truncate max-w-[200px]">{currentUser.name}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-label="Conta conectada" />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-emerald-700 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <LogIn className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Conectar conta para comentar</span>
              </button>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              ⚡ Aprovação instantânea
            </span>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => setIsAuthModalOpen(true)}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-zinc-800 cursor-pointer dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-xs"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Entrar para Comentar</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={isSubmitting || !commentText.trim()}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-xs"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>{isSubmitting ? "Publicando..." : "Publicar Comentário"}</span>
              </button>
            )}
          </div>
        </div>

        {/* Alerta de Recusa Imediata com Motivo (Sem perda de texto) */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2.5 rounded-lg bg-rose-50 dark:bg-rose-950/40 border border-rose-300 dark:border-rose-800 p-3 text-sm font-medium text-rose-900 dark:text-rose-200 mt-2"
          >
            <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400 mt-0.5" />
            <div className="flex-1">
              <p className="font-semibold">Comentário não aprovado:</p>
              <p className="mt-0.5 text-xs sm:text-sm font-normal text-rose-800 dark:text-rose-300">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Feedback de Sucesso Instantâneo */}
        {submittedSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-3 text-sm font-medium text-emerald-900 dark:text-emerald-200 mt-2"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span>Comentário aprovado e publicado com sucesso!</span>
          </div>
        )}
      </form>

      {/* Modal de Autenticação para Comentários */}
      {isAuthModalOpen && (
        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          title="Acesse sua conta para comentar"
          description="Conecte sua conta gratuitamente para participar da conversa, tirar dúvidas com a equipe editorial e sincronizar artigos salvos."
        />
      )}

      {/* Lista Limpa de Dúvidas da Comunidade (Estilo Thread Aberta, Sem Cards Fechados) */}
      {comments.length > 0 && (
        <div className="mt-8 space-y-4 border-t border-zinc-200/80 dark:border-zinc-800 pt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Perguntas dos Leitores ({comments.length})
          </h3>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {comments.map((comment) => {
              const isEditorial =
                Boolean(comment.isEditorial) ||
                comment.authorName.toLowerCase().includes("editorial") ||
                comment.authorName.toLowerCase().includes("applin");

              return (
                <article
                  key={comment.id}
                  id={`comment-${comment.id}`}
                  className={`py-4 space-y-1.5 first:pt-1 scroll-mt-24 transition-colors ${
                    isEditorial
                      ? "rounded-xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200/80 dark:border-emerald-800/60 p-4 -mx-1 sm:-mx-2"
                      : ""
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <div
                        className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-semibold ${
                          isEditorial
                            ? "bg-emerald-700 text-white"
                            : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300"
                        }`}
                      >
                        {isEditorial ? (
                          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                        ) : comment.authorName ? (
                          comment.authorName.slice(0, 2).toUpperCase()
                        ) : (
                          <User className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                        {comment.authorName}
                      </span>
                      {isEditorial && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-300 dark:border-emerald-800 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                          Resposta Oficial
                        </span>
                      )}
                      <time className="text-xs text-zinc-500 dark:text-zinc-400">{comment.date}</time>
                    </div>
                  </div>

                  <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-line pl-9">
                    {comment.text}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
}
