"use client";

import { useState, useTransition } from "react";
import { AlertCircle, Info, Loader2, Zap } from "lucide-react";
import type { BacklogStats } from "@/lib/editorial/articleService";
import { triggerDraftBatchAction } from "./actions";

interface SettingsViewProps {
  stats: BacklogStats | null;
}

interface ConfigKnob {
  name: string;
  description: string;
}

/**
 * Documentação (não é estado ao vivo): estes valores vivem no ambiente do
 * backend gb e NÃO são lidos em tempo real por este painel.
 */
const CONFIG_KNOBS: ConfigKnob[] = [
  {
    name: "EDITORIAL_CRON_ENABLED",
    description: "Liga/desliga globalmente as crons editoriais (rede de segurança).",
  },
  {
    name: "EDITORIAL_DRAFT_CRON_ENABLED",
    description: "Habilita a cron de geração de rascunhos (fallback do fluxo event-driven).",
  },
  {
    name: "EDITORIAL_NEWS_CRON_ENABLED",
    description: "Habilita a cron específica de notícias.",
  },
  {
    name: "EDITORIAL_DECAY_CRON_ENABLED",
    description: "Habilita a cron de reavaliação/decay de conteúdo evergreen.",
  },
  {
    name: "EDITORIAL_DAILY_GENERATION_LIMIT",
    description: "Teto diário de artigos gerados automaticamente.",
  },
  {
    name: "EDITORIAL_DRAFT_BATCH_SIZE",
    description: "Quantidade de rascunhos processados por lote da cron de drafts.",
  },
  {
    name: "EDITORIAL_NEWS_CRON_BATCH_SIZE",
    description: "Tamanho do lote da cron de notícias.",
  },
  {
    name: "EDITORIAL_EVERGREEN_CRON_BATCH_SIZE",
    description: "Tamanho do lote da cron de evergreen.",
  },
  {
    name: "EDITORIAL_NEWS_AUTOPUBLISH_ENABLED",
    description: "Permite publicar notícias automaticamente sem revisão manual.",
  },
  {
    name: "EDITORIAL_NEWS_AUTOPUBLISH_MIN_SCORE",
    description: "Pontuação mínima de qualidade para autopublicar uma notícia.",
  },
];

function StatCard({ label, value, accent }: { label: string; value: number; accent: string }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-3 text-center shadow-sm">
      <span className={`block text-2xl font-bold ${accent}`}>{value}</span>
      <span className="text-[11px] font-medium text-stone-500">{label}</span>
    </div>
  );
}

export default function SettingsView({ stats }: SettingsViewProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleTrigger = () => {
    setError(null);
    setSuccess(null);
    startTransition(async () => {
      try {
        const res = await triggerDraftBatchAction();
        if (res.success) {
          setSuccess("Lote disparado. Novos rascunhos aparecerão na Esteira em instantes.");
        } else {
          setError(res.error || "Falha ao disparar o lote.");
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : "Erro inesperado.");
      }
    });
  };

  return (
    <div className="space-y-8">
      <header>
        <h2 className="text-xl font-bold tracking-tight text-stone-900">Configurações</h2>
        <p className="mt-1 text-sm text-stone-500">
          Chaves de acionamento das crons e limites, além do estado ao vivo do backlog.
        </p>
      </header>

      {/* Bloco A — Documentação */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500">
          Configuração de crons e limites (documentação)
        </h3>
        <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 p-3 text-xs leading-relaxed text-sky-900">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <p>
            Estes valores vivem no ambiente do backend e <strong>NÃO são lidos em tempo real por
            este painel (documentação)</strong>. A redação é event-driven: aprovar uma pauta já
            dispara o agente; as crons abaixo são apenas rede de segurança.
          </p>
        </div>
        <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
          <table className="w-full text-left text-xs">
            <thead className="bg-stone-50 text-stone-500">
              <tr>
                <th className="px-4 py-2 font-semibold">Variável de ambiente</th>
                <th className="px-4 py-2 font-semibold">O que controla</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {CONFIG_KNOBS.map((knob) => (
                <tr key={knob.name} className="align-top">
                  <td className="whitespace-nowrap px-4 py-2 font-mono font-semibold text-stone-800">
                    {knob.name}
                  </td>
                  <td className="px-4 py-2 text-stone-600">{knob.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-[11px] italic text-stone-400">
          Editar os limites de cron em tempo de execução é uma melhoria futura que exigirá um novo
          endpoint no backend (fora do escopo do MVP).
        </p>
      </section>

      {/* Bloco B — Estado ao vivo + ações */}
      <section className="space-y-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-stone-500">
          Estado ao vivo + ações
        </h3>

        {stats ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            <StatCard label="Total" value={stats.total} accent="text-stone-900" />
            <StatCard label="Pendentes" value={stats.pending} accent="text-amber-600" />
            <StatCard label="Aprovadas" value={stats.approved} accent="text-emerald-600" />
            <StatCard label="Processando" value={stats.processing} accent="text-sky-600" />
            <StatCard label="Em rascunho" value={stats.drafted} accent="text-indigo-600" />
            <StatCard label="Concluídas" value={stats.completed} accent="text-emerald-700" />
            <StatCard label="Publicadas" value={stats.published} accent="text-emerald-800" />
            <StatCard label="Rejeitadas" value={stats.rejected} accent="text-stone-500" />
            <StatCard label="Falhas" value={stats.failed} accent="text-red-600" />
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-6 text-center text-xs text-stone-500 shadow-sm">
            Estatísticas do backlog indisponíveis no momento.
          </div>
        )}

        <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h4 className="text-sm font-bold text-stone-800">Disparar lote agora</h4>
              <p className="mt-0.5 text-xs text-stone-500">
                Aciona manualmente a geração de um novo lote de rascunhos (única escrita ao vivo
                desta aba).
              </p>
            </div>
            <button
              type="button"
              onClick={handleTrigger}
              disabled={isPending}
              className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-stone-800 disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Zap className="h-4 w-4" />
              )}
              {isPending ? "Disparando..." : "Disparar lote agora"}
            </button>
          </div>

          {success ? (
            <p className="mt-3 inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-1 text-[11px] font-medium text-emerald-700">
              {success}
            </p>
          ) : null}
          {error ? (
            <p className="mt-3 inline-flex items-center gap-1 rounded bg-red-50 px-2 py-1 text-[11px] font-medium text-red-700">
              <AlertCircle className="h-3 w-3" />
              {error}
            </p>
          ) : null}
        </div>
      </section>
    </div>
  );
}
