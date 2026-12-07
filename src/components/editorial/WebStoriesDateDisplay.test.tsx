import React from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import WebStoriesHubClient from "./WebStoriesHubClient";
import WebStoriesStripSection from "./WebStoriesStripSection";
import HomeVideosSection from "./HomeVideosSection";
import VideoPlaylistSection from "./VideoPlaylistSection";
import HomeEmAltaPodcastBand from "./HomeEmAltaPodcastBand";
import EditorialSpotlightBand from "./EditorialSpotlightBand";
import { renderAmpStoryHtml } from "@/lib/editorial/ampStoryRenderer";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import type { ApplinLePodcastEpisode } from "@/lib/editorial/applinLePodcasts";

const SAMPLE_STORY: WebStoryRecord = {
  slug: "salario-minimo-2026-regras",
  title: "Salário mínimo 2026: o que muda no bolso",
  description: "Resumo visual sobre o novo piso salarial.",
  status: "published",
  locale: "pt-BR",
  category: "Salários",
  authorName: "Applin Editorial",
  posterPortraitUrl: "https://cdn.applin.com.br/editorial/capas/teste.webp",
  outlinkUrl: "https://applin.com.br/noticias/economia/salario-minimo-2026",
  outlinkLabel: "Ler matéria completa",
  slides: [
    {
      id: "slide-1",
      title: "Salário mínimo 2026",
      text: "Veja os novos valores.",
      imageUrl: "https://cdn.applin.com.br/editorial/capas/teste.webp",
      imageAlt: "Capa do story",
    },
  ],
  publishedAt: "2026-12-01T12:00:00Z",
  updatedAt: "2026-12-01T12:00:00Z",
};

const SAMPLE_VIDEO: EditorialVideoItem = {
  id: "abc123",
  youtubeId: "abc123",
  youtubeUrl: "https://www.youtube.com/watch?v=abc123",
  embedUrl: "https://www.youtube-nocookie.com/embed/abc123",
  title: "Como fazer currículo sem experiência",
  description: "Guia em vídeo.",
  durationLabel: "5 min",
  durationIso: "PT5M",
  publishedAt: "2026-11-20T12:00:00Z",
  thumbnailUrl: "https://i.ytimg.com/vi/abc123/hqdefault.jpg",
  audioPersona: "Dora Ramos",
  isShort: false,
};

const SAMPLE_POST = {
  articleId: "art-1",
  slug: "guia-teste",
  locale: "pt-BR",
  status: "published",
  type: "guide",
  category: "carreira",
  title: "Guia de Teste",
  description: "Descrição de teste",
  excerpt: "Resumo de teste",
  publishedAt: "2026-11-15T12:00:00Z",
  updatedAt: "2026-11-18T12:00:00Z",
  media: {
    coverHorizontal: "https://cdn.applin.com.br/editorial/capas/guia.webp",
    coverAlt: "Capa",
  },
} as unknown as BlogRegistryPost;

const SAMPLE_EPISODE: ApplinLePodcastEpisode = {
  slug: "ep-teste",
  title: "Episódio de Teste",
  audioUrl: "https://cdn.applin.com.br/podcast/ep.mp3",
  durationLabel: "6 min",
  durationIso: "PT6M",
  publishedAt: "2026-11-25T12:00:00Z",
  audioPersona: "Dora Ramos",
} as unknown as ApplinLePodcastEpisode;

describe("Exibição de datas editoriais", () => {
  it("renderiza <time> nos cards de WebStoriesHubClient e WebStoriesStripSection", () => {
    const hubHtml = renderToStaticMarkup(<WebStoriesHubClient stories={[SAMPLE_STORY]} />);
    const stripHtml = renderToStaticMarkup(<WebStoriesStripSection stories={[SAMPLE_STORY]} />);

    expect(hubHtml).toContain('<time dateTime="2026-12-01T12:00:00Z"');
    expect(hubHtml).toContain("01/12/2026");
    expect(stripHtml).toContain('<time dateTime="2026-12-01T12:00:00Z"');
    expect(stripHtml).toContain("01/12/2026");
  });

  it("renderiza data visível no 1º slide da Web Story AMP", () => {
    const ampHtml = renderAmpStoryHtml(SAMPLE_STORY);
    expect(ampHtml).toContain('<p class="applin-meta">Por Applin Editorial · 01 de dez. de 2026</p>');
  });

  it("renderiza <time> em HomeVideosSection e VideoPlaylistSection", () => {
    const homeVideosHtml = renderToStaticMarkup(<HomeVideosSection videos={[SAMPLE_VIDEO]} />);
    const playlistHtml = renderToStaticMarkup(
      <VideoPlaylistSection videos={[SAMPLE_VIDEO]} onOpenVideo={() => {}} />,
    );

    expect(homeVideosHtml).toContain('<time dateTime="2026-11-20T12:00:00Z"');
    expect(homeVideosHtml).toContain("20/11/2026");
    expect(playlistHtml).toContain('<time dateTime="2026-11-20T12:00:00Z"');
    expect(playlistHtml).toContain("20/11/2026");
  });

  it("renderiza <time> em HomeEmAltaPodcastBand e EditorialSpotlightBand", () => {
    const emAltaHtml = renderToStaticMarkup(
      <HomeEmAltaPodcastBand articles={[SAMPLE_POST]} episodes={[SAMPLE_EPISODE]} />,
    );
    const spotlightHtml = renderToStaticMarkup(
      <EditorialSpotlightBand articles={[SAMPLE_POST, { ...SAMPLE_POST, slug: "g2" }, { ...SAMPLE_POST, slug: "g3" }]} />,
    );

    expect(emAltaHtml).toContain('<time dateTime="2026-11-18T12:00:00Z"');
    expect(emAltaHtml).toContain("18/11/2026");
    expect(emAltaHtml).toContain('<time dateTime="2026-11-25T12:00:00Z"');
    expect(emAltaHtml).toContain("25/11/2026");
    expect(spotlightHtml).toContain('<time dateTime="2026-11-18T12:00:00Z"');
    expect(spotlightHtml).toContain("18/11/2026");
  });
});
