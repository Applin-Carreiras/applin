import type { Metadata } from "next";
import InstitutionalLandingClient from "./InstitutionalLandingClient";
import StructuredData, {
  buildEditorialHomeStructuredData,
} from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts, fetchMostReadSlugs } from "@/lib/editorial/articleService";
import { fetchPublishedWebStories } from "@/lib/editorial/webStoriesService";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import { fetchWorkerIndicators, FALLBACK_INDICATORS, type WorkerIndicator } from "@/lib/editorial/indicators";
import {
  fetchLiveEditorialVideos,
  getFallbackEditorialVideos,
  type EditorialVideoItem,
} from "@/lib/editorial/videos";
import {
  getAllApplinLePodcasts,
  getLiveApplinLePodcasts,
  type ApplinLePodcastEpisode,
} from "@/lib/editorial/applinLePodcasts";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

export const revalidate = 86400;

const title = "Applin Carreiras — Guias Práticos de Currículo e Emprego";
const description =
  "Modelos práticos de currículo, mensagens para WhatsApp e orientações para profissionais maduros, autônomos e ofícios essenciais.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: {
    canonical: "https://applin.com.br/",
    types: {
      "application/rss+xml": "https://applin.com.br/feed.xml",
    },
  },
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin Carreiras",
    locale: "pt_BR",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: title }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: { index: true, follow: true },
  verification: {
    other: {
      "msvalidate.01": "4BDACA152F36BE52B03A2483FF157688",
    },
  },
};

export default async function HomePage() {

  let livePosts: readonly BlogRegistryPost[];
  let mostReadSlugs: string[] = [];
  let indicators: readonly WorkerIndicator[] = FALLBACK_INDICATORS;
  let videos: readonly EditorialVideoItem[] = getFallbackEditorialVideos();
  let podcasts: readonly ApplinLePodcastEpisode[] = getAllApplinLePodcasts();
  let webStories: readonly WebStoryRecord[] = [];
  try {
    const [postsResult, mostReadResult, indicatorsResult, videosResult, podcastsResult, webStoriesResult] =
      await Promise.all([
        fetchLiveEditorialPosts(),
        fetchMostReadSlugs(),
        fetchWorkerIndicators(),
        fetchLiveEditorialVideos(),
        getLiveApplinLePodcasts(),
        fetchPublishedWebStories(5),
      ]);
    livePosts = postsResult as readonly BlogRegistryPost[];
    mostReadSlugs = mostReadResult;
    indicators = indicatorsResult;
    videos = videosResult;
    podcasts = podcastsResult.length > 0 ? podcastsResult : getAllApplinLePodcasts();
    webStories = webStoriesResult;
  } catch {
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const published = livePosts
    .filter((post) => post.status === "published" && post.locale === "pt-BR" && post.type !== "news")
    .toSorted((first, second) => (Date.parse(second.updatedAt || second.publishedAt || "") || 0) - (Date.parse(first.updatedAt || first.publishedAt || "") || 0));

  return (
    <>
      <StructuredData data={buildEditorialHomeStructuredData(published.slice(0, 10))} />
      <InstitutionalLandingClient
        posts={livePosts}
        mostReadSlugs={mostReadSlugs}
        indicators={indicators}
        videos={videos}
        podcasts={podcasts}
        webStories={webStories}
      />
    </>
  );
}
