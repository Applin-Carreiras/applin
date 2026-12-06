import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PodcastsHubPage, { metadata as podcastsMetadata } from "./page";
import { getAllApplinLePodcasts } from "@/lib/editorial/applinLePodcasts";

describe("Podcasts Hub Page (/podcasts)", () => {
  it("exposes indexable metadata with canonical URL", () => {
    expect(podcastsMetadata.title).toContain("Podcast Applin Lê");
    expect(podcastsMetadata.alternates?.canonical).toBe("https://applin.com.br/podcasts");
  });

  it("renders the podcasts hub page with all episodes and guides feed", async () => {
    const element = await PodcastsHubPage();
    const html = renderToStaticMarkup(element);
    const episodes = getAllApplinLePodcasts();

    expect(html).toContain("Podcast Applin Lê");
    expect(html).toContain("Últimos Guias e Artigos");
    for (const ep of episodes) {
      expect(html).toContain(ep.title);
    }
  });
});
