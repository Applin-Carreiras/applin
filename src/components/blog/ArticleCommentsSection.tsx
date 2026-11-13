"use client";

import { useState, useEffect, useSyncExternalStore, type FormEvent } from "react";
import { MessageSquare, Send, CheckCircle2, User, ShieldCheck } from "lucide-react";
import { useCurrentUser } from "@/lib/auth/authStore";
import { showApplinToast } from "@/lib/ui/toast";
import type { ArticleComment } from "@/lib/editorial/comments";

interface CommentItem {
  id: string;
  authorName: string;
  date: string;
  text: string;
  isPendingModeration?: boolean;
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
        }))
      : [];

  const comments = useSyncExternalStore(
    subscribeComments,
    getCommentsSnapshot(storageKey, baselineComments),
    () => baselineComments
  );

  const [authorName, setAuthorName] = useState("");
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  const effectiveAuthor = currentUser ? currentUser.name : authorName;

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
    if (!commentText.trim() || !effectiveAuthor.trim()) return;

    setIsSubmitting(true);

    const localId = `local-${Date.now()}`;
    const newComment: CommentItem = {
      id: localId,
      authorName: effectiveAuthor.trim(),
      date: "Agora mesmo",
      text: commentText.trim(),
      isPendingModeration: true,
    };

    const updated = [newComment, ...comments];

    try {
      window.localStorage.setItem(storageKey, JSON.stringify(updated));
      cachedCommentsRaw = JSON.stringify(updated);
      cachedCommentsParsed = updated;
      window.dispatchEvent(new CustomEvent(COMMENTS_CHANGED_EVENT));
    } catch {
      // ignore
    }

    // Dispara sincronização em nuvem via API Route (com DynamoDB)
    try {
      await fetch(`/api/articles/${articleSlug}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          authorName: effectiveAuthor.trim(),
          text: commentText.trim(),
          authorEmail: currentUser?.email,
          authorId: currentUser?.id,
        }),
      });
    } catch (err) {
      console.warn("[comments] Envio assíncrono falhou, preservado localmente:", err);
    }

    showApplinToast(
      "Dúvida enviada com sucesso para a equipe editorial!",
      "success"
    );

    setCommentText("");
    setIsSubmitting(false);
    setSubmittedSuccess(true);
    setTimeout(() => setSubmittedSuccess(false), 5000);
  };

  return (
    <section
      aria-labelledby="article-comments-heading"
      className="pt-8 pb-4 border-t border-zinc-200 dark:border-zinc-800"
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
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Escreva sua dúvida com clareza. Evite incluir números de documentos ou dados pessoais..."
            className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 p-3.5 sm:p-4 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 shadow-2xs resize-y"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="w-full sm:w-72">
            {currentUser ? (
              <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 py-1">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-bold">
                  {currentUser.name.slice(0, 2).toUpperCase()}
                </div>
                <span className="font-semibold truncate">{currentUser.name}</span>
                <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" aria-label="Conta conectada" />
              </div>
            ) : (
              <div>
                <label htmlFor="comment-author" className="sr-only">
                  Seu nome ou apelido
                </label>
                <input
                  id="comment-author"
                  type="text"
                  required
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  placeholder="Seu nome ou apelido *"
                  className="w-full min-h-[44px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 px-3.5 py-2 text-sm sm:text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/10 shadow-2xs"
                />
              </div>
            )}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            <span className="text-xs text-zinc-500 dark:text-zinc-400">
              🔒 Moderação prévia contra spam
            </span>
            <button
              type="submit"
              disabled={isSubmitting || !commentText.trim() || !effectiveAuthor.trim()}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-zinc-900 px-5 py-2 text-sm sm:text-base font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 shadow-xs"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>{isSubmitting ? "Enviando..." : "Enviar Dúvida"}</span>
            </button>
          </div>
        </div>

        {submittedSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-3 text-sm font-medium text-emerald-900 dark:text-emerald-200 mt-2"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span>Sua pergunta foi salva e enviada para a fila de moderação da equipe editorial!</span>
          </div>
        )}
      </form>

      {/* Lista Limpa de Dúvidas da Comunidade (Estilo Thread Aberta, Sem Cards Fechados) */}
      {comments.length > 0 && (
        <div className="mt-8 space-y-4 border-t border-zinc-200/80 dark:border-zinc-800 pt-6">
          <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Perguntas dos Leitores ({comments.length})
          </h3>
          <div className="divide-y divide-zinc-100 dark:divide-zinc-800/80">
            {comments.map((comment) => (
              <article key={comment.id} className="py-4 space-y-1.5 first:pt-1">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 text-xs font-semibold">
                      {comment.authorName ? comment.authorName.slice(0, 2).toUpperCase() : <User className="h-3.5 w-3.5" />}
                    </div>
                    <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                      {comment.authorName}
                    </span>
                    <time className="text-xs text-zinc-500 dark:text-zinc-400">{comment.date}</time>
                  </div>

                  {comment.isPendingModeration && (
                    <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-xs font-medium text-amber-800 dark:text-amber-300">
                      Enviado para moderação
                    </span>
                  )}
                </div>

                <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-line pl-9">
                  {comment.text}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
