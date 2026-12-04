import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import PodcastsHubPage, { generateMetadata } from "./page";
import * as podcastCatalog from "@/lib/editorial/applinLePodcasts";

const staticEpisodes = podcastCatalog.getAllApplinLePodcasts();
const pagination = 'nav[aria-label="Paginação de episódios"]';

function pageProps(page: string | string[]) {
  return { searchParams: Promise.resolve({ page }) };
}

async function renderPage(props?: ReturnType<typeof pageProps>) {
  const container = document.createElement("div");
  container.innerHTML = renderToStaticMarkup(await PodcastsHubPage(props));
  return container;
}

afterEach(() => vi.restoreAllMocks());

describe("Podcasts Hub Page (/podcasts)", () => {
  it("exposes indexable metadata with canonical URL", async () => {
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(staticEpisodes);
    const metadata = await generateMetadata();
    expect(metadata.title).toContain("Podcast Applin Lê");
    expect(metadata.alternates?.canonical).toBe("https://applin.com.br/podcasts");
  });

  it("renders guide links, publication dates, distribution links and guides feed", async () => {
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(staticEpisodes);
    const hub = await renderPage();

    expect(hub.querySelector("h1")?.textContent).toBe("Podcast Applin Lê");
    expect(hub.textContent).toContain("Últimos Guias e Artigos");
    for (const episode of staticEpisodes) {
      const card = hub.querySelector(`article[id="${episode.slug}"]`);
      expect(card?.querySelector("h2 a")?.textContent).toBe(episode.title);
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

  const episodes = Array.from({ length: 21 }, (_, index) => ({
    ...staticEpisodes[0],
    slug: `episodio-${index + 1}`,
    title: `Episódio ${index + 1}`,
  }));

  it("paginates the server-rendered catalog and canonicalizes the resolved page", async () => {
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(episodes);

    const firstPage = await renderPage();
    const secondPage = await renderPage(pageProps("2"));
    expect(firstPage.querySelectorAll('article[id^="episodio-"]')).toHaveLength(20);
    expect(firstPage.querySelector(`${pagination} a[rel="next"]`)?.getAttribute("href")).toBe("/podcasts?page=2");
    expect(secondPage.querySelectorAll('article[id^="episodio-"]')).toHaveLength(1);
    expect(secondPage.querySelector("article#episodio-21 h2 a")?.getAttribute("href")).toBe("/blog/episodio-21#podcast");
    expect(secondPage.querySelector(`${pagination} a[rel="prev"]`)?.getAttribute("href")).toBe("/podcasts");
    expect(secondPage.querySelector(`${pagination} [aria-current="page"]`)?.textContent).toBe("2");

    expect((await generateMetadata(pageProps("2"))).alternates?.canonical).toBe("https://applin.com.br/podcasts?page=2");
    expect((await generateMetadata(pageProps("999"))).alternates?.canonical).toBe("https://applin.com.br/podcasts?page=2");
    expect((await generateMetadata(pageProps("2.5"))).alternates?.canonical).toBe("https://applin.com.br/podcasts");
    expect((await generateMetadata(pageProps(["1", "2"]))).alternates?.canonical).toBe("https://applin.com.br/podcasts");
  });

  it("searches all pages and hides pagination while filtering", async () => {
    vi.spyOn(podcastCatalog, "getLiveApplinLePodcasts").mockResolvedValue(episodes);
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    const container = document.createElement("div");
    document.body.appendChild(container);
    const root = createRoot(container);
    try {
      const element = await PodcastsHubPage();
      await act(async () => root.render(element));
      const input = container.querySelector<HTMLInputElement>('input[aria-label="Buscar episódio do podcast"]')!;
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(input, "Episódio 21");
        input.dispatchEvent(new Event("input", { bubbles: true }));
      });
      expect(container.querySelector("article#episodio-21")).not.toBeNull();
      expect(container.querySelectorAll('article[id^="episodio-"]')).toHaveLength(1);
      expect(container.querySelector(pagination)).toBeNull();
    } finally {
      await act(async () => root.unmount());
      container.remove();
      vi.unstubAllGlobals();
    }
  });
});
