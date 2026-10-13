"use client";

import { useState, type ComponentType, type SVGProps } from "react";
import { Calendar, FileCheck, LayoutGrid, Settings } from "lucide-react";
import type {
  BacklogQueueItem,
  BacklogStats,
  DraftArticleRecord,
  PipelineRun,
} from "@/lib/editorial/articleService";
import KanbanBoard from "./KanbanBoard";
import PublishedView from "./PublishedView";
import CalendarView from "./CalendarView";
import SettingsView from "./SettingsView";

export type EditorialTab = "kanban" | "publicados" | "calendario" | "config";

interface EditorialPanelClientProps {
  initialTab: EditorialTab;
  drafts: DraftArticleRecord[];
  inReview: DraftArticleRecord[];
  ready: DraftArticleRecord[];
  published: DraftArticleRecord[];
  pautas: BacklogQueueItem[];
  stats: BacklogStats | null;
  pipelineRuns: PipelineRun[];
}

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

interface TopicDef {
  id: EditorialTab;
  label: string;
  description: string;
  icon: IconComponent;
  badge?: number;
}

export default function EditorialPanelClient({
  initialTab,
  drafts,
  inReview,
  ready,
  published,
  pautas,
  stats,
  pipelineRuns,
}: EditorialPanelClientProps) {
  const [tab, setTab] = useState<EditorialTab>(initialTab);

  const openPautas = pautas.filter((p) => p.status === "PENDING").length;
  const pendingCount = drafts.length + inReview.length;

  const topics: TopicDef[] = [
    {
      id: "kanban",
      label: "Esteira",
      description: "Pautas → publicação",
      icon: LayoutGrid,
      badge: pendingCount + openPautas || undefined,
    },
    {
      id: "publicados",
      label: "Publicados",
      description: "Lista com filtros",
      icon: FileCheck,
      badge: published.length || undefined,
    },
    {
      id: "calendario",
      label: "Calendário",
      description: "Publicados por semana",
      icon: Calendar,
    },
    {
      id: "config",
      label: "Configurações",
      description: "Crons, limites e lote",
      icon: Settings,
    },
  ];

  const handleSelect = (next: EditorialTab) => {
    setTab(next);
    // Atualiza a URL para compartilhamento sem recarregar (opcional).
    if (typeof window !== "undefined" && window.history?.replaceState) {
      const url = new URL(window.location.href);
      url.searchParams.set("tab", next);
      window.history.replaceState(null, "", url.toString());
    }
  };

  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-0 lg:flex-row">
      {/* SIDEBAR */}
      <aside className="shrink-0 border-b border-stone-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:w-72 lg:border-b-0 lg:border-r">
        <div className="flex h-full flex-col p-4 lg:p-6">
          <div className="mb-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-100 px-2.5 py-1 text-[11px] font-semibold text-amber-900">
                <span className="h-2 w-2 animate-pulse rounded-full bg-amber-500" />
                Sandbox Editorial Protegido
              </span>
              <span className="inline-flex items-center rounded-full border border-stone-200 bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-600">
                noindex, nofollow
              </span>
            </div>
            <h1 className="mt-3 text-lg font-bold tracking-tight text-stone-900">
              Painel de Controle Editorial
            </h1>
            <p className="mt-1 text-xs leading-relaxed text-stone-500">
              Da lista de pautas abertas até a publicação. Aprovar uma pauta inicia a redação
              imediatamente (event-driven).
            </p>
          </div>

          <nav aria-label="Tópicos do painel" className="flex flex-row gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
            {topics.map((topic) => {
              const Icon = topic.icon;
              const active = tab === topic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => handleSelect(topic.id)}
                  aria-current={active ? "page" : undefined}
                  className={`group flex w-full min-w-[9rem] items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition lg:min-w-0 ${
                    active
                      ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-300 hover:bg-stone-50"
                  }`}
                >
                  <Icon
                    className={`h-5 w-5 shrink-0 ${active ? "text-white" : "text-stone-500 group-hover:text-stone-700"}`}
                    aria-hidden="true"
                  />
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-semibold">{topic.label}</span>
                      {typeof topic.badge === "number" ? (
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] font-bold ${
                            active ? "bg-white/20 text-white" : "bg-stone-200 text-stone-700"
                          }`}
                        >
                          {topic.badge}
                        </span>
                      ) : null}
                    </span>
                    <span
                      className={`block truncate text-[11px] ${active ? "text-stone-300" : "text-stone-400"}`}
                    >
                      {topic.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>

      {/* MAIN */}
      <section className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8">
        {tab === "kanban" ? (
          <KanbanBoard
            drafts={drafts}
            inReview={inReview}
            ready={ready}
            pautas={pautas}
          />
        ) : null}
        {tab === "publicados" ? <PublishedView published={published} /> : null}
        {tab === "calendario" ? (
          <CalendarView published={published} pipelineRuns={pipelineRuns} />
        ) : null}
        {tab === "config" ? <SettingsView stats={stats} /> : null}
      </section>
    </div>
  );
}
