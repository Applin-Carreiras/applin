"use client";

import { useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Pause, Play, Search, X } from "lucide-react";
import { useGlobalPodcast, type GlobalPodcastEpisode } from "@/components/editorial/GlobalPodcastProvider";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import {
  getEditorialSectionLabel,
  groupItemsByEditorialSection,
  resolveHubItemSection,
} from "@/lib/editorial/hubClusters";
import type { EditorialSection } from "@/lib/editorial/taxonomy";

export interface PodcastHubEpisodeItem extends GlobalPodcastEpisode {
  description: string;
  publishedAt: string;
  episodeNumber: string;
  coverImage: string;
  categoryLabel: string;
  section?: EditorialSection;
}

interface PodcastHubClientProps {
  episodes: readonly PodcastHubEpisodeItem[];
}

type ResolvedPodcastEpisode = PodcastHubEpisodeItem & {
  resolvedSection: EditorialSection;
};

function PodcastEpisodeCard({
  episode,
  showSectionLabel = true,
  includeAnchorId = false,
  className = "",
}: {
  episode: ResolvedPodcastEpisode;
  showSectionLabel?: boolean;
  includeAnchorId?: boolean;
  className?: string;
}) {
  const globalPodcast = useGlobalPodcast();
  const isCurrentPlaying =
    Boolean(globalPodcast?.isPlaying) && episode.slug === globalPodcast?.activeEpisode?.slug;
  const guideHref = `/blog/${episode.slug}`;
  const podcastHref = `${guideHref}#podcast`;
  const formattedDate = formatEditorialDate(episode.publishedAt, "long");
  const sectionLabel = getEditorialSectionLabel(episode.resolvedSection);

  return (
    <article
      id={includeAnchorId ? episode.slug : undefined}
      className={`group flex flex-col rounded-xl transition-colors ${
        isCurrentPlaying ? "bg-red-50/70 dark:bg-red-950/20 p-2 -m-2" : ""
      } ${className}`}
    >
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0A2540] shadow-xs">
        <Link
          href={podcastHref}
          aria-label={episode.title}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#BA2221]"
        >
          <Image
            src={episode.coverImage}
            alt=""
            fill
            sizes="(min-width: 1024px) 320px, (min-width: 640px) 288px, 85vw"
            loading="lazy"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        </Link>

        <span className="pointer-events-none absolute left-2.5 top-2.5 rounded bg-black/75 px-2 py-0.5 text-xs font-semibold text-white">
          {episode.durationLabel}
        </span>

        {episode.audioUrl && (
          <button
            type="button"
            onClick={() => globalPodcast?.playEpisode(episode)}
            aria-label={isCurrentPlaying ? `Pausar ${episode.title}` : `Ouvir ${episode.title}`}
            className={`absolute bottom-2.5 left-2.5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs sm:text-sm font-bold shadow-md transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
              isCurrentPlaying
                ? "bg-[#BA2221] text-white hover:bg-[#9d1a19]"
                : "bg-white text-[#0A2540] hover:bg-slate-100"
            }`}
          >
            {isCurrentPlaying ? (
              <Pause className="size-3.5 fill-current" aria-hidden="true" />
            ) : (
              <Play className="size-3.5 fill-current text-[#BA2221]" aria-hidden="true" />
            )}
            <span>{isCurrentPlaying ? "Pausar" : "Ouvir"}</span>
          </button>
        )}
      </div>

      <div className="mt-3 flex flex-1 flex-col justify-between px-0.5">
        <div>
          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs text-slate-600 dark:text-zinc-400">
            <span className="font-bold text-[#9d1a19] dark:text-red-400">
              {episode.episodeNumber}
            </span>
            {showSectionLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-semibold uppercase tracking-wider text-[11px] text-[#0A2540] dark:text-zinc-200">
                  {sectionLabel}
                </span>
              </>
            )}
            {formattedDate && (
              <>
                <span aria-hidden="true">·</span>
                <time dateTime={episode.publishedAt}>{formattedDate}</time>
              </>
            )}
          </div>

          <h3 className="mt-1.5 font-heading text-base sm:text-lg font-bold leading-snug text-[#0A2540] dark:text-zinc-100 line-clamp-2">
            <Link
              href={podcastHref}
              className="hover:text-[#BA2221] dark:hover:text-red-400 hover:underline transition-colors"
            >
              {episode.title}
            </Link>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-600 dark:text-zinc-400">
            {episode.description}
          </p>
        </div>

        <div className="mt-2.5">
          <Link
            href={guideHref}
            className="inline-flex min-h-[40px] items-center gap-1 text-sm font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#BA2221] dark:hover:text-red-400 hover:underline transition-colors"
          >
            <span>Ler guia completo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}

function PodcastCarouselShelf({
  title,
  description,
  episodes,
  showSectionLabel = true,
  includeAnchorIds = false,
}: {
  title: string;
  description?: string;
  episodes: readonly ResolvedPodcastEpisode[];
  showSectionLabel?: boolean;
  includeAnchorIds?: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);

  if (episodes.length === 0) return null;

  const scrollBy = (direction: "prev" | "next") => {
    if (!scrollRef.current) return;
    scrollRef.current.scrollBy({
      left: direction === "next" ? 420 : -420,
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
            aria-label={`Episódios anteriores de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => scrollBy("next")}
            aria-label={`Próximos episódios de ${title}`}
            className="hidden sm:flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-slate-700 dark:text-zinc-200 transition hover:bg-slate-100 dark:hover:bg-zinc-800"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div
        ref={scrollRef}
        className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
      >
        {episodes.map((ep) => (
          <PodcastEpisodeCard
            key={ep.slug}
            episode={ep}
            showSectionLabel={showSectionLabel}
            includeAnchorId={includeAnchorIds}
            className="w-[276px] sm:w-[316px] shrink-0 snap-start"
          />
        ))}
      </div>
    </section>
  );
}

export default function PodcastHubClient({ episodes }: PodcastHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSection, setSelectedSection] = useState<EditorialSection | "todos">("todos");

  const resolvedEpisodes = useMemo<ResolvedPodcastEpisode[]>(
    () =>
      episodes.map((ep) => ({
        ...ep,
        resolvedSection:
          ep.section ??
          resolveHubItemSection({
            slug: ep.slug,
            category: ep.categoryLabel,
            title: ep.title,
            description: ep.description,
          }),
      })),
    [episodes],
  );

  const groupedSections = useMemo(
    () => groupItemsByEditorialSection(resolvedEpisodes, (ep) => ep.resolvedSection),
    [resolvedEpisodes],
  );

  const trimmedSearch = searchTerm.trim().toLowerCase();
  const isFilteredView = Boolean(trimmedSearch) || selectedSection !== "todos";

  const filteredEpisodes = useMemo(() => {
    return resolvedEpisodes.filter((ep) => {
      if (selectedSection !== "todos" && ep.resolvedSection !== selectedSection) {
        return false;
      }
      if (!trimmedSearch) return true;
      const sectionLabel = getEditorialSectionLabel(ep.resolvedSection).toLowerCase();
      return (
        ep.title.toLowerCase().includes(trimmedSearch) ||
        ep.description.toLowerCase().includes(trimmedSearch) ||
        ep.categoryLabel.toLowerCase().includes(trimmedSearch) ||
        sectionLabel.includes(trimmedSearch)
      );
    });
  }, [resolvedEpisodes, selectedSection, trimmedSearch]);

  if (episodes.length === 0) {
    return null;
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ─── Campo de Busca + Chips de Filtro Temático (Padrão /videos) ─── */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar episódio por profissão ou tema (ex: currículo, WhatsApp, 50+, MEI)..."
            aria-label="Buscar episódio do podcast"
            className="min-h-12 w-full rounded-xl border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 py-3 pr-10 pl-11 text-base text-slate-900 dark:text-zinc-100 placeholder:text-slate-500 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <div
          role="tablist"
          aria-label="Filtrar episódios por tema"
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
              {resolvedEpisodes.length}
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
        filteredEpisodes.length > 0 ? (
          <section aria-label="Episódios filtrados">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600 dark:text-zinc-400">
                Exibindo{" "}
                <strong className="font-semibold text-slate-900 dark:text-zinc-100">
                  {filteredEpisodes.length}
                </strong>{" "}
                {filteredEpisodes.length === 1 ? "episódio" : "episódios"}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEpisodes.map((ep) => (
                <PodcastEpisodeCard
                  key={ep.slug}
                  episode={ep}
                  showSectionLabel={selectedSection === "todos"}
                  includeAnchorId
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-12 text-center text-sm text-slate-500 dark:text-zinc-400 shadow-2xs">
            <p>Nenhum episódio encontrado para &quot;{searchTerm.trim()}&quot;.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedSection("todos");
              }}
              className="mt-3 cursor-pointer text-sm font-semibold text-[#BA2221] hover:underline"
            >
              Ver todos os episódios
            </button>
          </div>
        )
      ) : (
        <div className="space-y-10 sm:space-y-12">
          <PodcastCarouselShelf
            title="Mais recentes"
            description="Os episódios mais novos do Applin Lê para ouvir direto no navegador."
            episodes={resolvedEpisodes}
            showSectionLabel
            includeAnchorIds
          />

          {groupedSections
            .filter(({ items }) => items.length >= 2)
            .map(({ section, items }) => (
              <div
                key={section.slug}
                className="border-t border-slate-200/80 dark:border-zinc-800 pt-8"
              >
                <PodcastCarouselShelf
                  title={section.label}
                  description={section.description}
                  episodes={items}
                  showSectionLabel={false}
                />
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
