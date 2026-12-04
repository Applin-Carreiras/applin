"use client";

import { useEffect, useRef, useState } from "react";
import { Play, Headphones } from "lucide-react";
import type { ApplinLeVideo } from "@/lib/editorial/applinLeVideos";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";
import { toGlobalPodcastEpisode, useGlobalPodcast } from "@/components/editorial/GlobalPodcastProvider";
import { formatEditorialDate } from "@/lib/editorial/formatDate";

export interface ApplinLePlayerProps {
  video?: ApplinLeVideo;
  podcast?: ApplinLePodcastEpisode;
  fallbackCoverUrl?: string;
}

const SpotifyIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.496 17.306c-.216.353-.674.466-1.026.25-2.812-1.718-6.353-2.106-10.523-1.153-.404.092-.81-.16-.902-.564-.092-.404.16-.81.564-.902 4.568-1.044 8.487-.604 11.637 1.343.353.216.466.674.25 1.026zm1.468-3.262c-.272.443-.85.584-1.293.312-3.22-1.979-8.129-2.551-11.938-1.394-.499.151-1.03-.135-1.182-.634-.151-.499.135-1.03.634-1.182 4.356-1.322 9.774-.683 13.467 1.587.443.272.584.85.312 1.311zm.126-3.41c-3.86-2.292-10.228-2.503-13.896-1.39-.59.179-1.218-.16-1.398-.75-.179-.59.16-1.218.75-1.398 4.218-1.28 11.253-1.037 15.688 1.595.53.315.702 1.002.387 1.532-.315.53-1.002.702-1.531.387z" />
  </svg>
);

const AmazonMusicIcon = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
  </svg>
);

export default function ApplinLePlayer({ video, podcast, fallbackCoverUrl }: ApplinLePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const globalPodcast = useGlobalPodcast();
  const nativeAudioRef = useRef<HTMLAudioElement>(null);
  const isGlobalPlaying = globalPodcast?.isPlaying ?? false;
  const activeEpisode = globalPodcast?.activeEpisode;
  const isPodcastPlaying = isGlobalPlaying && activeEpisode?.slug === podcast?.slug;

  useEffect(() => {
    const nativeAudio = nativeAudioRef.current;
    if (isGlobalPlaying && nativeAudio && !nativeAudio.paused) nativeAudio.pause();
  }, [isGlobalPlaying]);

  if (!video && !podcast) {
    return null;
  }

  const effectiveTitle = video?.title ?? podcast?.title ?? "Episódio Applin Lê";
  const effectiveDuration = video?.durationLabel ?? podcast?.durationLabel ?? "6 min";
  const effectivePersona = video?.audioPersona ?? podcast?.audioPersona ?? "Dora Ramos";
  const podcastDate = formatEditorialDate(podcast?.publishedAt);

  const spotifyUrl = podcast?.spotifyUrl ?? "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR";
  const amazonMusicUrl =
    podcast?.amazonMusicUrl ??
    "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego";

  return (
    <section
      id="podcast"
      aria-label={`Versão em áudio e vídeo narrada: ${effectiveTitle}`}
      className="w-full my-6 scroll-mt-24"
    >
      {/* Chamada Externa de Alto Contraste (WCAG AAA) — Legibilidade Máxima */}
      <div className="flex items-center gap-2.5 mb-3 text-zinc-900 dark:text-zinc-100 text-base sm:text-lg font-medium">
        <Headphones className="size-5 text-[#BA2221] shrink-0" aria-hidden="true" />
        <span>
          Prefere ouvir enquanto lê? Aperte o play para ouvir a versão narrada ({effectiveDuration}).
        </span>
      </div>

      {video && (
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-[#0A2540] text-white shadow-md border border-zinc-200 dark:border-zinc-800 group">
          {isPlaying ? (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`}
              title={video.title}
              className="absolute inset-0 w-full h-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          ) : (
            <div className="relative w-full h-full flex flex-col justify-between p-4 sm:p-6">
              {/* Background Thumbnail Oficial */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={video.thumbnailUrl}
                alt={video.title}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              {/* Overlay sutil para destacar o botão central sem cobrir a arte da thumbnail */}
              <div
                className="absolute inset-0 bg-[#061526]/40 transition-colors duration-300 group-hover:bg-[#061526]/50"
                aria-hidden="true"
              />

              {/* Top Badge: Identidade Applin Lê & Duração */}
              <div className="relative z-10 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2540]/90 border border-white/20 px-3 sm:px-3.5 py-1 text-xs sm:text-sm font-semibold tracking-wide text-white shadow-xs backdrop-blur-xs">
                  <span>Applin Lê · Ensaio Narrado com {effectivePersona}</span>
                </span>
                <span className="inline-block rounded-md bg-black/75 px-2.5 py-1 text-xs font-semibold text-white shadow-xs">
                  {effectiveDuration}
                </span>
              </div>

              {/* Center: Botão Play com Vermelho Carmim (#BA2221) e alta ergonomia */}
              <div className="relative z-10 flex items-center justify-center my-auto">
                <button
                  type="button"
                  onClick={() => setIsPlaying(true)}
                  aria-label={`Aperte o play para ouvir a versão narrada: ${effectiveTitle} (${effectiveDuration})`}
                  className="group/btn flex items-center justify-center size-16 sm:size-20 rounded-full bg-[#BA2221] hover:bg-[#9d1a19] text-white shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#BA2221] cursor-pointer"
                >
                  <Play
                    className="size-8 sm:size-9 fill-white text-white translate-x-0.5 transition-transform duration-200 group-hover/btn:scale-110"
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Espaço reservado inferior limpo (sem poluição sobre os textos da capa) */}
              <div className="relative z-10 h-2" aria-hidden="true" />
            </div>
          )}
        </div>
      )}

      {podcast && (
        <div className={`rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-[#0A2540] text-white p-4 sm:p-5 shadow-md${video ? " mt-3" : ""}`}>
          <div className="flex items-center justify-between gap-3 mb-3">
            <div className="flex items-center gap-3 min-w-0">
              {fallbackCoverUrl && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={fallbackCoverUrl}
                  alt=""
                  className="size-12 rounded-lg object-cover border border-white/15 shrink-0"
                  loading="lazy"
                />
              )}
              <div className="min-w-0">
                <span className="block text-xs font-semibold uppercase tracking-wider text-slate-300">
                  Applin Lê · Podcast com {podcast.audioPersona}
                </span>
                <p className="text-sm sm:text-base font-bold text-white">{podcast.title}</p>
                {podcastDate && (
                  <time dateTime={podcast.publishedAt} className="text-sm text-slate-200">
                    {podcastDate}
                  </time>
                )}
              </div>
            </div>
            <span className="shrink-0 rounded-md bg-black/50 px-2.5 py-1 text-xs font-semibold text-white">
              {podcast.durationLabel}
            </span>
          </div>
          {podcast.audioUrl && (
            <div className="space-y-3">
              {globalPodcast && (
                <button
                  type="button"
                  className="inline-flex min-h-11 items-center rounded-lg border border-white/40 px-4 text-sm font-semibold hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  onClick={() => {
                    if (isPodcastPlaying) {
                      globalPodcast.togglePlay();
                      return;
                    }
                    const episodeNumber = activeEpisode?.slug === podcast.slug ? activeEpisode.episodeNumber : undefined;
                    globalPodcast.playEpisode({
                      ...toGlobalPodcastEpisode(podcast, episodeNumber),
                      coverImage: fallbackCoverUrl,
                    });
                  }}
                >
                  {isPodcastPlaying ? "Pausar" : "Ouvir no player global"}
                </button>
              )}
              <audio
                ref={nativeAudioRef}
                controls
                preload="none"
                src={podcast.audioUrl}
                className="w-full h-10"
                aria-label={`Player de áudio: ${podcast.title}`}
                onPlay={() => {
                  if (globalPodcast?.isPlaying) globalPodcast.togglePlay();
                }}
              />
            </div>
          )}
        </div>
      )}

      {/* Opções de Streaming de Áudio (Flywheel Multicanal) */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/60 p-3 sm:px-4 sm:py-3 text-sm">
        <span className="text-zinc-700 dark:text-zinc-300 font-medium">
          Prefere ouvir no streaming?
        </span>
        <div className="flex items-center gap-2">
          <a
            href={spotifyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#1DB954]/10 hover:bg-[#1DB954]/20 border border-[#1DB954]/30 px-3 py-2 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1DB954] cursor-pointer"
            aria-label="Ouvir episódio no Spotify (abre em nova aba)"
          >
            <SpotifyIcon className="size-4 text-[#1DB954]" />
            <span>Spotify</span>
            <span className="text-xs opacity-70" aria-hidden="true">↗</span>
          </a>
          <a
            href={amazonMusicUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#00A8E1]/10 hover:bg-[#00A8E1]/20 border border-[#00A8E1]/30 px-3 py-2 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-zinc-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00A8E1] cursor-pointer"
            aria-label="Ouvir episódio na Amazon Music (abre em nova aba)"
          >
            <AmazonMusicIcon className="size-4 text-[#00A8E1]" />
            <span>Amazon Music</span>
            <span className="text-xs opacity-70" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
