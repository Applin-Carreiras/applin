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
  "curriculo-para-servicos-gerais": {
    youtubeId: "6cEKJPn-dto",
    title: "Currículo para Serviços Gerais: O Que Colocar no Objetivo | Applin Lê",
    durationLabel: "6 minutos",
    durationIso: "PT5M46S",
    publishedAt: "2026-11-27T00:42:51Z",
    thumbnailUrl: "https://i.ytimg.com/vi/6cEKJPn-dto/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "como-colocar-cnh-no-curriculo": {
    youtubeId: "wv2dTN-pNfI",
    title: "Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga | Applin Lê",
    durationLabel: "9 minutos",
    durationIso: "PT8M58S",
    publishedAt: "2026-11-27T00:42:20Z",
    thumbnailUrl: "https://i.ytimg.com/vi/wv2dTN-pNfI/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "foto-no-curriculo-e-obrigatorio": {
    youtubeId: "fWGPlYwQj6Q",
    title: "Foto no Currículo: É Obrigatório? O Que Diz a Lei e as 3 Regras | Applin Lê",
    durationLabel: "6 minutos",
    durationIso: "PT6M25S",
    publishedAt: "2026-11-27T00:42:56Z",
    thumbnailUrl: "https://i.ytimg.com/vi/fWGPlYwQj6Q/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-porteiro": {
    youtubeId: "__17myYW9sg",
    title: "Currículo para Porteiro: O Que Colocar no Objetivo e CBO | Applin Lê",
    durationLabel: "7 minutos",
    durationIso: "PT6M46S",
    publishedAt: "2026-11-27T00:42:45Z",
    thumbnailUrl: "https://i.ytimg.com/vi/__17myYW9sg/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "curriculo-operador-de-caixa": {
    youtubeId: "5XoCDAcjKEw",
    title: "Currículo para Operador de Caixa: O Que Colocar no Objetivo | Applin Lê",
    durationLabel: "6 minutos",
    durationIso: "PT5M55S",
    publishedAt: "2026-11-27T00:42:34Z",
    thumbnailUrl: "https://i.ytimg.com/vi/5XoCDAcjKEw/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "curriculo-para-eletricista": {
    youtubeId: "beoitk1rkaY",
    title: "Currículo para Eletricista: O Que Colocar no Objetivo e NR-10 | Applin Lê",
    durationLabel: "6 minutos",
    durationIso: "PT5M43S",
    publishedAt: "2026-11-27T00:42:40Z",
    thumbnailUrl: "https://i.ytimg.com/vi/beoitk1rkaY/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
  "curriculo-cuidador-de-idosos": {
    youtubeId: "kedlCkWzh-A",
    title: "Currículo para Cuidador de Idosos: O Que Colocar no Objetivo | Applin Lê",
    durationLabel: "6 minutos",
    durationIso: "PT6M12S",
    publishedAt: "2026-11-27T00:42:27Z",
    thumbnailUrl: "https://i.ytimg.com/vi/kedlCkWzh-A/hqdefault.jpg",
    audioPersona: "Dora Ramos",
  },
};

export function getApplinLeVideo(slug: string): ApplinLeVideo | undefined {
  return APPLIN_LE_VIDEOS[slug];
}
