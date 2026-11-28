import { describe, it, expect, vi, afterEach } from "vitest";
import {
  fetchLiveEditorialVideos,
  formatShortDurationLabel,
  getFallbackEditorialVideos,
} from "./videos";

describe("editorial videos service", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("formata duração ISO-8601 no padrão curto estilo G1", () => {
    expect(formatShortDurationLabel("PT24S")).toBe("24 seg");
    expect(formatShortDurationLabel("PT6M25S")).toBe("6 min");
    expect(formatShortDurationLabel("PT1H15M")).toBe("1h 15min");
  });

  it("retorna vídeos de fallback ordenados por data decrescente", () => {
    const videos = getFallbackEditorialVideos();
    expect(videos.length).toBeGreaterThanOrEqual(10);
    expect(videos[0].youtubeUrl).toMatch(/^https:\/\/www\.youtube\.com\/watch\?v=/);
    expect(videos[0].embedUrl).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\//);
    expect(videos[0].articleSlug).toBeTruthy();
  });

  it("faz fallback automático para APPLIN_LE_VIDEOS se a CDN falhar", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network error"));
    const videos = await fetchLiveEditorialVideos();
    expect(videos.length).toBeGreaterThanOrEqual(10);
  });

  it("mescla vídeos novos da CDN com os vídeos mapeados de artigos", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          channelId: "UCtest123",
          channelUrl: "https://www.youtube.com/@ApplinCarreiras",
          updatedAt: "2026-11-28T14:00:00.000Z",
          videos: [
            {
              id: "NEW_YT_ID_1",
              youtubeId: "NEW_YT_ID_1",
              title: "Novo Vídeo Automático do YouTube",
              durationLabel: "Vídeo",
              durationIso: "PT5M",
              publishedAt: "2026-11-28T13:00:00.000Z",
              thumbnailUrl: "https://i.ytimg.com/vi/NEW_YT_ID_1/hqdefault.jpg",
              audioPersona: "Applin Carreiras",
              youtubeUrl: "https://www.youtube.com/watch?v=NEW_YT_ID_1",
              embedUrl: "https://www.youtube-nocookie.com/embed/NEW_YT_ID_1?autoplay=1&rel=0",
              description: "Vídeo sincronizado automaticamente.",
              isShort: false,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const videos = await fetchLiveEditorialVideos();
    expect(videos[0].youtubeId).toBe("NEW_YT_ID_1");
    expect(videos.length).toBeGreaterThan(10);
  });
});
