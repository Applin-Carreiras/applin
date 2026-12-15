export interface ApplinLePodcastEpisode {
  slug: string;
  title: string;
  description: string;
  spotifyUrl: string;
  amazonMusicUrl: string;
  rssContentUrl: string;
  audioUrl?: string;
  durationLabel: string;
  durationIso: string;
  publishedAt: string;
  audioPersona: string;
}

export const APPLIN_LE_PODCASTS: Record<string, ApplinLePodcastEpisode> = {
  "como-enviar-curriculo-pelo-whatsapp": {
    slug: "como-enviar-curriculo-pelo-whatsapp",
    title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
    description: "Versão narrada por Dora Ramos do guia prático sobre envio de currículo por WhatsApp.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://anchor.fm/s/11a5c8968/podcast/play/129761196/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437157867-44100-2-c1f65824acb9c.m4a",
    durationLabel: "9 min",
    durationIso: "PT9M9S",
    publishedAt: "2026-11-13T03:01:50Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-profissionais-acima-de-50-anos": {
    slug: "curriculo-para-profissionais-acima-de-50-anos",
    title: "Currículo para Quem Tem Mais de 50 Anos: 3 Regras de Ouro",
    description: "Versão narrada por Dora Ramos sobre posicionamento e combate ao etarismo em currículos.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://anchor.fm/s/11a5c8968/podcast/play/129761306/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437158014-44100-2-eb880465bd2e7.m4a",
    durationLabel: "8 min",
    durationIso: "PT7M56S",
    publishedAt: "2026-11-17T19:21:01Z",
    audioPersona: "Dora Ramos",
  },
  "como-colocar-trabalho-autonomo-no-curriculo": {
    slug: "como-colocar-trabalho-autonomo-no-curriculo",
    title: "Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir",
    description: "Versão narrada por Dora Ramos sobre como descrever trabalho autônomo e bicos no currículo.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://anchor.fm/s/11a5c8968/podcast/play/129761335/https%3A%2F%2Fd3ctxlq1ktw2nl.cloudfront.net%2Fstaging%2F2026-10-19%2F437158070-44100-2-0226753240f07.m4a",
    durationLabel: "6 min",
    durationIso: "PT6M16S",
    publishedAt: "2026-11-12T20:59:30Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-servicos-gerais": {
    slug: "curriculo-para-servicos-gerais",
    title: "Currículo para Serviços Gerais e Limpeza: O Que Colocar no Objetivo",
    description: "Versão narrada por Dora Ramos com orientações práticas para currículos operacionais de limpeza e conservação.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-servicos-gerais.m4a",
    durationLabel: "6 min",
    durationIso: "PT5M45S",
    publishedAt: "2026-11-25T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "como-colocar-cnh-no-curriculo": {
    slug: "como-colocar-cnh-no-curriculo",
    title: "Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga",
    description: "Versão narrada por Dora Ramos sobre posicionamento de carteira de motorista, EAR e segurança LGPD.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/como-colocar-cnh-no-curriculo.m4a",
    durationLabel: "9 min",
    durationIso: "PT8M57S",
    publishedAt: "2026-11-25T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "foto-no-curriculo-e-obrigatorio": {
    slug: "foto-no-curriculo-e-obrigatorio",
    title: "Foto no Currículo: É Obrigatório? O Que Diz a Lei e as 3 Regras",
    description: "Versão narrada por Dora Ramos sobre uso de fotos no currículo, o que diz a lei e regras de triagem.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/foto-no-curriculo-e-obrigatorio.m4a",
    durationLabel: "6 min",
    durationIso: "PT6M25S",
    publishedAt: "2026-11-26T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-porteiro": {
    slug: "curriculo-para-porteiro",
    title: "Currículo para Porteiro: O Que Colocar no Objetivo e CBO",
    description: "Versão narrada por Dora Ramos com orientações para portaria residencial e comercial e escala 12x36.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-porteiro.m4a",
    durationLabel: "7 min",
    durationIso: "PT6M46S",
    publishedAt: "2026-11-26T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-operador-de-caixa": {
    slug: "curriculo-operador-de-caixa",
    title: "Currículo para Operador de Caixa: O Que Colocar no Objetivo",
    description: "Versão narrada por Dora Ramos sobre frente de caixa, sangria, fechamento e primeiro emprego no varejo.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-operador-de-caixa.m4a",
    durationLabel: "6 min",
    durationIso: "PT5M55S",
    publishedAt: "2026-11-26T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-eletricista": {
    slug: "curriculo-para-eletricista",
    title: "Currículo para Eletricista: O Que Colocar no Objetivo e NR-10",
    description: "Versão narrada por Dora Ramos sobre certificação NR-10, ferramental e manutenção elétrica predial/industrial.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-para-eletricista.m4a",
    durationLabel: "6 min",
    durationIso: "PT5M43S",
    publishedAt: "2026-11-26T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
  "curriculo-cuidador-de-idosos": {
    slug: "curriculo-cuidador-de-idosos",
    title: "Currículo para Cuidador de Idosos: O Que Colocar no Objetivo",
    description: "Versão narrada por Dora Ramos sobre rotina de cuidados domiciliares, CBO 5162 e cartas de recomendação.",
    spotifyUrl: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
    amazonMusicUrl: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
    rssContentUrl: "https://cdn.applin.com.br/podcast/feed.xml",
    audioUrl: "https://cdn.applin.com.br/podcast/episodes/curriculo-cuidador-de-idosos.m4a",
    durationLabel: "6 min",
    durationIso: "PT6M12S",
    publishedAt: "2026-11-26T14:30:00Z",
    audioPersona: "Dora Ramos",
  },
};

export function getApplinLePodcast(slug: string): ApplinLePodcastEpisode | undefined {
  return APPLIN_LE_PODCASTS[slug];
}

/**
 * Converte duração ISO 8601 (ex: "PT9M9S") em segundos totais.
 */
export function parseIsoDurationSeconds(durationIso: string): number {
  const match = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i.exec(durationIso.trim());
  if (!match) return 0;
  const hours = Number(match[1] ?? 0);
  const minutes = Number(match[2] ?? 0);
  const seconds = Number(match[3] ?? 0);
  return hours * 3600 + minutes * 60 + seconds;
}

/**
 * Retorna todos os episódios cadastrados ordenados do mais recente para o mais antigo.
 */
export function getAllApplinLePodcasts(): ApplinLePodcastEpisode[] {
  return Object.values(APPLIN_LE_PODCASTS).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

const PODCAST_CATALOG_URL = "https://cdn.applin.com.br/podcast/episodes.json";

/**
 * Busca episódios dinâmicos em `podcast/episodes.json` na CDN com ISR (`podcast-feed`)
 * e faz merge seguro com o catálogo estático legado.
 */
export async function getLiveApplinLePodcasts(): Promise<ApplinLePodcastEpisode[]> {
  const bySlug = new Map<string, ApplinLePodcastEpisode>(
    Object.entries(APPLIN_LE_PODCASTS),
  );

  try {
    const res = await fetch(PODCAST_CATALOG_URL, {
      method: "GET",
      signal: AbortSignal.timeout(2000),
      next: {
        revalidate: 3600,
        tags: ["podcast-feed"],
      },
    });
    if (res.ok) {
      const json = (await res.json()) as { episodes?: unknown[] };
      const list = Array.isArray(json?.episodes) ? json.episodes : [];
      for (const item of list) {
        if (!item || typeof item !== "object") continue;
        const ep = item as Partial<ApplinLePodcastEpisode>;
        if (!ep.slug || !ep.title || !ep.audioUrl) continue;
        bySlug.set(ep.slug, {
          slug: ep.slug,
          title: ep.title,
          description: ep.description || "",
          spotifyUrl: ep.spotifyUrl || "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR",
          amazonMusicUrl:
            ep.amazonMusicUrl ||
            "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego",
          rssContentUrl: ep.rssContentUrl || "https://cdn.applin.com.br/podcast/feed.xml",
          audioUrl: ep.audioUrl,
          durationLabel: ep.durationLabel || "6 min",
          durationIso: ep.durationIso || "PT6M0S",
          publishedAt: ep.publishedAt || new Date().toISOString(),
          audioPersona: ep.audioPersona || "Dora Ramos",
        });
      }
    }
  } catch {
    // Mantém fallback estático sem quebrar SSR/build offline
  }

  return Array.from(bySlug.values()).sort(
    (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  );
}

export async function getLiveApplinLePodcast(
  slug: string,
): Promise<ApplinLePodcastEpisode | undefined> {
  const all = await getLiveApplinLePodcasts();
  return all.find((ep) => ep.slug === slug);
}
