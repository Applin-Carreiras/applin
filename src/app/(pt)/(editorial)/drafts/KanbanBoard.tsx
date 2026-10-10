"use client";

import { useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Check, Loader2, X, Zap } from "lucide-react";
import type {
  BacklogQueueItem,
  DraftArticleRecord,
} from "@/lib/editorial/articleService";
import { approveQueueItemAction, rejectQueueItemAction } from "./actions";
import KanbanCard from "./KanbanCard";

interface KanbanBoardProps {
  drafts: DraftArticleRecord[];
  inReview: DraftArticleRecord[];
  ready: DraftArticleRecord[];
  pautas: BacklogQueueItem[];
}

const CONTENT_TYPE_LABEL: Record<BacklogQueueItem["contentType"], string> = {
  NEWS: "📰 Notícia",
  EVERGREEN: "🌲 Evergreen",
  DECAY: "📉 Decay",
};

/** Card de uma pauta aberta do backlog (ponto de entrada da esteira). */
function PautaCard({ pauta }: { pauta: BacklogQueueItem }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [resolved, setResolved] = useState<"approved" | "rejected" | null>(
    pauta.status === "APPROVED" ? "approved" : null,
  );

  const handleApprove = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await approveQueueItemAction(pauta.id);
        if (res.success) {
          // Event-driven: aprovar enfileira o agente Writer imediatamente.
          setResolved("approved");
          router.refresh();
        } else {
          setError(res.error || "Falha ao aprovar a pauta.");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  };

  const handleReject = () => {
    setError(null);
    startTransition(async () => {
      try {
        const res = await rejectQueueItemAction(pauta.id);
        if (res.success) {
          setResolved("rejected");
          router.refresh();
        } else {
          setError(res.error || "Falha ao rejeitar a pauta.");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  };

  const score = Math.round(pauta.relevanceScore ?? 0);

  return (
    <article
      className={`rounded-lg border p-3 shadow-sm transition ${
        resolved === "approved"
          ? "border-emerald-200 bg-emerald-50/60"
          : resolved === "rejected"
            ? "border-stone-200 bg-stone-100 opacity-70"
            : "border-stone-200 bg-white hover:shadow-md"
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 text-[10px] font-bold text-stone-600">
          {CONTENT_TYPE_LABEL[pauta.contentType]}
        </span>
        <span className="inline-flex items-center rounded-full border border-violet-200 bg-violet-50 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700">
          relevância {score}
        </span>
      </div>

      <h4 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug text-stone-900">
        {pauta.title}
      </h4>
      {pauta.cluster ? (
        <p className="mt-1 text-[11px] font-medium text-stone-500">{pauta.cluster}</p>
      ) : null}
      {pauta.summary ? (
        <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-stone-500">
          {pauta.summary}
        </p>
      ) : null}

      {resolved === "approved" ? (
        <p className="mt-3 inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-1 text-[11px] font-semibold text-emerald-800">
          <Zap className="h-3 w-3" />
          pauta aprovada - redação iniciada
        </p>
      ) : resolved === "rejected" ? (
        <p className="mt-3 rounded bg-stone-200 px-2 py-1 text-[11px] font-medium text-stone-600">
          Pauta rejeitada.
        </p>
      ) : (
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={handleApprove}
            disabled={isPending}
            className="inline-flex items-center gap-1 rounded-md bg-emerald-600 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : <Check className="h-3 w-3" />}
            Aprovar pauta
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
        </div>
      )}

      {error ? (
        <p className="mt-2 inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700">
          <AlertCircle className="h-3 w-3" />
          {error}
        </p>
      ) : null}
    </article>
  );
}

function ColumnShell({
  title,
  accent,
  count,
  children,
}: {
  title: string;
  accent: string;
  count: number;
  children: ReactNode;
}) {
  return (
    <div className="flex min-w-[16rem] flex-1 flex-col rounded-2xl border border-stone-200 bg-stone-100/60 p-3">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-bold text-stone-800">
          <span className={`h-2.5 w-2.5 rounded-full ${accent}`} />
          {title}
        </h3>
        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-stone-600 shadow-sm">
          {count}
        </span>
      </div>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function EmptyColumn({ label }: { label: string }) {
  return (
    <p className="rounded-lg border border-dashed border-stone-300 bg-white/60 px-3 py-6 text-center text-[11px] text-stone-400">
      {label}
    </p>
  );
}

export default function KanbanBoard({ drafts, inReview, ready, pautas }: KanbanBoardProps) {
  const openPautas = pautas.filter((p) => p.status === "PENDING" || p.status === "APPROVED");

  return (
    <div className="space-y-6">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-stone-900">Esteira editorial</h2>
        <p className="mt-1 text-sm text-stone-500">
          Estamos planejando: da lista de pautas abertas até a publicação. Aprovar uma pauta já
          dispara o agente de redação (event-driven, sem esperar a cron).
        </p>
      </header>

      <div className="flex gap-4 overflow-x-auto pb-2">
        {/* Pautas abertas — ponto de entrada da esteira */}
        <ColumnShell title="Pautas abertas" accent="bg-violet-500" count={openPautas.length}>
          {openPautas.length === 0 ? (
            <EmptyColumn label="Nenhuma pauta aberta no backlog." />
          ) : (
            openPautas.map((pauta) => <PautaCard key={pauta.id} pauta={pauta} />)
          )}
        </ColumnShell>

        <ColumnShell title="Pendentes" accent="bg-stone-400" count={drafts.length}>
          {drafts.length === 0 ? (
            <EmptyColumn label="Nenhum rascunho pendente." />
          ) : (
            drafts.map((article) => (
              <KanbanCard key={article.id} article={article} column="draft" />
            ))
          )}
        </ColumnShell>

        <ColumnShell title="Em revisão" accent="bg-amber-500" count={inReview.length}>
          {inReview.length === 0 ? (
            <EmptyColumn label="Nada em revisão." />
          ) : (
            inReview.map((article) => (
              <KanbanCard key={article.id} article={article} column="review" />
            ))
          )}
        </ColumnShell>

        <ColumnShell title="Aprovados / Prontos" accent="bg-emerald-500" count={ready.length}>
          {ready.length === 0 ? (
            <EmptyColumn label="Nada aprovado ou publicado ainda." />
          ) : (
            ready.map((article) => (
              <KanbanCard key={article.id} article={article} column="ready" />
            ))
          )}
        </ColumnShell>
      </div>
    </div>
  );
}
