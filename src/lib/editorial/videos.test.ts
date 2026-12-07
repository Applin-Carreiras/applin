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

  it("retorna lista vazia de fallback após descontinuação dos vídeos longos", () => {
    const videos = getFallbackEditorialVideos();
    expect(videos).toEqual([]);
  });

  it("retorna lista vazia se a CDN falhar", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValueOnce(new Error("Network error"));
    const videos = await fetchLiveEditorialVideos();
    expect(videos).toEqual([]);
  });

  it("filtra vídeos longos e retorna apenas Shorts da CDN", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(
        JSON.stringify({
          channelId: "UCtest123",
          channelUrl: "https://www.youtube.com/@ApplinCarreiras",
          updatedAt: "2026-11-28T14:00:00.000Z",
          videos: [
            {
              id: "LONG_YT_ID",
              youtubeId: "LONG_YT_ID",
              title: "Vídeo longo legado",
              durationLabel: "6 min",
              durationIso: "PT6M",
              publishedAt: "2026-11-28T12:00:00.000Z",
              thumbnailUrl: "https://i.ytimg.com/vi/LONG_YT_ID/hqdefault.jpg",
              audioPersona: "Applin Carreiras",
              youtubeUrl: "https://www.youtube.com/watch?v=LONG_YT_ID",
              embedUrl: "https://www.youtube-nocookie.com/embed/LONG_YT_ID?autoplay=1&rel=0",
              description: "Vídeo longo legado.",
              isShort: false,
            },
            {
              id: "SHORT_YT_ID_1",
              youtubeId: "SHORT_YT_ID_1",
              title: "Short Rápido de Currículo",
              durationLabel: "24 seg",
              durationIso: "PT24S",
              publishedAt: "2026-11-28T13:00:00.000Z",
              thumbnailUrl: "https://i.ytimg.com/vi/SHORT_YT_ID_1/hqdefault.jpg",
              audioPersona: "Applin Carreiras",
              youtubeUrl: "https://www.youtube.com/shorts/SHORT_YT_ID_1",
              embedUrl: "https://www.youtube-nocookie.com/embed/SHORT_YT_ID_1?autoplay=1&rel=0",
              description: "Short sincronizado automaticamente.",
              isShort: true,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const videos = await fetchLiveEditorialVideos();
    expect(videos).toHaveLength(1);
    expect(videos[0].youtubeId).toBe("SHORT_YT_ID_1");
    expect(videos[0].isShort).toBe(true);
  });
});
