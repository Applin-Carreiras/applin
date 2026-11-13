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

const DEFAULT_EDITORIAL_PROMPT: CommentItem = {
  id: "curated-1",
  authorName: "Equipe Editorial Applin",
  date: "Novembro de 2026",
  text: "Tem dúvidas sobre como aplicar as orientações deste guia no seu caso específico ou em plataformas como a Gupy? Deixe sua pergunta abaixo. Nossa equipe responde periodicamente as principais dúvidas dos leitores.",
};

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
let cachedCommentsParsed: CommentItem[] = [DEFAULT_EDITORIAL_PROMPT];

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
  return isoOrDateStr || "Novembro de 2026";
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
      if (Array.isArray(parsed) && parsed.length > 0) {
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
      : [DEFAULT_EDITORIAL_PROMPT];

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
      className="space-y-8 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 p-6 sm:p-8"
    >
      {/* Cabeçalho da seção */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900">
            <MessageSquare className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h2
              id="article-comments-heading"
              className="text-xl sm:text-2xl font-bold text-zinc-900 dark:text-zinc-100"
            >
              Dúvidas e Comentários
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Espaço comunitário e gratuito para esclarecer dúvidas sobre este conteúdo
            </p>
          </div>
        </div>

        <span className="self-start sm:self-auto inline-flex items-center rounded-full bg-zinc-200/80 px-3 py-1 text-xs font-semibold text-zinc-800 dark:bg-zinc-800 dark:text-zinc-200">
          {comments.length} {comments.length === 1 ? "interação" : "interações"}
        </span>
      </div>

      {/* Formulário de Envio de Dúvida / Pergunta */}
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 shadow-xs">
        <h3 className="text-base sm:text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Ficou com alguma dúvida sobre este guia?
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {currentUser ? (
            <div className="flex items-center gap-2.5 rounded-lg border border-emerald-200 dark:border-emerald-800 bg-emerald-50/60 dark:bg-emerald-950/30 p-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-700 text-white text-xs font-bold">
                {currentUser.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100 truncate">
                    {currentUser.name}
                  </span>
                  <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-label="Conta conectada" />
                </div>
                <span className="text-xs text-zinc-500 dark:text-zinc-400">Conta Google conectada</span>
              </div>
            </div>
          ) : (
            <div>
              <label
                htmlFor="comment-author"
                className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1"
              >
                Seu nome ou apelido <span className="text-red-600">*</span>
              </label>
              <input
                id="comment-author"
                type="text"
                required
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="Ex.: Carlos Mendes"
                className="w-full min-h-[44px] rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 px-3.5 py-2 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
              />
            </div>
          )}
        </div>

        <div>
          <label
            htmlFor="comment-message"
            className="block text-sm font-semibold text-zinc-800 dark:text-zinc-200 mb-1"
          >
            Sua pergunta ou experiência prática <span className="text-red-600">*</span>
          </label>
          <textarea
            id="comment-message"
            required
            rows={3}
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            placeholder="Escreva sua dúvida com clareza. Evite incluir números de documentos, senhas ou dados pessoais..."
            className="w-full rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-950 p-3.5 text-base text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 focus:border-zinc-900 dark:focus:border-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-900/20"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
          <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
            🔒 Os comentários passam por moderação prévia da equipe editorial para evitar spam e ofensas.
          </p>

          <button
            type="submit"
            disabled={isSubmitting || !commentText.trim() || !effectiveAuthor.trim()}
            className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 py-2.5 text-base font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer focus-visible:outline-2 focus-visible:outline-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            <span>{isSubmitting ? "Enviando..." : "Enviar Dúvida"}</span>
          </button>
        </div>

        {submittedSuccess && (
          <div
            role="status"
            className="flex items-center gap-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 p-3 text-sm font-medium text-emerald-900 dark:text-emerald-200"
          >
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span>Sua pergunta foi salva na memória deste aparelho e enviada para a fila de moderação!</span>
          </div>
        )}
      </form>

      {/* Lista de Comentários / Dúvidas */}
      <div className="space-y-4 pt-2">
        {comments.map((comment) => (
          <article
            key={comment.id}
            className="space-y-2 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 sm:p-5 shadow-2xs"
          >
            <div className="flex items-center justify-between gap-2 border-b border-zinc-100 dark:border-zinc-800/80 pb-2.5">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                  <User className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    {comment.authorName}
                  </h4>
                  <time className="text-xs text-zinc-500 dark:text-zinc-400">{comment.date}</time>
                </div>
              </div>

              {comment.isPendingModeration && (
                <span className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 px-2 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                  Salvo neste navegador
                </span>
              )}
            </div>

            <p className="text-base leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-line pt-1">
              {comment.text}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
