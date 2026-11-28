"use client";

import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Play, Search, ExternalLink, BookOpen } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";

interface VideosHubClientProps {
  videos: readonly EditorialVideoItem[];
}

type VideoTab = "all" | "long" | "shorts";

export default function VideosHubClient({ videos }: VideosHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState<VideoTab>("all");
  const [selectedId, setSelectedId] = useState<string>(
    videos[0]?.youtubeId ?? "",
  );
  const [isPlaying, setIsPlaying] = useState(false);
  const playerRef = useRef<HTMLDivElement | null>(null);

  const selectedVideo = useMemo(
    () => videos.find((v) => v.youtubeId === selectedId) ?? videos[0],
    [videos, selectedId],
  );

  const longCount = useMemo(
    () => videos.filter((v) => !v.isShort).length,
    [videos],
  );
  const shortsCount = useMemo(
    () => videos.filter((v) => v.isShort).length,
    [videos],
  );

  const filteredVideos = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    return videos.filter((video) => {
      if (activeTab === "long" && video.isShort) return false;
      if (activeTab === "shorts" && !video.isShort) return false;
      if (!term) return true;
      return (
        video.title.toLowerCase().includes(term) ||
        video.description.toLowerCase().includes(term)
      );
    });
  }, [videos, activeTab, searchTerm]);

  const handleSelectVideo = (youtubeId: string) => {
    setSelectedId(youtubeId);
    setIsPlaying(true);
    playerRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  if (videos.length === 0) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-2xs">
        <h2 className="font-serif text-2xl font-bold text-slate-900">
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
    <div className="space-y-8">
      {/* ─── Player em Destaque (Lite Facade — CLS = 0, Zero JS do YouTube até o clique) ─── */}
      {selectedVideo && (
        <section
          ref={playerRef}
          aria-label={`Vídeo em destaque: ${selectedVideo.title}`}
          className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 relative aspect-video w-full overflow-hidden rounded-xl bg-[#0A2540]">
              {isPlaying ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${selectedVideo.youtubeId}?autoplay=1&rel=0`}
                  title={selectedVideo.title}
                  className="absolute inset-0 h-full w-full border-0"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`Assistir ao vídeo: ${selectedVideo.title}`}
                  className="group relative h-full w-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#BA2221]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selectedVideo.thumbnailUrl}
                    alt={selectedVideo.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#061526]/85 via-[#0A2540]/25 to-transparent" />
                  <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#BA2221] text-white shadow-xl transition-transform group-hover:scale-110">
                    <Play className="h-7 w-7 fill-current ml-0.5" aria-hidden="true" />
                  </span>
                  <span className="absolute bottom-3 right-3 rounded bg-black/80 px-2 py-0.5 text-xs font-semibold text-white">
                    {selectedVideo.durationLabel}
                  </span>
                </button>
              )}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-block rounded bg-[#0A2540] px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  {selectedVideo.isShort ? "YouTube Shorts" : "Vídeo em Destaque"}
                </span>
                <h2 className="mt-3 font-serif text-xl sm:text-2xl font-bold leading-snug text-slate-900">
                  {selectedVideo.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 line-clamp-3">
                  {selectedVideo.description}
                </p>
              </div>

              <div className="flex flex-wrap gap-3 pt-2">
                {selectedVideo.articleSlug && (
                  <Link
                    href={`/blog/${selectedVideo.articleSlug}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0A2540] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#061526]"
                  >
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    Ler guia completo
                  </Link>
                )}
                <a
                  href={selectedVideo.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-100"
                >
                  Abrir no YouTube
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ─── Filtros + Busca (Padrão /noticias e /podcasts) ─── */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "all"
                ? "bg-[#0A2540] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Todos ({videos.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("long")}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              activeTab === "long"
                ? "bg-[#0A2540] text-white"
                : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
            }`}
          >
            Vídeos Longos ({longCount})
          </button>
          {shortsCount > 0 && (
            <button
              type="button"
              onClick={() => setActiveTab("shorts")}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeTab === "shorts"
                  ? "bg-[#0A2540] text-white"
                  : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
              }`}
            >
              Shorts ({shortsCount})
            </button>
          )}
        </div>

        <div className="relative">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar vídeo por tema ou palavra-chave (ex: currículo, WhatsApp, 50+, porteiro)..."
            aria-label="Buscar vídeo"
            className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
          />
        </div>
      </div>

      {/* ─── Grade Simétrica 4 Colunas ─── */}
      <section
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        aria-label="Vídeos do canal Applin Carreiras"
      >
        {filteredVideos.map((video) => {
          const isCurrent = video.youtubeId === selectedVideo?.youtubeId;
          return (
            <button
              key={video.youtubeId}
              type="button"
              onClick={() => handleSelectVideo(video.youtubeId)}
              className={`group flex flex-col overflow-hidden rounded-xl border bg-white text-left shadow-2xs transition-all hover:-translate-y-0.5 ${
                isCurrent
                  ? "border-[#BA2221] ring-2 ring-[#BA2221]/20"
                  : "border-slate-200"
              }`}
            >
              <div className="relative aspect-video w-full overflow-hidden bg-[#0A2540]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={video.thumbnailUrl}
                  alt={video.title}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <span className="absolute bottom-2 right-2 rounded bg-black/80 px-2 py-0.5 text-[11px] font-semibold text-white">
                  {video.durationLabel}
                </span>
              </div>
              <div className="flex flex-1 flex-col justify-between p-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#BA2221]">
                    {video.isShort ? "Shorts" : video.audioPersona}
                  </span>
                  <h3 className="mt-1 font-serif text-base font-bold leading-snug text-slate-900 line-clamp-2 group-hover:text-[#0A2540]">
                    {video.title}
                  </h3>
                </div>
                <span className="mt-3 text-xs font-semibold text-[#0A2540]">
                  {isCurrent ? "Selecionado agora ▶" : "Assistir no player →"}
                </span>
              </div>
            </button>
          );
        })}
      </section>

      {filteredVideos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum vídeo encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
