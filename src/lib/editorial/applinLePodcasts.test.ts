import { describe, expect, it } from "vitest";
import {
  APPLIN_LE_PODCASTS,
  getApplinLePodcast,
} from "./applinLePodcasts";

describe("applinLePodcasts (Applin Lê - Audio Podcast Catalog)", () => {
  it("retrieves podcast metadata for existing slug", () => {
    const podcast = getApplinLePodcast("como-enviar-curriculo-pelo-whatsapp");

    expect(podcast).toBeDefined();
    expect(podcast?.slug).toBe("como-enviar-curriculo-pelo-whatsapp");
    expect(podcast?.title).toBe(
      "Como Enviar Currículo pelo WhatsApp: 4 Linhas para Ser Respondido"
    );
    expect(podcast?.spotifyUrl).toBe("https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR");
    expect(podcast?.amazonMusicUrl).toContain("music.amazon.com.br/podcasts");
    expect(podcast?.rssContentUrl).toBe("https://anchor.fm/s/11a5c8968/podcast/rss");
    expect(podcast?.audioUrl).toContain(".m4a");
    expect(podcast?.audioPersona).toBe("Dora Ramos");
    expect(podcast?.durationIso).toBe("PT9M9S");
  });

  it("returns undefined for unknown slug", () => {
    const podcast = getApplinLePodcast("artigo-inexistente-sem-audio");
    expect(podcast).toBeUndefined();
  });

  it("ensures all registered podcasts have valid URLs and ISO durations", () => {
    const entries = Object.values(APPLIN_LE_PODCASTS);
    expect(entries.length).toBeGreaterThan(0);

    for (const entry of entries) {
      expect(entry.slug).toBeTruthy();
      expect(entry.title).toBeTruthy();
      expect(entry.spotifyUrl).toMatch(/^https:\/\/open\.spotify\.com\//);
      expect(entry.amazonMusicUrl).toMatch(/^https:\/\/music\.amazon\.com/);
      expect(entry.rssContentUrl).toMatch(/^https:\/\//);
      expect(entry.durationIso).toMatch(/^PT\d+M\d+S$/);
      expect(entry.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}T/);
      expect(entry.audioPersona).toBe("Dora Ramos");
    }
  });
});
