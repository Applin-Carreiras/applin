import type { ApplinLeVideo } from "./applinLeVideos.ts";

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

export type VideoClusterId =
  | "whatsapp-celular"
  | "carreira-50-mais"
  | "curriculo-erros"
  | "autonomo-informal"
  | "dicas-rapidas";

export interface VideoClusterMeta {
  id: VideoClusterId;
  title: string;
  shortLabel: string;
  description: string;
}

export const VIDEO_CLUSTERS: readonly VideoClusterMeta[] = [
  {
    id: "whatsapp-celular",
    title: "Vagas pelo WhatsApp e Celular",
    shortLabel: "WhatsApp",
    description:
      "Como enviar currículo pelo celular, escolher PDF e falar com recrutadores sem errar.",
  },
  {
    id: "carreira-50-mais",
    title: "Carreira 50+ e Entrevistas",
    shortLabel: "50+",
    description:
      "Postura em entrevistas, atualização de currículo e recolocação profissional madura.",
  },
  {
    id: "curriculo-erros",
    title: "Currículo sem Erros",
    shortLabel: "Currículo",
    description:
      "O que ajustar no currículo para passar pela triagem e chamar atenção do contratante.",
  },
  {
    id: "autonomo-informal",
    title: "Trabalho Autônomo e Sem Carteira",
    shortLabel: "Autônomo",
    description:
      "Como comprovar bicos, trabalhos informais e experiência prática sem registro em CLT.",
  },
  {
    id: "dicas-rapidas",
    title: "Dicas Rápidas de Emprego",
    shortLabel: "Dica rápida",
    description: "Orientações diretas ao ponto para acelerar sua busca por vaga.",
  },
] as const;

export const VIDEO_CLUSTER_BY_ID: Readonly<Record<VideoClusterId, VideoClusterMeta>> =
  Object.fromEntries(VIDEO_CLUSTERS.map((c) => [c.id, c])) as Record<
    VideoClusterId,
    VideoClusterMeta
  >;

export const VIDEOS_CDN_URL = "https://cdn.applin.com.br/editorial/videos.json";
export const YOUTUBE_CHANNEL_HANDLE_URL =
  "https://www.youtube.com/@ApplinCarreiras";

/**
 * Remove hashtags técnicas (#shorts, #emprego, etc.) e espaços extras para exibição editorial limpa.
 */
export function cleanVideoDisplayTitle(rawTitle: string): string {
  const cleaned = String(rawTitle || "")
    .replace(/\s*#[a-zA-ZÀ-ÿ0-9_]+/g, "")
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, "")
    .replace(/\s{2,}/g, " ")
    .replace(/\s+([!?:.,;])/g, "$1")
    .trim();
  return cleaned || String(rawTitle || "").trim();
}

/**
 * Classifica um vídeo curto em um cluster editorial do Applin usando slug, título e descrição.
 */
export function classifyVideoCluster(
  video: Pick<EditorialVideoItem, "articleSlug" | "title" | "description">,
): VideoClusterId {
  const haystack = `${video.articleSlug || ""} ${video.title || ""} ${video.description || ""}`
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

  if (
    haystack.includes("whatsapp") ||
    haystack.includes("zap") ||
    haystack.includes("celular") ||
    haystack.includes("word ou pdf")
  ) {
    return "whatsapp-celular";
  }

  if (
    haystack.includes("50 anos") ||
    haystack.includes("50+") ||
    haystack.includes("acima-de-50") ||
    haystack.includes("20 anos de carreira") ||
    haystack.includes("entrevista")
  ) {
    return "carreira-50-mais";
  }

  if (
    haystack.includes("sem-carteira") ||
    haystack.includes("sem carteira") ||
    haystack.includes("autonomo") ||
    haystack.includes("bico") ||
    haystack.includes("informal") ||
    haystack.includes("recibo")
  ) {
    return "autonomo-informal";
  }

  if (
    haystack.includes("curriculo") ||
    haystack.includes("triagem") ||
    haystack.includes("cnh")
  ) {
    return "curriculo-erros";
  }

  return "dicas-rapidas";
}

export interface GroupedVideoCluster {
  cluster: VideoClusterMeta;
  videos: EditorialVideoItem[];
}

/**
 * Agrupa vídeos por cluster editorial preservando a ordem dos clusters e dos vídeos.
 */
export function groupVideosByCluster(
  videos: readonly EditorialVideoItem[],
): GroupedVideoCluster[] {
  const map = new Map<VideoClusterId, EditorialVideoItem[]>();
  for (const video of videos) {
    const clusterId = classifyVideoCluster(video);
    const list = map.get(clusterId) ?? [];
    list.push(video);
    map.set(clusterId, list);
  }

  return VIDEO_CLUSTERS.map((cluster) => ({
    cluster,
    videos: map.get(cluster.id) ?? [],
  })).filter((group) => group.videos.length > 0);
}

/**
 * Retorna Shorts relacionados a um artigo: primeiro os vinculados via `articleSlug`,
 * depois complementa com Shorts do mesmo cluster temático até `limit`.
 */
export function findRelatedShortsForArticle(
  videos: readonly EditorialVideoItem[],
  post: {
    slug: string;
    title: string;
    description?: string;
    tags?: readonly string[];
    cluster?: string;
  },
  limit = 4,
): EditorialVideoItem[] {
  const shorts = videos.filter((v) => v.isShort);
  if (shorts.length === 0 || limit <= 0) return [];

  const normalizedSlug = String(post.slug || "").trim().toLowerCase();
  const directMatches = shorts.filter(
    (v) => v.articleSlug?.trim().toLowerCase() === normalizedSlug,
  );

  if (directMatches.length >= limit) {
    return directMatches.slice(0, limit);
  }

  const targetCluster = classifyVideoCluster({
    articleSlug: post.slug,
    title: `${post.title} ${(post.tags ?? []).join(" ")} ${post.cluster ?? ""}`,
    description: post.description ?? "",
  });

  const usedIds = new Set(directMatches.map((v) => v.youtubeId));
  const clusterMatches = shorts.filter(
    (v) => !usedIds.has(v.youtubeId) && classifyVideoCluster(v) === targetCluster,
  );

  return [...directMatches, ...clusterMatches].slice(0, limit);
}

/**
 * Converte duração ISO-8601 (ex.: "PT24S", "PT6M25S") em rótulo curto estilo G1 ("24 seg", "6 min").
 */
export function formatShortDurationLabel(durationIso: string): string {
  const match = String(durationIso || "").match(
    /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i,
  );
  if (!match) return "";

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
  return "";
}

/**
 * Resolve o rótulo de duração de um Short evitando o fallback enganoso "5 min" ("PT5M").
 */
export function resolveShortDurationLabel(
  durationIso?: string,
  durationLabel?: string,
): string {
  const iso = String(durationIso || "").trim().toUpperCase();
  if (!iso || iso === "PT5M") {
    const label = String(durationLabel || "").trim();
    if (!label || label.toLowerCase() === "5 min" || label.toLowerCase() === "vídeo") {
      return "";
    }
    return label;
  }
  return formatShortDurationLabel(iso);
}

export function getFallbackEditorialVideos(): EditorialVideoItem[] {
  return [];
}

/**
 * Busca os Shorts sincronizados do YouTube na CDN do Applin (`editorial/videos.json`)
 * com revalidação ISR. Vídeos longos legados foram descontinuados.
 */
export async function fetchLiveEditorialVideos(): Promise<
  EditorialVideoItem[]
> {
  try {
    const res = await fetch(VIDEOS_CDN_URL, {
      next: { revalidate: 86400, tags: ["videos-feed"] },
    });

    if (!res.ok) {
      return [];
    }

    const payload = (await res.json()) as Partial<VideosCdnPayload>;
    if (!Array.isArray(payload.videos) || payload.videos.length === 0) {
      return [];
    }

    const byId = new Map<string, EditorialVideoItem>();
    for (const item of payload.videos) {
      if (item?.youtubeId && item.isShort) {
        byId.set(item.youtubeId, {
          ...item,
          durationLabel: resolveShortDurationLabel(
            item.durationIso,
            item.durationLabel,
          ),
        });
      }
    }

    return [...byId.values()].sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
    );
  } catch {
    return [];
  }
}
