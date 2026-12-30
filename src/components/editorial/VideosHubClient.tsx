"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Search, X } from "lucide-react";
import {
  classifyVideoCluster,
  cleanVideoDisplayTitle,
  groupVideosByCluster,
  type EditorialVideoItem,
  type VideoClusterId,
} from "@/lib/editorial/videos";
import ShortsCarouselSection, { ShortVideoCard } from "./ShortsCarouselSection";

const ShortsLightboxModal = dynamic(() => import("./ShortsLightboxModal"), {
  ssr: false,
});

interface VideosHubClientProps {
  videos: readonly EditorialVideoItem[];
}

interface ActiveModalState {
  shorts: readonly EditorialVideoItem[];
  index: number;
}

export default function VideosHubClient({ videos }: VideosHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCluster, setSelectedCluster] = useState<VideoClusterId | "todos">("todos");
  const [modalState, setModalState] = useState<ActiveModalState | null>(null);

  const allShorts = useMemo(() => videos.filter((v) => v.isShort), [videos]);
  const groupedClusters = useMemo(() => groupVideosByCluster(allShorts), [allShorts]);

  const trimmedSearch = searchTerm.trim().toLowerCase();
  const isFilteredView = Boolean(trimmedSearch) || selectedCluster !== "todos";

  const filteredVideos = useMemo(() => {
    return allShorts.filter((video) => {
      if (selectedCluster !== "todos" && classifyVideoCluster(video) !== selectedCluster) {
        return false;
      }
      if (!trimmedSearch) return true;
      const cleanTitle = cleanVideoDisplayTitle(video.title).toLowerCase();
      return (
        cleanTitle.includes(trimmedSearch) ||
        video.title.toLowerCase().includes(trimmedSearch) ||
        video.description.toLowerCase().includes(trimmedSearch)
      );
    });
  }, [allShorts, selectedCluster, trimmedSearch]);

  if (allShorts.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <h2 className="font-heading text-2xl font-bold text-slate-900">
          Novos vídeos em preparação
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base leading-relaxed text-slate-600">
          Estamos sincronizando os vídeos mais recentes do canal Applin
          Carreiras no YouTube.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8 sm:space-y-10">
      {/* ─── Campo de Busca + Chips de Filtro Temático ─── */}
      <div className="space-y-4">
        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar vídeo por tema ou palavra-chave (ex: currículo, WhatsApp, 50+, autônomo)..."
            aria-label="Buscar vídeo"
            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-10 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
          />
          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Chips de filtro rápido (WCAG alvo >= 40px) */}
        <div
          role="tablist"
          aria-label="Filtrar vídeos por tema"
          className="flex items-center gap-2 overflow-x-auto pb-1 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={selectedCluster === "todos"}
            onClick={() => setSelectedCluster("todos")}
            className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              selectedCluster === "todos"
                ? "bg-[#0A2540] text-white shadow-xs"
                : "border border-slate-200 bg-white text-slate-700 hover:border-[#0A2540]/40 hover:text-[#0A2540]"
            }`}
          >
            <span>Todos</span>
            <span
              className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                selectedCluster === "todos"
                  ? "bg-white/15 text-white"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {allShorts.length}
            </span>
          </button>

          {groupedClusters.map(({ cluster, videos: clusterVideos }) => {
            const isActive = selectedCluster === cluster.id;
            return (
              <button
                key={cluster.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedCluster(cluster.id)}
                className={`inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs sm:text-sm font-semibold transition-colors ${
                  isActive
                    ? "bg-[#0A2540] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:border-[#0A2540]/40 hover:text-[#0A2540]"
                }`}
              >
                <span>{cluster.title}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-bold ${
                    isActive
                      ? "bg-white/15 text-white"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {clusterVideos.length}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ─── Conteúdo: Prateleiras por Cluster (padrão) ou Grade (busca/filtro) ─── */}
      {isFilteredView ? (
        filteredVideos.length > 0 ? (
          <section aria-label="Resultados de vídeos">
            <div className="mb-4 flex items-center justify-between gap-3">
              <p className="text-sm text-slate-600">
                Exibindo{" "}
                <strong className="font-semibold text-slate-900">
                  {filteredVideos.length}
                </strong>{" "}
                {filteredVideos.length === 1 ? "vídeo curto" : "vídeos curtos"}
                {trimmedSearch ? ` para "${searchTerm.trim()}"` : ""}
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCluster("todos");
                }}
                className="cursor-pointer text-xs sm:text-sm font-semibold text-[#BA2221] hover:underline"
              >
                Limpar filtros
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-x-4 gap-y-6">
              {filteredVideos.map((short, idx) => (
                <ShortVideoCard
                  key={short.youtubeId}
                  short={short}
                  onOpen={() => setModalState({ shorts: filteredVideos, index: idx })}
                  showClusterLabel={selectedCluster === "todos"}
                />
              ))}
            </div>
          </section>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-600 shadow-2xs">
            <p>Nenhum vídeo encontrado para &quot;{searchTerm.trim()}&quot;.</p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm("");
                setSelectedCluster("todos");
              }}
              className="mt-3 cursor-pointer text-sm font-semibold text-[#BA2221] hover:underline"
            >
              Ver todos os vídeos
            </button>
          </div>
        )
      ) : (
        <div className="space-y-10 sm:space-y-12">
          {/* 1. Prateleira principal: Mais recentes */}
          <ShortsCarouselSection
            title="Mais recentes"
            description="Dicas rápidas e diretas ao ponto do canal Applin Carreiras."
            shorts={allShorts}
            onOpenShort={(index) => setModalState({ shorts: allShorts, index })}
            showClusterLabel
          />

          {/* 2. Prateleiras temáticas por cluster */}
          {groupedClusters
            .filter(({ videos: clusterVideos }) => clusterVideos.length >= 2)
            .map(({ cluster, videos: clusterVideos }) => (
              <div
                key={cluster.id}
                className="border-t border-slate-200/80 pt-8"
              >
                <ShortsCarouselSection
                  title={cluster.title}
                  description={cluster.description}
                  shorts={clusterVideos}
                  onOpenShort={(index) =>
                    setModalState({ shorts: clusterVideos, index })
                  }
                  showClusterLabel={false}
                />
              </div>
            ))}
        </div>
      )}

      {/* ─── Modal Fullscreen Estilo Stories para Shorts ─── */}
      {modalState !== null && (
        <ShortsLightboxModal
          shorts={modalState.shorts}
          activeIndex={modalState.index}
          onClose={() => setModalState(null)}
          onChangeIndex={(idx) =>
            setModalState((prev) => (prev ? { ...prev, index: idx } : null))
          }
        />
      )}
    </div>
  );
}
