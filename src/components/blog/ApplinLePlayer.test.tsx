import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import ApplinLePlayer from "./ApplinLePlayer";
import type { ApplinLeVideo } from "@/lib/editorial/applinLeVideos";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";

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

  it("renders audio streaming options for Spotify and Amazon Music with >= 40px touch targets", () => {
    const html = renderToStaticMarkup(<ApplinLePlayer video={mockVideo} podcast={mockPodcast} />);

    expect(html).toContain("Prefere ouvir no streaming?");
    expect(html).toContain("Spotify");
    expect(html).toContain("Amazon Music");
    expect(html).toContain("https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR");
    expect(html).toContain("music.amazon.com.br/podcasts");
    expect(html).toContain("min-h-[40px]");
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
        podcast={{
          ...mockPodcast,
          audioUrl: "https://cdn.applin.com.br/podcast/episodes/teste.m4a",
        }}
        fallbackCoverUrl="https://cdn.applin.com.br/blog/articles/teste/cover-horizontal.webp"
      />,
    );

    expect(html).toContain("<audio");
    expect(html).toContain("https://cdn.applin.com.br/podcast/episodes/teste.m4a");
    expect(html).toContain("Applin Lê · Podcast com Dora Ramos");
    expect(html).not.toContain("<iframe");
  });
});
