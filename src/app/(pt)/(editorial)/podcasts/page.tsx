import type { Metadata } from "next";
import Image from "next/image";
import { cache } from "react";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import PodcastHubClient, { type PodcastHubEpisodeItem } from "@/components/editorial/PodcastHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay, AdSenseSidebar } from "@/components/blog/AdSenseUnit";
import StructuredData, { buildPodcastsHubSchema } from "@/components/seo/StructuredData";
import {
  getLiveApplinLePodcasts,
  parseIsoDurationSeconds,
} from "@/lib/editorial/applinLePodcasts";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";

export const revalidate = 86400;

const SITE_URL = "https://applin.com.br";
const DEFAULT_PODCAST_COVER = "https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png";
const EPISODES_PER_PAGE = 20;
const getPodcasts = cache(() => getLiveApplinLePodcasts());
const PODCAST_LINKS = [
  { label: "Spotify", href: "https://open.spotify.com/show/3VCCg9Y52zlIPDSymVJqWR" },
  { label: "Amazon Music", href: "https://music.amazon.com.br/podcasts/746e113e-0e1a-441f-bae4-812c1ec5c990/applin-lê-carreiras-currículo-e-emprego" },
  { label: "Feed RSS", href: "https://cdn.applin.com.br/podcast/feed.xml" },
];

const metadata: Metadata = {
  title: "Podcast Applin Lê | Applin Carreiras",
  description:
    "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo, WhatsApp, trabalho autônomo e carreira 45+.",
  openGraph: {
    title: "Podcast Applin Lê | Applin Carreiras",
    description:
      "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo, WhatsApp, trabalho autônomo e carreira 45+.",
    type: "website",
    siteName: "Applin Carreiras",
    images: [{ url: DEFAULT_PODCAST_COVER, width: 3000, height: 3000, alt: "Podcast Applin Lê" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Podcast Applin Lê | Applin Carreiras",
    description:
      "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo e emprego.",
  },
};

interface PodcastsHubPageProps {
  searchParams?: Promise<{ page?: string | string[] }>;
}

function getPagination(page: string | string[] | undefined, episodeCount: number) {
  const totalPages = Math.max(1, Math.ceil(episodeCount / EPISODES_PER_PAGE));
  const requestedPage = typeof page === "string" && /^\d+$/.test(page) ? Number(page) : 1;
  const currentPage = Math.max(1, Math.min(requestedPage, totalPages));
  const startIndex = (currentPage - 1) * EPISODES_PER_PAGE;
  const canonical = `${SITE_URL}/podcasts${currentPage > 1 ? `?page=${currentPage}` : ""}`;
  return { currentPage, totalPages, startIndex, canonical };
}

export async function generateMetadata({ searchParams }: PodcastsHubPageProps = {}): Promise<Metadata> {
  const [params, episodes] = await Promise.all([searchParams, getPodcasts()]);
  const { canonical } = getPagination(params?.page, episodes.length);
  return {
    ...metadata,
    alternates: { canonical },
    openGraph: { ...metadata.openGraph, url: canonical },
  };
}

export default async function PodcastsHubPage({ searchParams }: PodcastsHubPageProps = {}) {
  const [params, rawEpisodes, articles] = await Promise.all([
    searchParams,
    getPodcasts(),
    fetchLiveEditorialPosts(),
  ]);
  const { currentPage, totalPages, startIndex, canonical } = getPagination(params?.page, rawEpisodes.length);
  const endIndex = startIndex + EPISODES_PER_PAGE;
  const publishedArticles = articles.filter((p) => p.status === "published");
  const articleMap = new Map(publishedArticles.map((a) => [a.slug, a]));

  const episodes: PodcastHubEpisodeItem[] = rawEpisodes.map((ep, index) => {
    const linkedArticle = articleMap.get(ep.slug);
    const epNum = String(rawEpisodes.length - index).padStart(2, "0");

    return {
      slug: ep.slug,
      title: ep.title,
      description: ep.description,
      audioUrl: ep.audioUrl,
      durationLabel: ep.durationLabel,
      totalSeconds: parseIsoDurationSeconds(ep.durationIso),
      publishedAt: ep.publishedAt,
      audioPersona: ep.audioPersona,
      episodeNumber: `#${epNum}`,
      coverImage: linkedArticle?.media?.coverHorizontal ?? DEFAULT_PODCAST_COVER,
      categoryLabel: linkedArticle?.category ?? "Carreira & Currículo",
    };
  });

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      <StickySectionHero
        title="Podcast Applin Lê"
        className="border-b border-white/10 bg-[#0A2540] py-8 text-white sm:py-12"
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Podcast Applin Lê
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg">
              Guias em áudio sobre currículo, emprego e carreira, narrados por <strong>Dora Ramos</strong>.
            </p>
            <ul aria-label="Plataformas do podcast" className="mt-4 flex flex-wrap gap-2">
              {PODCAST_LINKS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    className="inline-flex min-h-11 items-center rounded-lg border border-white/40 px-4 text-sm font-semibold text-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <Image
            src={DEFAULT_PODCAST_COVER}
            alt=""
            width={160}
            height={160}
            className="hidden size-40 shrink-0 rounded-xl border border-white/25 object-cover lg:block"
          />
        </div>
      </StickySectionHero>

      {/* ─── Corpo: Lista 1 Coluna + Sidebar AdSense (Desktop) + Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[minmax(0,1fr)_160px] 2xl:grid-cols-[minmax(0,1fr)_300px]">
          <div className="min-w-0">
            <PodcastHubClient
              episodes={episodes.slice(startIndex, endIndex)}
              allEpisodes={episodes}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </div>
          <AdSenseSidebar hideEmptyFrame />
        </div>

        <AdSenseDisplay className="!my-6 xl:hidden" />

        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData
        data={buildPodcastsHubSchema(
          rawEpisodes.slice(startIndex, endIndex),
          canonical,
          rawEpisodes.length - startIndex,
        )}
      />
    </main>
  );
}
