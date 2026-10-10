"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Check,
  Loader2,
  Rocket,
  Sparkles,
  User,
  X,
} from "lucide-react";
import type { DraftArticleRecord } from "@/lib/editorial/articleService";
import {
  approveDraftAction,
  rejectDraftAction,
  upgradeDraftAction,
} from "./actions";

type CardColumn = "draft" | "review" | "ready";

interface KanbanCardProps {
  article: DraftArticleRecord;
  column: CardColumn;
}

/** Formata um timestamp ISO em tempo relativo pt-BR usando apenas Intl/Date. */
function formatRelativeTime(value?: string): string {
  if (!value) return "sem data";
  const ts = Date.parse(value);
  if (Number.isNaN(ts)) return "sem data";

  const diffMs = Date.now() - ts;
  const rtf = new Intl.RelativeTimeFormat("pt-BR", { numeric: "auto" });
  const minutes = Math.round(diffMs / 60000);

  if (Math.abs(minutes) < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return rtf.format(-hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return rtf.format(-days, "day");
  const months = Math.round(days / 30);
  return rtf.format(-months, "month");
}

function isNewsRecord(article: DraftArticleRecord): boolean {
  return (
    article.type === "news" ||
    article.category === "noticias" ||
    article.cluster === "noticias"
  );
}

export default function KanbanCard({ article, column }: KanbanCardProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const isNews = isNewsRecord(article);
  const isPublished = article.status === "published";
  const timeSource = article.publishedAt || article.updatedAt || article.createdAt;
  const relativeTime = formatRelativeTime(timeSource);

  // "AI checked" badge: honesto — mostra o score apenas quando existir (> 0).
  const hasScore = typeof article.eeatScore === "number" && article.eeatScore > 0;
  const scoreLabel = hasScore ? `IA ✓ ${Math.round(article.eeatScore as number)}` : "IA ✓";

  const run = (
    action: () => Promise<{ success: boolean; error?: string }>,
    successMsg: string,
  ) => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await action();
        if (res.success) {
          setDone(successMsg);
          router.refresh();
        } else {
          setError(res.error || "Falha na operação.");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  };

  const handleApprove = () =>
    run(() => approveDraftAction(article.id), "Aprovado → pronto para publicar.");
  const handleReject = () => run(() => rejectDraftAction(article.id), "Rascunho rejeitado.");
  const handlePublish = () =>
    run(
      () => approveDraftAction(article.id, { publishImmediately: true }),
      "Publicado em produção.",
    );
  const handleUpgrade = () =>
    run(() => upgradeDraftAction(article.id), "Upgrade solicitado ao agente.");

  const publicUrl = article.slug
    ? isNews
      ? `/noticias/${article.slug}`
      : `/blog/${article.slug}`
    : null;

  return (
    <article className="rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-bold ${
            isNews
              ? "border border-sky-200 bg-sky-50 text-sky-700"
              : "border border-indigo-200 bg-indigo-50 text-indigo-700"
          }`}
        >
          {isNews ? "📰 Notícia" : "📚 Blog"}
        </span>
        <span
          className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700"
          title={hasScore ? "Pontuação E-E-A-T verificada pela IA" : "Checagem de IA sem pontuação numérica"}
        >
          {scoreLabel}
        </span>
      </div>

      <h4 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-stone-900">
        {article.slug ? (
          <Link href={`/drafts/${article.slug}`} className="hover:underline">
            {article.title}
          </Link>
        ) : (
          article.title
        )}
      </h4>

      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
        <span className="inline-flex items-center gap-1">
          <User className="h-3 w-3" aria-hidden="true" />
          {article.authorName || "Genildo Burgos"}
        </span>
        <span className="font-medium text-stone-600">
          {article.category || article.cluster || "Editorial"}
        </span>
        <span>{relativeTime}</span>
      </div>

      {/* Ações por coluna */}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {column === "draft" ? (
          <>
            <button
              type="button"
              onClick={handleApprove}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              Aprovar
            </button>
            <button
              type="button"
              onClick={handleReject}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
            >
              <X className="h-3 w-3" />
              Rejeitar
            </button>
            <button
              type="button"
              onClick={handleUpgrade}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
            >
              <Sparkles className="h-3 w-3" />
              Melhorar
            </button>
          </>
        ) : null}

        {column === "review" ? (
          <>
            <button
              type="button"
              onClick={handleApprove}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
              Aprovar
            </button>
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
            >
              <Rocket className="h-3 w-3" />
              Publicar
            </button>
            <button
              type="button"
              onClick={handleReject}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-semibold text-stone-700 transition hover:bg-stone-50 disabled:opacity-50"
            >
              <X className="h-3 w-3" />
              Rejeitar
            </button>
          </>
        ) : null}

        {column === "ready" ? (
          isPublished ? (
            publicUrl ? (
              <Link
                href={publicUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700"
              >
                Ver público ↗
              </Link>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 border border-emerald-200">
                ✅ Publicado
              </span>
            )
          ) : (
            <button
              type="button"
              onClick={handlePublish}
              disabled={isPending}
              className="inline-flex items-center gap-1 rounded-md bg-stone-900 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
            >
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Rocket className="h-3 w-3" />}
              Publicar
            </button>
          )
        ) : null}
      </div>

      {done ? (
        <p className="mt-2 rounded bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
          {done}
        </p>
      ) : null}
      {error ? (
        <p className="mt-2 inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      ) : null}
    </article>
  );
}
