import { describe, expect, it } from "vitest";
import { resolveNextPodcastEpisode } from "./GlobalPodcastProvider";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";

function makeEpisode(slug: string, title: string, audioUrl = "https://cdn.applin.com.br/podcast/a.mp3"): ApplinLePodcastEpisode {
  return {
    slug,
    title,
    description: title,
    audioUrl,
    durationLabel: "4 min",
    durationIso: "PT4M",
    publishedAt: "2026-12-01T12:00:00.000Z",
    audioPersona: "Dora Ramos",
    spotifyUrl: "https://open.spotify.com/show/test",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/test",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
  };
}

describe("resolveNextPodcastEpisode", () => {
  it("prioritizes the next episode in the same editorial pillar", () => {
    const catalog = [
      makeEpisode("ep-1", "Currículo para Porteiro: Guia Prático"),
      makeEpisode("ep-2", "MEI 2027: Regras do DAS"),
      makeEpisode("ep-3", "Currículo para Motorista com CNH"),
    ];

    const next = resolveNextPodcastEpisode("ep-1", catalog);
    expect(next?.slug).toBe("ep-3");
    expect(next?.episodeNumber).toBe("#01");
  });

  it("falls back to the next catalog episode when no other item shares the same pillar", () => {
    const catalog = [
      makeEpisode("ep-mei", "MEI 2027: Regras do DAS"),
      makeEpisode("ep-clt", "Rescisão CLT: Cálculo Completo"),
    ];

    const next = resolveNextPodcastEpisode("ep-mei", catalog);
    expect(next?.slug).toBe("ep-clt");
  });

  it("returns null when catalog has only one playable episode", () => {
    const catalog = [makeEpisode("ep-only", "Episódio único")];
    expect(resolveNextPodcastEpisode("ep-only", catalog)).toBeNull();
  });
});
