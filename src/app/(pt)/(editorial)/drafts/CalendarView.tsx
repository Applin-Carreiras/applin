"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type {
  DraftArticleRecord,
  PipelineRun,
} from "@/lib/editorial/articleService";

interface CalendarViewProps {
  published: DraftArticleRecord[];
  pipelineRuns?: PipelineRun[];
}

const WEEKDAY_LABELS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

/** Retorna a segunda-feira (00:00) da semana que contém `date`. */
function startOfWeek(date: Date): Date {
  const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const day = d.getDay(); // 0 = domingo ... 6 = sábado
  const diff = day === 0 ? -6 : 1 - day; // volta até segunda
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

/** Chave local YYYY-MM-DD (evita deslocamento de fuso do toISOString). */
function dayKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDayKey(value?: string): string | null {
  if (!value) return null;
  const ts = Date.parse(value);
  if (Number.isNaN(ts)) return null;
  return dayKey(new Date(ts));
}

export default function CalendarView({ published, pipelineRuns }: CalendarViewProps) {
  const [weekStart, setWeekStart] = useState<Date>(() => startOfWeek(new Date()));

  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  // Agrupa publicados por dia (publishedAt com fallback updatedAt).
  const byDay = useMemo(() => {
    const map = new Map<string, DraftArticleRecord[]>();
    for (const item of published) {
      const key = parseDayKey(item.publishedAt) || parseDayKey(item.updatedAt);
      if (!key) continue;
      const bucket = map.get(key);
      if (bucket) bucket.push(item);
      else map.set(key, [item]);
    }
    return map;
  }, [published]);

  const todayKey = dayKey(new Date());
  const rangeLabel = useMemo(() => {
    const fmt = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "short" });
    return `${fmt.format(weekStart)} – ${fmt.format(addDays(weekStart, 6))}`;
  }, [weekStart]);

  const recentRuns = (pipelineRuns ?? []).slice(0, 6);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-stone-900">Calendário</h2>
          <p className="mt-1 text-sm text-stone-500">
            O que foi publicado ao longo da semana. Semana: <strong>{rangeLabel}</strong>.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setWeekStart((w) => addDays(w, -7))}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            Anterior
          </button>
          <button
            type="button"
            onClick={() => setWeekStart(startOfWeek(new Date()))}
            className="rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            Hoje
          </button>
          <button
            type="button"
            onClick={() => setWeekStart((w) => addDays(w, 7))}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-50"
          >
            Próxima
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </header>

      {/* Grade semanal */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-7">
        {days.map((day, idx) => {
          const key = dayKey(day);
          const items = byDay.get(key) ?? [];
          const isToday = key === todayKey;
          return (
            <div
              key={key}
              className={`flex min-h-[8rem] flex-col rounded-xl border p-2.5 ${
                isToday ? "border-amber-300 bg-amber-50" : "border-stone-200 bg-white"
              }`}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                  {WEEKDAY_LABELS[idx]} {day.getDate()}
                </span>
                {items.length > 0 ? (
                  <span className="rounded-full bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700">
                    {items.length}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-1.5">
                {items.length === 0 ? (
                  <span className="text-[11px] text-stone-300">—</span>
                ) : (
                  items.map((item) => (
                    <span
                      key={item.id || item.slug}
                      title={item.title}
                      className="line-clamp-2 rounded bg-stone-50 px-1.5 py-1 text-[11px] leading-snug text-stone-700"
                    >
                      {item.title}
                    </span>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Atividade recente do pipeline (opcional) */}
      {recentRuns.length > 0 ? (
        <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-bold text-stone-800">Atividade recente do pipeline</h3>
          <ul className="mt-2 flex flex-col gap-1.5">
            {recentRuns.map((runItem, i) => (
              <li
                key={runItem.id || i}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-stone-50 px-3 py-1.5 text-[11px] text-stone-600"
              >
                <span className="font-semibold text-stone-700">
                  {runItem.pipelineType || "pipeline"}
                </span>
                <span>{runItem.status || "—"}</span>
                {typeof runItem.itemsProcessed === "number" ? (
                  <span>{runItem.itemsProcessed} itens</span>
                ) : null}
                <span className="text-stone-400">
                  {runItem.finishedAt || runItem.createdAt
                    ? new Intl.DateTimeFormat("pt-BR", {
                        dateStyle: "short",
                        timeStyle: "short",
                      }).format(new Date(runItem.finishedAt || runItem.createdAt || Date.now()))
                    : ""}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
