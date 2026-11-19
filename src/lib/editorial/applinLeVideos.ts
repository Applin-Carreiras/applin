export interface ApplinLeVideo {
  youtubeId: string;
  title: string;
  durationLabel: string;
  durationIso: string;
  publishedAt: string;
  thumbnailUrl: string;
  audioPersona: string;
}

export const APPLIN_LE_VIDEOS: Record<string, ApplinLeVideo> = {
  "como-enviar-curriculo-pelo-whatsapp": {
    youtubeId: "DI9iDaInz-w",
    title: "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido",
    durationLabel: "9 minutos",
    durationIso: "PT9M9S",
    publishedAt: "2026-11-13T03:01:50Z",
    thumbnailUrl: "https://i.ytimg.com/vi/DI9iDaInz-w/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-profissionais-acima-de-50-anos": {
    youtubeId: "HlpmfWzQkQM",
    title: "Passou dos 50 Anos? Apague Esta Data do Currículo Hoje",
    durationLabel: "8 minutos",
    durationIso: "PT7M56S",
    publishedAt: "2026-11-17T19:21:01Z",
    thumbnailUrl: "https://i.ytimg.com/vi/HlpmfWzQkQM/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "como-colocar-trabalho-autonomo-no-curriculo": {
    youtubeId: "Fj1ruZZf498",
    title: "Trabalhou sem Carteira? Como Colocar Bico no Currículo sem Mentir",
    durationLabel: "6 minutos",
    durationIso: "PT6M16S",
    publishedAt: "2026-11-12T20:59:30Z",
    thumbnailUrl: "https://i.ytimg.com/vi/Fj1ruZZf498/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
};

export function getApplinLeVideo(slug: string): ApplinLeVideo | undefined {
  return APPLIN_LE_VIDEOS[slug];
}
