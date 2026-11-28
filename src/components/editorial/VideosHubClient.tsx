"use client";

import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import VideoPlaylistSection from "./VideoPlaylistSection";
import VideoPlaylistLightboxModal from "./VideoPlaylistLightboxModal";
import ShortsCarouselSection from "./ShortsCarouselSection";
import ShortsLightboxModal from "./ShortsLightboxModal";

interface VideosHubClientProps {
  videos: readonly EditorialVideoItem[];
}

export default function VideosHubClient({ videos }: VideosHubClientProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeLongVideoId, setActiveLongVideoId] = useState<string | null>(
    null,
  );
  const [activeShortIndex, setActiveShortIndex] = useState<number | null>(null);

  const filteredVideos = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return videos;
    return videos.filter(
      (video) =>
        video.title.toLowerCase().includes(term) ||
        video.description.toLowerCase().includes(term),
    );
  }, [videos, searchTerm]);

  const longVideos = useMemo(
    () => filteredVideos.filter((v) => !v.isShort),
    [filteredVideos],
  );
  const shorts = useMemo(
    () => filteredVideos.filter((v) => v.isShort),
    [filteredVideos],
  );

  const handleOpenLongVideo = (video: EditorialVideoItem) => {
    setActiveLongVideoId(video.youtubeId);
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
    <div className="space-y-10">
      {/* ─── Campo de Busca (Padrão /noticias, /ferramentas e /web-stories) ─── */}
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

      {/* ─── Carrossel de Vídeos Longos (16:9) ─── */}
      <VideoPlaylistSection
        videos={longVideos}
        onOpenVideo={handleOpenLongVideo}
      />

      {/* ─── Carrossel de Shorts (9:16) ─── */}
      <ShortsCarouselSection
        shorts={shorts}
        onOpenShort={(index) => setActiveShortIndex(index)}
      />

      {/* ─── Modal Fullscreen de Vídeo Longo + Outros Vídeos ao Lado ─── */}
      <VideoPlaylistLightboxModal
        videos={longVideos}
        activeVideoId={activeLongVideoId}
        onClose={() => setActiveLongVideoId(null)}
        onSelectVideo={(id) => setActiveLongVideoId(id)}
      />

      {/* ─── Modal Fullscreen Estilo Stories para Shorts ─── */}
      <ShortsLightboxModal
        shorts={shorts}
        activeIndex={activeShortIndex}
        onClose={() => setActiveShortIndex(null)}
        onChangeIndex={(idx) => setActiveShortIndex(idx)}
      />

      {filteredVideos.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhum vídeo encontrado para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
