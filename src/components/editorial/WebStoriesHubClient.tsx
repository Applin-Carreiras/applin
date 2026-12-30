"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import {
  getEditorialSectionLabel,
  groupItemsByEditorialSection,
  resolveHubItemSection,
} from "@/lib/editorial/hubClusters";
import type { EditorialSection } from "@/lib/editorial/taxonomy";

export interface WebStoryHubItem extends WebStoryRecord {
  section?: EditorialSection;
}

interface WebStoriesHubClientProps {
  stories: readonly WebStoryHubItem[];
}

function WebStoryCard({
  story,
  section,
  showSectionLabel = true,
  className = "",
}: {
  story: WebStoryHubItem;
  section: EditorialSection;
  showSectionLabel?: boolean;
  className?: string;
}) {
  const storyDateIso = story.publishedAt || story.updatedAt;
  const formattedDate = formatEditorialDate(storyDateIso, "short");
  const sectionLabel = getEditorialSectionLabel(section);

  return (
    <a
      href={`/web-stories/${story.slug}`}
      className={`group flex flex-col rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA2221] focus-visible:ring-offset-2 ${className}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-xl bg-zinc-100 dark:bg-zinc-900 shadow-xs">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={story.posterPortraitUrl}
          alt={story.title}
          width={300}
          height={400}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-103"
        />
        <div
          className="pointer-events-none absolute inset-x-2.5 top-2.5 flex gap-1"
          aria-hidden="true"
        >
          <span className="h-0.5 flex-1 rounded-full bg-white/90 shadow-2xs" />
          <span className="h-0.5 flex-1 rounded-full bg-white/45" />
          <span className="h-0.5 flex-1 rounded-full bg-white/45" />
        </div>
      </div>

      <div className="mt-2.5 space-y-1 px-0.5">
        {(showSectionLabel || formattedDate) && (
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] leading-tight">
            {showSectionLabel && (
              <span className="font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                {sectionLabel}
              </span>
            )}
            {showSectionLabel && formattedDate && (
              <span className="text-zinc-400 dark:text-zinc-500" aria-hidden="true">
                ·
              </span>
            )}
            {formattedDate && (
              <time
                dateTime={storyDateIso}
                className="font-medium text-zinc-500 dark:text-zinc-400"
              >
                {formattedDate}
              </time>
            )}
          </div>
        )}
        <h3 className="font-sans text-sm sm:text-[15px] font-semibold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-3 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
          {story.title}
        </h3>
      </div>
    </a>
  );
}

function WebStoriesCarouselShelf({
  title,
  description,
  stories,
  showSectionLabel = true,
}: {
  title: string;
  description?: string;
  stories: readonly (WebStoryHubItem & { resolvedSection: EditorialSection })[];
  showSectionLabel?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (stories.length === 0) return null;

  const scrollBy = (direction: "prev" | "next") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "next" ? 380 : -380,
      behavior: "smooth",
    });
  };

  return (
    <section aria-label={title}>
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-zinc-50">
            {title}
          </h2>
          {description && (
            <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
              {description}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => scrollBy("prev")}
            aria-label={`Stories anteriores de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy("next")}
            aria-label={`Próximos stories de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {stories.map((story) => (
          <WebStoryCard
            key={story.slug}
            story={story}
            section={story.resolvedSection}
            showSectionLabel={showSectionLabel}
            className="w-[172px] sm:w-[205px] shrink-0 snap-start"
          />
        ))}
      </div>
    </section>
  );
}

export default function WebStoriesHubClient({
  stories,
}: WebStoriesHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState<EditorialSection | "todos">("todos");

  const resolvedStories = useMemo(
    () =>
      stories.map((story) => ({
        ...story,
        resolvedSection:
          story.section ??
          resolveHubItemSection({
            slug: story.slug,
            sourceSlug: story.sourceSlug,
            category: story.category,
            title: story.title,
            description: story.description,
            tags: story.tags,
          }),
      })),
    [stories],
  );

  const groupedSections = useMemo(
    () => groupItemsByEditorialSection(resolvedStories, (story) => story.resolvedSection),
    [resolvedStories],
  );

  const trimmedSearch = searchTerm.trim().toLowerCase();
  const isFilteredView = Boolean(trimmedSearch) || selectedSection !== "todos";

  const filteredStories = useMemo(() => {
    return resolvedStories.filter((story) => {
      if (selectedSection !== "todos" && story.resolvedSection !== selectedSection) {
        return false;
      }
      if (!trimmedSearch) return true;
      const sectionLabel = getEditorialSectionLabel(story.resolvedSection).toLowerCase();
      return (
        story.title.toLowerCase().includes(trimmedSearch) ||
        story.description.toLowerCase().includes(trimmedSearch) ||
        story.category.toLowerCase().includes(trimmedSearch) ||
        sectionLabel.includes(trimmedSearch)
      );
    });
  }, [resolvedStories, selectedSection, trimmedSearch]);

  if (stories.length === 0) {
    return (
      <section className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center shadow-2xs">
        <h2 className="font-heading text-2xl font-bold text-zinc-900 dark:text-zinc-50">
          Novos Web Stories em preparação
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          Nossa redação está preparando os próximos resumos visuais sobre
          regras trabalhistas e benefícios. Enquanto isso, explore as notícias e
          guias completos.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Link
            href="/noticias"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0A2540] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#061526]"
          >
            Ver últimas notícias
          </Link>
          <Link
            href="/ferramentas"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-zinc-300 dark:border-zinc-700 px-5 py-2.5 text-sm font-bold text-zinc-900 dark:text-zinc-100 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
          >
            Ferramentas gratuitas
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ─── Campo de Busca + Chips de Filtro Temático (Padrão /videos) ─── */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-zinc-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar story por tema ou palavra-chave (ex: PIS/PASEP, salário mínimo, CAGED, currículo)..."
            aria-label="Buscar Web Story"
            className="w-full rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 pl-11 pr-10 py-3 text-sm text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 shadow-2xs focus:border-[#0A2540] dark:focus:border-sky-400 focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filtrar Web Stories por tema"
          className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedSection === "todos"}
            onClick={() => setSelectedSection("todos")}
            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              selectedSection === "todos"
                ? "bg-[#0A2540] text-white shadow-xs"
                : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-[#0A2540]/40 hover:text-[#0A2540]"
            }`}
          >
            <span>Todos</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                selectedSection === "todos"
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
              }`}
            >
              {resolvedStories.length}
            </span>
          </button>

          {groupedSections.map(({ section, items }) => {
            const isActive = selectedSection === section.slug;
            return (
              <button
                key={section.slug}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedSection(section.slug)}
                className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#0A2540] text-white shadow-xs"
                    : "border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 hover:border-[#0A2540]/40 hover:text-[#0A2540]"
                }`}
              >
                <span>{section.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300"
                  }`}
                >
                  {items.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Conteúdo: Prateleiras por Pilar (padrão) ou Grade (busca/filtro) ─── */}
      {isFilteredView ? (
        filteredStories.length > 0 ? (
          <section aria-label="Web Stories filtrados">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                Exibindo{" "}
                <strong className="font-semibold text-slate-900 dark:text-zinc-100">
                  {filteredStories.length}
                </strong>{" "}
                {filteredStories.length === 1 ? "Web Story" : "Web Stories"}
                {trimmedSearch ? ` para "${searchTerm.trim()}"` : ""}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedSection("todos");
                }}
                className="cursor-pointer text-xs sm:text-sm font-semibold text-[#BA2221] hover:underline"
              >
                Limpar filtros
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredStories.map((story) => (
                <WebStoryCard
                  key={story.slug}
                  story={story}
                  section={story.resolvedSection}
                  showSectionLabel={selectedSection === "todos"}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center text-sm text-zinc-500 dark:text-zinc-400 shadow-2xs">
            <p>Nenhum Web Story encontrado para &quot;{searchTerm.trim()}&quot;.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedSection("todos");
              }}
              className="mt-3 cursor-pointer text-sm font-semibold text-[#BA2221] hover:underline"
            >
              Ver todos os Web Stories
            </button>
          </div>
        )
      ) : (
        <div className="space-y-10 sm:space-y-12">
          <WebStoriesCarouselShelf
            title="Mais recentes"
            description="Resumos visuais rápidos sobre carreira, benefícios e mercado de trabalho."
            stories={resolvedStories}
            showSectionLabel
          />

          {groupedSections
            .filter(({ items }) => items.length >= 2)
            .map(({ section, items }) => (
              <div
                key={section.slug}
                className="border-t border-slate-200/80 dark:border-zinc-800 pt-8"
              >
                <WebStoriesCarouselShelf
                  title={section.label}
                  description={section.description}
                  stories={items}
                  showSectionLabel={false}
                />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
