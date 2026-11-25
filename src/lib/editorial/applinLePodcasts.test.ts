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
    expect(podcast?.rssContentUrl).toBe("https://cdn.applin.com.br/podcast/feed.xml");
    expect(podcast?.audioUrl).toContain(".m4a");
    expect(podcast?.audioPersona).toBe("Dora Ramos");
    expect(podcast?.durationIso).toBe("PT9M9S");
  });

  it("retrieves podcast metadata for newly added episodes", () => {
    const ep04 = getApplinLePodcast("curriculo-para-servicos-gerais");
    expect(ep04).toBeDefined();
    expect(ep04?.slug).toBe("curriculo-para-servicos-gerais");
    expect(ep04?.title).toBe(
      "Currículo para Serviços Gerais e Limpeza: O Que Colocar no Objetivo"
    );
    expect(ep04?.durationLabel).toBe("5 min");

    const ep05 = getApplinLePodcast("como-colocar-cnh-no-curriculo");
    expect(ep05).toBeDefined();
    expect(ep05?.slug).toBe("como-colocar-cnh-no-curriculo");
    expect(ep05?.title).toBe(
      "Como Colocar CNH no Currículo: 3 Regras para Não Perder a Vaga"
    );
    expect(ep05?.durationLabel).toBe("9 min");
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
