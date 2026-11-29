import {
  APPLIN_LE_VIDEOS,
  type ApplinLeVideo,
} from "./applinLeVideos.ts";

export interface EditorialVideoItem extends ApplinLeVideo {
  id: string;
  youtubeUrl: string;
  embedUrl: string;
  description: string;
  articleSlug?: string;
  isShort: boolean;
  embeddable?: boolean;
}

export interface VideosCdnPayload {
  channelId: string;
  channelUrl: string;
  updatedAt: string;
  videos: EditorialVideoItem[];
}

export const VIDEOS_CDN_URL = "https://cdn.applin.com.br/editorial/videos.json";
export const YOUTUBE_CHANNEL_HANDLE_URL =
  "https://www.youtube.com/@ApplinCarreiras";

/**
 * Converte duração ISO-8601 (ex.: "PT24S", "PT6M25S") em rótulo curto estilo G1 ("24 seg", "6 min").
 */
export function formatShortDurationLabel(durationIso: string): string {
  const match = String(durationIso || "").match(
    /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i,
  );
  if (!match) return "Vídeo";

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);

  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}min` : `${hours}h`;
  }
  if (minutes > 0) {
    return `${minutes} min`;
  }
  if (seconds > 0) {
    return `${seconds} seg`;
  }
  return "Vídeo";
}

export function getFallbackEditorialVideos(): EditorialVideoItem[] {
  return Object.entries(APPLIN_LE_VIDEOS)
    .map(([articleSlug, video]) => ({
      ...video,
      durationLabel: formatShortDurationLabel(video.durationIso),
      id: video.youtubeId,
      youtubeUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`,
      description: `${video.title} — versão em vídeo narrado por ${video.audioPersona} no canal Applin Carreiras.`,
      articleSlug,
      isShort: false,
      embeddable: true,
    }))
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
}

/**
 * Busca os vídeos sincronizados do YouTube na CDN do Applin (`dados/videos.json`)
 * com revalidação ISR e fallback automático para `APPLIN_LE_VIDEOS`.
 */
export async function fetchLiveEditorialVideos(): Promise<
  EditorialVideoItem[]
> {
  try {
    const res = await fetch(VIDEOS_CDN_URL, {
      next: { revalidate: 86400, tags: ["videos-feed"] },
    });

    if (!res.ok) {
      return getFallbackEditorialVideos();
    }

    const payload = (await res.json()) as Partial<VideosCdnPayload>;
    if (!Array.isArray(payload.videos) || payload.videos.length === 0) {
      return getFallbackEditorialVideos();
    }

    const byId = new Map<string, EditorialVideoItem>();
    for (const item of payload.videos) {
      if (item?.youtubeId) {
        byId.set(item.youtubeId, {
          ...item,
          durationLabel:
            item.durationIso && item.durationIso !== "PT5M"
              ? formatShortDurationLabel(item.durationIso)
              : item.durationLabel || formatShortDurationLabel(item.durationIso),
        });
      }
    }
    for (const fallbackItem of getFallbackEditorialVideos()) {
      if (!byId.has(fallbackItem.youtubeId)) {
        byId.set(fallbackItem.youtubeId, fallbackItem);
      }
    }

    return [...byId.values()].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  } catch {
    return getFallbackEditorialVideos();
  }
}
