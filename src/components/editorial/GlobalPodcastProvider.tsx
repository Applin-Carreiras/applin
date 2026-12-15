"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ReactNode,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Play, Pause, Volume2, VolumeX, X, BookOpen, Headphones, SkipForward } from "lucide-react";
import {
  getAllApplinLePodcasts,
  getLiveApplinLePodcasts,
  parseIsoDurationSeconds,
  type ApplinLePodcastEpisode,
} from "@/lib/editorial/applinLePodcasts";
import { resolveHubItemSection } from "@/lib/editorial/hubClusters";
import {
  trackPodcastPlay,
  trackPodcastListenDepth,
  trackPodcastListenSummary,
} from "@/lib/analytics/posthog";

export interface GlobalPodcastEpisode {
  slug: string;
  title: string;
  audioUrl?: string;
  coverImage?: string;
  durationLabel: string;
  totalSeconds: number;
  audioPersona: string;
  episodeNumber?: string;
}

interface StoredPodcastState {
  episode: GlobalPodcastEpisode;
  currentTime: number;
  isVisible: boolean;
}

interface GlobalPodcastContextValue {
  activeEpisode: GlobalPodcastEpisode | null;
  isPlaying: boolean;
  isMuted: boolean;
  currentTime: number;
  isVisible: boolean;
  playEpisode: (episode: GlobalPodcastEpisode) => void;
  togglePlay: () => void;
  seekTo: (seconds: number) => void;
  toggleMute: () => void;
  dismiss: () => void;
}

const STORAGE_KEY = "applin_global_podcast_v1";
const DISMISSED_SESSION_KEY = "applin_podcast_dismissed";

export function toGlobalPodcastEpisode(ep: ApplinLePodcastEpisode, episodeNumber?: string): GlobalPodcastEpisode {
  return {
    slug: ep.slug,
    title: ep.title,
    audioUrl: ep.audioUrl,
    durationLabel: ep.durationLabel,
    totalSeconds: parseIsoDurationSeconds(ep.durationIso),
    audioPersona: ep.audioPersona,
    episodeNumber,
  };
}

/**
 * Seleciona o próximo episódio para reprodução contínua priorizando o mesmo pilar editorial.
 */
export function resolveNextPodcastEpisode(
  currentSlug: string,
  catalog: readonly ApplinLePodcastEpisode[],
): GlobalPodcastEpisode | null {
  const playable = catalog
    .map((ep, index) => ({
      ep,
      episodeNumber: `#${String(catalog.length - index).padStart(2, "0")}`,
      section: resolveHubItemSection({
        slug: ep.slug,
        title: ep.title,
        description: ep.description,
      }),
    }))
    .filter((entry) => Boolean(entry.ep.audioUrl));

  if (playable.length <= 1) return null;

  const currentIdx = playable.findIndex((entry) => entry.ep.slug === currentSlug);
  const currentSection = currentIdx >= 0 ? playable[currentIdx].section : undefined;
  const orderedAfterCurrent =
    currentIdx >= 0
      ? [...playable.slice(currentIdx + 1), ...playable.slice(0, currentIdx)]
      : playable;

  const sameSectionNext = currentSection
    ? orderedAfterCurrent.find((entry) => entry.section === currentSection)
    : undefined;
  const chosen = sameSectionNext ?? orderedAfterCurrent[0];
  if (!chosen || chosen.ep.slug === currentSlug) return null;

  return toGlobalPodcastEpisode(chosen.ep, chosen.episodeNumber);
}

const GlobalPodcastContext = createContext<GlobalPodcastContextValue | null>(null);

export function useGlobalPodcast(): GlobalPodcastContextValue | null {
  return useContext(GlobalPodcastContext);
}

/**
 * Reserva espaço na base da página (mesma cor do Footer) apenas quando a faixa fixa
 * de podcast está visível, evitando que o player cubra o rodapé no fim do scroll.
 */
export function PodcastFooterSpacer() {
  const globalPodcast = useGlobalPodcast();
  if (!globalPodcast?.activeEpisode || !globalPodcast?.isVisible) {
    return null;
  }
  return <div aria-hidden="true" className="h-[92px] sm:h-[80px] w-full bg-[#0A2540]" />;
}

function formatTime(secs: number): string {
  const safe = Number.isFinite(secs) && secs > 0 ? secs : 0;
  const mins = Math.floor(safe / 60);
  const remaining = Math.floor(safe % 60);
  return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
}

export function GlobalPodcastProvider({ children }: { children: ReactNode }) {
  const [activeEpisode, setActiveEpisode] = useState<GlobalPodcastEpisode | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(1);
  const [currentTime, setCurrentTime] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [upNext, setUpNext] = useState<{
    episode: GlobalPodcastEpisode;
    secondsLeft: number;
  } | null>(null);

  const pathname = usePathname();
  const [allEpisodes, setAllEpisodes] = useState(getAllApplinLePodcasts);
  const catalogRequestRef = useRef<Promise<ApplinLePodcastEpisode[]> | null>(null);
  const contextualPathRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const pendingAutoPlayRef = useRef<boolean>(false);
  const lastSavedRef = useRef<number>(0);
  const trackedPlaySlugRef = useRef<string | null>(null);
  const trackedDepthsRef = useRef<Set<25 | 50 | 75 | 100>>(new Set());
  const listenStartTimestampRef = useRef<number | null>(null);

  const flushListenSummary = useCallback((slug: string, totalSecs: number) => {
    if (listenStartTimestampRef.current === null) return;
    const elapsedSeconds = (Date.now() - listenStartTimestampRef.current) / 1000;
    listenStartTimestampRef.current = null;
    trackPodcastListenSummary(slug, elapsedSeconds, totalSecs);
  }, []);

  const persistState = useCallback(
    (episode: GlobalPodcastEpisode | null, time: number, visible: boolean) => {
      try {
        if (!episode || !visible) {
          window.localStorage.removeItem(STORAGE_KEY);
          return;
        }
        const payload: StoredPodcastState = {
          episode,
          currentTime: Math.floor(time),
          isVisible: visible,
        };
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      } catch {
        // Ignore storage quota or private-mode errors
      }
    },
    []
  );

  useEffect(() => {
    let mounted = true;
    catalogRequestRef.current ??= getLiveApplinLePodcasts();
    void catalogRequestRef.current.then((episodes) => {
      if (mounted) setAllEpisodes(episodes);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const loadContextualEpisode = useEffectEvent(() => {
    const isSameRoute = contextualPathRef.current === pathname;
    contextualPathRef.current = pathname;
    if (isPlaying || pendingAutoPlayRef.current || (isSameRoute && hasInteracted)) return;

    try {
      if (window.sessionStorage.getItem(DISMISSED_SESSION_KEY) === "1") return;
    } catch {
      // Session storage can be unavailable.
    }

    let stored: StoredPodcastState | null = null;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? (JSON.parse(raw) as StoredPodcastState) : null;
      if (parsed?.episode?.slug && parsed.isVisible) stored = parsed;
    } catch {
      // Fall back to the catalog if local storage is unavailable or malformed.
    }

    const blogSlug = pathname?.startsWith("/blog/")
      ? pathname.slice("/blog/".length).split("/")[0]
      : undefined;
    const contextualIndex = allEpisodes.findIndex((episode) => episode.slug === blogSlug);
    let index = contextualIndex;
    if (index < 0) {
      index = stored ? allEpisodes.findIndex((episode) => episode.slug === stored.episode.slug) : 0;
    }

    const catalogEpisode = allEpisodes[index];
    const episode = catalogEpisode
      ? toGlobalPodcastEpisode(catalogEpisode, `#${String(allEpisodes.length - index).padStart(2, "0")}`)
      : stored?.episode;
    if (!episode) return;

    const resumeTime = episode.slug === stored?.episode.slug && Number.isFinite(stored.currentTime)
      ? stored.currentTime
      : 0;
    setActiveEpisode(episode);
    setCurrentTime(resumeTime);
    setIsVisible(true);
  });

  useEffect(() => {
    const timer = window.setTimeout(() => loadContextualEpisode(), 0);
    return () => window.clearTimeout(timer);
  }, [pathname, allEpisodes]);

  const playEpisode = useCallback(
    (episode: GlobalPodcastEpisode) => {
      if (!episode.audioUrl) return;
      try {
        window.sessionStorage.removeItem(DISMISSED_SESSION_KEY);
      } catch {
        // Ignore
      }
      setUpNext(null);
      const isSame = activeEpisode?.slug === episode.slug;
      const audio = audioRef.current;

      if (isSame && hasInteracted && audio) {
        if (isPlaying) {
          audio.pause();
          setIsPlaying(false);
          persistState(episode, audio.currentTime, true);
        } else {
          if (audio.getAttribute("src") !== episode.audioUrl) {
            audio.src = episode.audioUrl;
          }
          audio
            .play()
            .then(() => setIsPlaying(true))
            .catch(() => setIsPlaying(false));
        }
        setIsVisible(true);
        return;
      }

      const resumeTime = isSame ? currentTime : 0;
      pendingAutoPlayRef.current = true;
      setActiveEpisode(episode);
      setCurrentTime(resumeTime);
      setIsVisible(true);
      setHasInteracted(true);
      persistState(episode, resumeTime, true);

      if (audio) {
        if (audio.getAttribute("src") !== episode.audioUrl) {
          audio.src = episode.audioUrl;
        }
        audio.volume = volume;
        audio.muted = isMuted;
        if (resumeTime > 0 && Number.isFinite(audio.duration)) {
          audio.currentTime = resumeTime;
        }
        audio
          .play()
          .then(() => {
            pendingAutoPlayRef.current = false;
            setIsPlaying(true);
          })
          .catch(() => {
            pendingAutoPlayRef.current = false;
            setIsPlaying(false);
          });
      }
    },
    [activeEpisode?.slug, currentTime, hasInteracted, isMuted, isPlaying, persistState, volume]
  );

  const togglePlay = useCallback(() => {
    if (!activeEpisode) return;
    setUpNext(null);
    const audio = audioRef.current;
    if (!audio) return;

    if (!hasInteracted) {
      setHasInteracted(true);
      if (activeEpisode.audioUrl && audio.getAttribute("src") !== activeEpisode.audioUrl) {
        audio.src = activeEpisode.audioUrl;
      }
      audio.volume = volume;
      audio.muted = isMuted;
      if (currentTime > 0 && Number.isFinite(audio.duration)) {
        audio.currentTime = currentTime;
      }
      pendingAutoPlayRef.current = true;
      audio
        .play()
        .then(() => {
          pendingAutoPlayRef.current = false;
          setIsPlaying(true);
        })
        .catch(() => {
          pendingAutoPlayRef.current = false;
          setIsPlaying(false);
        });
      return;
    }

    if (isPlaying) {
      audio.pause();
      setIsPlaying(false);
      persistState(activeEpisode, audio.currentTime, isVisible);
    } else {
      if (activeEpisode.audioUrl && audio.getAttribute("src") !== activeEpisode.audioUrl) {
        audio.src = activeEpisode.audioUrl;
      }
      audio
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [activeEpisode, currentTime, hasInteracted, isMuted, isPlaying, isVisible, persistState, volume]);

  const seekTo = useCallback(
    (seconds: number) => {
      setCurrentTime(seconds);
      if (audioRef.current && hasInteracted) {
        audioRef.current.currentTime = seconds;
      }
      if (activeEpisode) {
        persistState(activeEpisode, seconds, isVisible);
      }
    },
    [activeEpisode, hasInteracted, isVisible, persistState]
  );

  const toggleMute = useCallback(() => {
    if (!audioRef.current) {
      setIsMuted((prev) => !prev);
      return;
    }
    audioRef.current.muted = !isMuted;
    setIsMuted(!isMuted);
  }, [isMuted]);

  const handleVolumeChange = useCallback((nextVolume: number) => {
    const clamped = Math.min(1, Math.max(0, nextVolume));
    setVolume(clamped);
    const shouldMute = clamped === 0;
    setIsMuted(shouldMute);
    if (audioRef.current) {
      audioRef.current.volume = clamped;
      audioRef.current.muted = shouldMute;
    }
  }, []);

  const dismiss = useCallback(() => {
    setUpNext(null);
    if (activeEpisode) {
      flushListenSummary(activeEpisode.slug, activeEpisode.totalSeconds || 360);
    }
    if (audioRef.current) {
      audioRef.current.pause();
    }
    pendingAutoPlayRef.current = false;
    try {
      window.sessionStorage.setItem(DISMISSED_SESSION_KEY, "1");
    } catch {
      // Ignore
    }
    setIsPlaying(false);
    setIsVisible(false);
    persistState(null, 0, false);
  }, [activeEpisode, flushListenSummary, persistState]);

  const triggerUpNextPlay = useEffectEvent((episode: GlobalPodcastEpisode) => {
    playEpisode(episode);
  });

  useEffect(() => {
    if (!upNext) return;
    if (upNext.secondsLeft <= 0) {
      const nextEp = upNext.episode;
      const playTimer = window.setTimeout(() => {
        setUpNext(null);
        triggerUpNextPlay(nextEp);
      }, 0);
      return () => window.clearTimeout(playTimer);
    }
    const timer = window.setTimeout(() => {
      setUpNext((prev) =>
        prev ? { ...prev, secondsLeft: Math.max(0, prev.secondsLeft - 1) } : null,
      );
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [upNext]);

  const totalSeconds = activeEpisode?.totalSeconds || 360;
  const progressPercent = Math.min(100, Math.max(0, (currentTime / totalSeconds) * 100));

  return (
    <GlobalPodcastContext.Provider
      value={{
        activeEpisode,
        isPlaying,
        isMuted,
        currentTime,
        isVisible,
        playEpisode,
        togglePlay,
        seekTo,
        toggleMute,
        dismiss,
      }}
    >
      {children}

      {/* Single persistent audio element across route transitions (always mounted for 1-click play) */}
      <audio
        ref={audioRef}
        preload="metadata"
        onCanPlay={() => {
          if (pendingAutoPlayRef.current && audioRef.current) {
            pendingAutoPlayRef.current = false;
            audioRef.current.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false));
          }
        }}
        onLoadedMetadata={() => {
          if (audioRef.current) {
            audioRef.current.volume = volume;
            audioRef.current.muted = isMuted;
            if (currentTime > 0 && Math.abs(audioRef.current.currentTime - currentTime) > 1.5) {
              audioRef.current.currentTime = currentTime;
            }
          }
        }}
        onPlay={() => {
          setIsPlaying(true);
          if (!activeEpisode) return;
          if (trackedPlaySlugRef.current !== activeEpisode.slug) {
            trackedPlaySlugRef.current = activeEpisode.slug;
            trackedDepthsRef.current.clear();
            trackPodcastPlay(
              activeEpisode.slug,
              activeEpisode.title,
              activeEpisode.episodeNumber
            );
          }
          if (listenStartTimestampRef.current === null) {
            listenStartTimestampRef.current = Date.now();
          }
        }}
        onPause={() => {
          setIsPlaying(false);
          if (activeEpisode) {
            flushListenSummary(activeEpisode.slug, totalSeconds);
          }
        }}
        onTimeUpdate={() => {
          if (!audioRef.current || !activeEpisode) return;
          const t = audioRef.current.currentTime;
          setCurrentTime(t);

          if (totalSeconds > 0) {
            const percent = (t / totalSeconds) * 100;
            const milestones: Array<25 | 50 | 75 | 100> = [25, 50, 75, 100];
            for (const milestone of milestones) {
              if (percent >= milestone && !trackedDepthsRef.current.has(milestone)) {
                trackedDepthsRef.current.add(milestone);
                trackPodcastListenDepth(activeEpisode.slug, milestone, activeEpisode.title);
              }
            }
          }

          const now = Date.now();
          if (now - lastSavedRef.current > 2000) {
            lastSavedRef.current = now;
            persistState(activeEpisode, t, isVisible);
          }
        }}
        onEnded={() => {
          if (activeEpisode) {
            if (!trackedDepthsRef.current.has(100)) {
              trackedDepthsRef.current.add(100);
              trackPodcastListenDepth(activeEpisode.slug, 100, activeEpisode.title);
            }
            flushListenSummary(activeEpisode.slug, totalSeconds);
            persistState(activeEpisode, 0, isVisible);
            const nextEpisode = resolveNextPodcastEpisode(activeEpisode.slug, allEpisodes);
            if (nextEpisode) {
              setUpNext({ episode: nextEpisode, secondsLeft: 5 });
            }
          }
          setIsPlaying(false);
        }}
      />

      {/* Sticky Full-Width Footer Audio Bar (Desktop & Mobile) */}
      {activeEpisode && isVisible && (
        <aside
          aria-label="Reprodutor de podcast fixo"
          className="fixed bottom-0 inset-x-0 z-50 bg-[#0A2540] text-white shadow-[0_-6px_24px_rgba(0,0,0,0.25)]"
        >
          {/* Aviso discreto de auto-play do próximo episódio (5s) */}
          {upNext && (
            <div
              role="status"
              aria-live="polite"
              className="border-b border-white/10 bg-[#061526] px-3 py-1.5 sm:px-6 lg:px-8"
            >
              <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 text-xs">
                <span className="min-w-0 truncate text-slate-200">
                  <strong className="font-bold text-red-300">
                    Próximo em {upNext.secondsLeft}s:
                  </strong>{" "}
                  {upNext.episode.title}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextEp = upNext.episode;
                      setUpNext(null);
                      playEpisode(nextEp);
                    }}
                    className="inline-flex min-h-[32px] cursor-pointer items-center gap-1 rounded-md bg-[#BA2221] px-2.5 py-1 text-xs font-semibold text-white transition hover:bg-[#9d1a19]"
                  >
                    <SkipForward className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Tocar agora</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setUpNext(null)}
                    className="inline-flex min-h-[32px] cursor-pointer items-center rounded-md border border-white/20 px-2.5 py-1 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Barra de progresso fina e interativa colada no topo da faixa (sem linha cinza) */}
          <div className="relative h-1.5 w-full bg-[#0A2540]">
            <div
              className="h-full bg-[#BA2221] transition-[width] duration-150"
              style={{ width: `${progressPercent}%` }}
            />
            <input
              type="range"
              min={0}
              max={totalSeconds}
              value={currentTime}
              onChange={(e) => seekTo(Number(e.target.value))}
              aria-label="Avançar ou retroceder episódio"
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
          </div>

          <div className="mx-auto max-w-7xl flex items-center gap-2.5 sm:gap-4 px-3 py-2 sm:px-6 sm:py-2.5 lg:px-8">
            {/* Capa (Desktop apenas, para não apertar o título no mobile) */}
            {activeEpisode.coverImage && (
              <Link
                href="/podcasts"
                className="hidden sm:block relative h-10 w-16 shrink-0 overflow-hidden rounded-lg bg-zinc-900 border border-white/10"
              >
                <Image
                  src={activeEpisode.coverImage}
                  alt={activeEpisode.title}
                  fill
                  sizes="64px"
                  className="object-cover"
                />
              </Link>
            )}

            {/* Título & Tempo */}
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-[10px] sm:text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1 font-bold uppercase tracking-wider text-red-300">
                  <Headphones className="h-3 w-3" aria-hidden="true" />
                  <span>Applin Lê {activeEpisode.episodeNumber ?? ""}</span>
                </span>
                <span className="tabular-nums">
                  · {formatTime(currentTime)} / {formatTime(totalSeconds)}
                </span>
              </div>
              <Link
                href="/podcasts"
                className="block truncate text-xs sm:text-sm font-bold text-white hover:text-red-200 transition-colors"
              >
                {activeEpisode.title}
              </Link>
            </div>

            {/* Ações Direita: Ler guia + Volume + Play/Pause + Fechar */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <Link
                href={`/blog/${activeEpisode.slug}`}
                title="Ler guia completo"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white transition-colors"
              >
                <BookOpen className="h-3.5 w-3.5 text-red-300 shrink-0" aria-hidden="true" />
                <span className="hidden md:inline">Ler guia</span>
              </Link>

              {/* Controle de Volume (Desktop) */}
              <div className="hidden sm:flex items-center gap-1.5 rounded-lg bg-white/5 px-2 py-1 border border-white/10">
                <button
                  type="button"
                  onClick={toggleMute}
                  aria-label={isMuted ? "Ativar som" : "Desativar som"}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-300 hover:text-white transition-colors cursor-pointer"
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-4 w-4 text-red-400" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={isMuted ? 0 : volume}
                  onChange={(e) => handleVolumeChange(Number(e.target.value))}
                  aria-label="Volume do podcast"
                  className="w-16 lg:w-20 h-1.5 bg-white/20 rounded-lg appearance-none cursor-pointer accent-[#BA2221]"
                />
              </div>

              {/* Botão Play / Pause à direita (Touch target >= 44px) */}
              <button
                type="button"
                onClick={togglePlay}
                aria-label={isPlaying ? "Pausar podcast" : "Continuar podcast"}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#BA2221] hover:bg-[#9d1a19] text-white shadow-md transition-transform active:scale-95 cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                ) : (
                  <Play className="h-5 w-5 fill-current ml-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={dismiss}
                aria-label="Fechar reprodutor de podcast"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </aside>
      )}
    </GlobalPodcastContext.Provider>
  );
}
