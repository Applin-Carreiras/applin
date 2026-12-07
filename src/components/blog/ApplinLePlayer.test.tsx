import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act, StrictMode } from "react";
import ApplinLePlayer from "./ApplinLePlayer";
import type { ApplinLeVideo } from "@/lib/editorial/applinLeVideos";
import { GlobalPodcastProvider } from "@/components/editorial/GlobalPodcastProvider";
import { getApplinLePodcast, type ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";

vi.mock("next/navigation", () => ({
  usePathname: () => "/blog/episodio-dinamico",
}));

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const mockVideo: ApplinLeVideo = {
  youtubeId: "DI9iDaInz-w",
  title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
  durationLabel: "9 minutos",
  durationIso: "PT9M9S",
  publishedAt: "2026-11-13T03:01:50Z",
  thumbnailUrl: "https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg",
  audioPersona: "Dora Ramos",
};

const mockPodcast: ApplinLePodcastEpisode = {
  slug: "como-enviar-curriculo-pelo-whatsapp",
  title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
  description: "Versão narrada por Dora Ramos",
  spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
  amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
  rssContentUrl: "https://anchor.fm/s/11a5c8968/podcast/rss",
  audioUrl: "https://cdn.applin.com.br/podcast/episodes/teste.m4a",
  durationLabel: "9 min",
  durationIso: "PT9M9S",
  publishedAt: "2026-11-13T03:01:50Z",
  audioPersona: "Dora Ramos",
};

describe("ApplinLePlayer (Lite Facade & Audio/Video Flywheel)", () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
  });

  it("renders lite facade in static markup with 16:9 proportion and no iframe", () => {
    const html = renderToStaticMarkup(<ApplinLePlayer video={mockVideo} />);

    expect(html).toContain("aspect-video");
    expect(html).toContain("Applin Lê · Ensaio Narrado com Dora Ramos");
    expect(html).toContain("9 minutos");
    expect(html).toContain("https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg");
    expect(html).toContain("Aperte o play para ouvir a versão narrada");
    expect(html).not.toContain("<iframe");
  });

  it("groups the date, native audio fallback and streaming links in the same podcast card without details wrapper", () => {
    const html = renderToStaticMarkup(<ApplinLePlayer video={mockVideo} podcast={mockPodcast} />);

    container!.innerHTML = html;
    const card = container!.querySelector("#podcast > div:first-child");
    expect(card?.querySelector("time")?.dateTime).toBe(mockPodcast.publishedAt);
    expect(card?.querySelector("time")?.textContent).toBe("13 de nov. de 2026");
    expect(card?.querySelector("details")).toBeNull();
    expect(html).not.toContain("Ouvir nesta página");
    expect(card?.querySelector("audio")?.getAttribute("src")).toBe(mockPodcast.audioUrl);
    expect(Array.from(card!.querySelectorAll("a"), (link) => link.getAttribute("href")))
      .toEqual([mockPodcast.spotifyUrl, mockPodcast.amazonMusicUrl]);
    expect(card?.querySelector("button")).toBeNull();
    expect(html).toContain(mockVideo.thumbnailUrl);
  });

  it("replaces facade with youtube-nocookie iframe upon click (Zero CLS)", async () => {
    if (!container) return;
    const root = createRoot(container);

    await act(async () => {
      root.render(<ApplinLePlayer video={mockVideo} />);
    });

    const button = container.querySelector("button");
    expect(button).not.toBeNull();
    expect(container.querySelector("iframe")).toBeNull();

    await act(async () => {
      button?.click();
    });

    const iframe = container.querySelector("iframe");
    expect(iframe).not.toBeNull();
    expect(iframe?.getAttribute("src")).toBe(
      "https://www.youtube-nocookie.com/embed/DI9iDaInz-w?autoplay=1&rel=0"
    );
    expect(iframe?.getAttribute("title")).toBe(mockVideo.title);
    expect(iframe?.getAttribute("allow")).toContain("autoplay");
    expect(container.querySelector(".aspect-video")).not.toBeNull();

    await act(async () => {
      root.unmount();
    });
  });

  it("renders native audio player when podcast exists without YouTube video", () => {
    const html = renderToStaticMarkup(
      <ApplinLePlayer
        podcast={mockPodcast}
        fallbackCoverUrl="https://cdn.applin.com.br/blog/articles/teste/cover-horizontal.webp"
      />,
    );

    expect(html).toContain("<audio");
    expect(html).toContain("https://cdn.applin.com.br/podcast/episodes/teste.m4a");
    expect(html).toContain("Applin Lê · Podcast com Dora Ramos");
    expect(html).not.toContain("<iframe");
  });

  it("loads the dynamic article episode once and synchronizes play and pause with the global player", async () => {
    const episode = { ...mockPodcast, slug: "episodio-dinamico", title: "Episódio dinâmico" };
    expect(getApplinLePodcast(episode.slug)).toBeUndefined();
    const fetchCatalog = vi.fn().mockResolvedValue(Response.json({ episodes: [episode] }));
    vi.stubGlobal("fetch", fetchCatalog);
    const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue();
    const pause = vi.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
    vi.useFakeTimers();
    const root = createRoot(container!);
    try {
      await act(async () => {
        root.render(
          <StrictMode>
            <GlobalPodcastProvider>
              <ApplinLePlayer podcast={episode} />
            </GlobalPodcastProvider>
          </StrictMode>,
        );
      });
      await act(async () => vi.runOnlyPendingTimersAsync());
      const globalPlayer = container!.querySelector('aside[aria-label="Reprodutor de podcast fixo"]');
      expect(globalPlayer?.textContent).toContain(episode.title);
      expect(fetchCatalog).toHaveBeenCalledExactlyOnceWith(
        "https://cdn.applin.com.br/podcast/episodes.json",
        expect.objectContaining({ method: "GET" }),
      );

      const button = container!.querySelector<HTMLButtonElement>("#podcast button")!;
      expect(container!.querySelector<HTMLDetailsElement>("#podcast details")).toBeNull();
      expect(container!.querySelector("#podcast audio[controls]")).toBeNull();
      expect(button.textContent).toBe("Ouvir episódio");
      await act(async () => button.click());
      expect(play).toHaveBeenCalledTimes(1);
      expect(container!.querySelector("audio:not([controls])")?.getAttribute("src")).toBe(episode.audioUrl);
      expect(button.textContent).toBe("Pausar episódio");
      await act(async () => button.click());
      expect(pause).toHaveBeenCalledTimes(1);
      expect(button.textContent).toBe("Ouvir episódio");
    } finally {
      await act(async () => root.unmount());
      window.localStorage.clear();
      window.sessionStorage.clear();
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });
});
