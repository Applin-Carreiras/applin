import { describe, it, expect, vi, afterEach } from "vitest";
import {
  classifyVideoCluster,
  cleanVideoDisplayTitle,
  fetchLiveEditorialVideos,
  findRelatedShortsForArticle,
  formatShortDurationLabel,
  getFallbackEditorialVideos,
  groupVideosByCluster,
  resolveShortDurationLabel,
  type EditorialVideoItem,
} from "./videos";

function makeShort(
  overrides: Partial<EditorialVideoItem> & { youtubeId: string; title: string },
): EditorialVideoItem {
  return {
    id: overrides.youtubeId,
    durationLabel: "24 seg",
    durationIso: "PT24S",
    publishedAt: "2026-12-01T12:00:00.000Z",
    thumbnailUrl: `https://i.ytimg.com/vi/${overrides.youtubeId}/hqdefault.jpg`,
    audioPersona: "Applin Carreiras",
    youtubeUrl: `https://www.youtube.com/shorts/${overrides.youtubeId}`,
    embedUrl: `https://www.youtube-nocookie.com/embed/${overrides.youtubeId}?autoplay=1&rel=0`,
    description: "Dica prática.",
    isShort: true,
    embeddable: true,
    ...overrides,
  };
}

describe("editorial videos service", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("formata duração ISO-8601 no padrão curto estilo G1", () => {
    expect(formatShortDurationLabel("PT24S")).toBe("24 seg");
    expect(formatShortDurationLabel("PT6M25S")).toBe("6 min");
    expect(formatShortDurationLabel("PT1H15M")).toBe("1h 15min");
    expect(formatShortDurationLabel("")).toBe("");
  });

  it("omite o fallback enganoso de 5 min em Shorts sem duração real", () => {
    expect(resolveShortDurationLabel("PT5M", "5 min")).toBe("");
    expect(resolveShortDurationLabel("", "5 min")).toBe("");
    expect(resolveShortDurationLabel("PT0M24S", "24 seg")).toBe("24 seg");
  });

  it("higieniza hashtags e emojis do título para exibição editorial", () => {
    expect(
      cleanVideoDisplayTitle(
        "Currículo no Celular: Word ou PDF? 📲 #shorts #emprego",
      ),
    ).toBe("Currículo no Celular: Word ou PDF?");
    expect(
      cleanVideoDisplayTitle("3 ERROS que Eliminam Seu Currículo #shorts"),
    ).toBe("3 ERROS que Eliminam Seu Currículo");
  });

  it("classifica e agrupa Shorts nos clusters editoriais corretos", () => {
    const shorts = [
      makeShort({
        youtubeId: "yt-wpp",
        title: "O Que NUNCA Falar no WhatsApp #shorts",
        articleSlug: "como-enviar-curriculo-pelo-whatsapp",
      }),
      makeShort({
        youtubeId: "yt-50",
        title: "3 Posturas na Entrevista Depois dos 50 Anos",
        articleSlug: "curriculo-para-profissionais-acima-de-50-anos",
      }),
      makeShort({
        youtubeId: "yt-aut",
        title: "Como Provar Experiência Sem Carteira Assinada",
        articleSlug: "como-comprovar-experiencia-sem-carteira-assinada",
      }),
      makeShort({
        youtubeId: "yt-cv",
        title: "3 ERROS que Eliminam Seu Currículo de Cozinheira",
        articleSlug: "curriculo-para-cozinheira",
      }),
    ];

    expect(classifyVideoCluster(shorts[0])).toBe("whatsapp-celular");
    expect(classifyVideoCluster(shorts[1])).toBe("carreira-50-mais");
    expect(classifyVideoCluster(shorts[2])).toBe("autonomo-informal");
    expect(classifyVideoCluster(shorts[3])).toBe("curriculo-erros");

    const grouped = groupVideosByCluster(shorts);
    expect(grouped.map((g) => g.cluster.id)).toEqual([
      "whatsapp-celular",
      "carreira-50-mais",
      "curriculo-erros",
      "autonomo-informal",
    ]);
  });

  it("seleciona Shorts relacionados priorizando articleSlug e completando pelo cluster", () => {
    const shorts = [
      makeShort({
        youtubeId: "yt-1",
        title: "Short direto do artigo",
        articleSlug: "como-enviar-curriculo-pelo-whatsapp",
      }),
      makeShort({
        youtubeId: "yt-2",
        title: "Outro Short de WhatsApp no celular",
        articleSlug: "mensagem-no-whatsapp",
      }),
      makeShort({
        youtubeId: "yt-3",
        title: "Short de carreira 50+",
        articleSlug: "curriculo-para-profissionais-acima-de-50-anos",
      }),
    ];

    const related = findRelatedShortsForArticle(
      shorts,
      {
        slug: "como-enviar-curriculo-pelo-whatsapp",
        title: "Como enviar currículo pelo WhatsApp",
      },
      4,
    );

    expect(related.map((v) => v.youtubeId)).toEqual(["yt-1", "yt-2"]);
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

  it("filtra vídeos longos, limpa PT5M falso e retorna apenas Shorts da CDN", async () => {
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
            {
              id: "SHORT_YT_ID_PT5M",
              youtubeId: "SHORT_YT_ID_PT5M",
              title: "Short sem duração real",
              durationLabel: "5 min",
              durationIso: "PT5M",
              publishedAt: "2026-11-28T11:00:00.000Z",
              thumbnailUrl: "https://i.ytimg.com/vi/SHORT_YT_ID_PT5M/hqdefault.jpg",
              audioPersona: "Applin Carreiras",
              youtubeUrl: "https://www.youtube.com/shorts/SHORT_YT_ID_PT5M",
              embedUrl: "https://www.youtube-nocookie.com/embed/SHORT_YT_ID_PT5M?autoplay=1&rel=0",
              description: "Short com fallback antigo.",
              isShort: true,
            },
          ],
        }),
        { status: 200 },
      ),
    );

    const videos = await fetchLiveEditorialVideos();
    expect(videos).toHaveLength(2);
    expect(videos[0].youtubeId).toBe("SHORT_YT_ID_1");
    expect(videos[0].durationLabel).toBe("24 seg");
    expect(videos[1].youtubeId).toBe("SHORT_YT_ID_PT5M");
    expect(videos[1].durationLabel).toBe("");
  });
});
