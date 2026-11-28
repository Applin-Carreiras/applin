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
}

export interface VideosCdnPayload {
  channelId: string;
  channelUrl: string;
  updatedAt: string;
  videos: EditorialVideoItem[];
}

export const VIDEOS_CDN_URL = "https://cdn.applin.com.br/dados/videos.json";
export const YOUTUBE_CHANNEL_HANDLE_URL =
  "https://www.youtube.com/@ApplinCarreiras";

export function getFallbackEditorialVideos(): EditorialVideoItem[] {
  return Object.entries(APPLIN_LE_VIDEOS)
    .map(([articleSlug, video]) => ({
      ...video,
      id: video.youtubeId,
      youtubeUrl: `https://www.youtube.com/watch?v=${video.youtubeId}`,
      embedUrl: `https://www.youtube-nocookie.com/embed/${video.youtubeId}?autoplay=1&rel=0`,
      description: `${video.title} — versão em vídeo narrado por ${video.audioPersona} no canal Applin Carreiras.`,
      articleSlug,
      isShort: false,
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
      next: { revalidate: 1800, tags: ["videos-feed"] },
    });

    if (!res.ok) {
      return getFallbackEditorialVideos();
    }

    const payload = (await res.json()) as Partial<VideosCdnPayload>;
    if (!Array.isArray(payload.videos) || payload.videos.length === 0) {
      return getFallbackEditorialVideos();
    }

    // Mescla vídeos da CDN com fallback para garantir que nenhum vídeo mapeado em artigos se perca
    const byId = new Map<string, EditorialVideoItem>();
    for (const item of payload.videos) {
      if (item?.youtubeId) {
        byId.set(item.youtubeId, item);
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
