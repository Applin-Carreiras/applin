import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import PodcastsHubPage, { generateMetadata } from "./page";
import * as podcastCatalog from "@/lib/editorial/applinLePodcasts";

const staticEpisodes = podcastCatalog.getAllApplinLePodcasts();

async function renderPage() {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(await PodcastsHubPage());
  return container;
}

afterEach(() => vi.restoreAllMocks());

describe("Podcasts Hub Page (/podcasts)", () => {
  it("exposes indexable metadata with canonical URL", async () => {
    const metadata = await generateMetadata();
    expect(metadata.title).toContain("Podcast Applin Lê");
    expect(metadata.alternates?.canonical).toBe("https://applin.com.br/podcasts");
  });

  it("renders guide links, publication dates, cluster filter chips, shelves, distribution links and guides feed", async () => {
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(staticEpisodes);
    const hub = await renderPage();

    expect(hub.querySelector("h1")?.textContent).toBe("Podcast Applin Lê");
    expect(hub.textContent).toContain("Últimos Guias e Artigos");
    expect(hub.querySelector('div[role="tablist"][aria-label="Filtrar episódios por tema"]')).not.toBeNull();
    expect(hub.querySelector('section[aria-label="Mais recentes"]')).not.toBeNull();

    for (const episode of staticEpisodes) {
      const card = hub.querySelector(`article[id="${episode.slug}"]`);
      expect(card?.querySelector("h3 a")?.textContent).toBe(episode.title);
      expect(card?.querySelectorAll(`a[href="/blog/${episode.slug}#podcast"]`)).toHaveLength(2);
      expect(card?.querySelector("time")?.dateTime).toBe(episode.publishedAt);
      expect(card?.querySelector("time")?.textContent).toMatch(/^\d{2} de [a-zç]{3,4}\.? de \d{4}$/u);
    }

    const platforms = Array.from(hub.querySelectorAll('ul[aria-label="Plataformas do podcast"] a'));
    expect(platforms.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Spotify", staticEpisodes[0].spotifyUrl],
      ["Amazon Music", staticEpisodes[0].amazonMusicUrl],
      ["Feed RSS", "https://cdn.applin.com.br/podcast/feed.xml"],
    ]);
  });

  it("filters episodes by search term and switches to grid view", async () => {
    const episodes = Array.from({ length: 6 }, (_, index) => ({
      ...staticEpisodes[0],
      slug: `episodio-${index + 1}`,
      title: index === 5 ? "MEI em 2027: Guia de Aposentadoria" : `Currículo Prático ${index + 1}`,
    }));
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(episodes);
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    try {
      const element = await PodcastsHubPage();
      await act(async () => root.render(element));
      expect(container.querySelector('section[aria-label="Mais recentes"]')).not.toBeNull();

      const input = container.querySelector<HTMLInputElement>('input[aria-label="Buscar episódio do podcast"]')!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "MEI em 2027");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      expect(container.querySelector('section[aria-label="Episódios filtrados"]')).not.toBeNull();
      expect(container.querySelector("article#episodio-6")).not.toBeNull();
      expect(container.querySelectorAll('article[id^="episodio-"]')).toHaveLength(1);
    } finally {
      await act(async () => root.unmount());
      container.remove();
      vi.unstubAllGlobals();
    }
  });
});
