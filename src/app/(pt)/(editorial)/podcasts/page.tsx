import type { Metadata } from "next";
import { cache } from "react";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import PodcastHubClient, { type PodcastHubEpisodeItem } from "@/components/editorial/PodcastHubClient";
import {
  GlobalPodcastProvider,
  PodcastFooterSpacer,
} from "@/components/editorial/GlobalPodcastProvider";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData, { buildPodcastsHubSchema } from "@/components/seo/StructuredData";
import {
  getLiveApplinLePodcasts,
  parseIsoDurationSeconds,
} from "@/lib/editorial/applinLePodcasts";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { resolveHubItemSection } from "@/lib/editorial/hubClusters";
import { resolvePostSections } from "@/lib/editorial/taxonomy";

export const revalidate = 86400;

const SITE_URL = "https://applin.com.br";
const PODCASTS_CANONICAL_URL = `${SITE_URL}/podcasts`;
const DEFAULT_PODCAST_COVER = "https://cdn.applin.com.br/podcast/applin-le-podcast-cover-3000x3000.png";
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
  alternates: { canonical: PODCASTS_CANONICAL_URL },
  openGraph: {
    title: "Podcast Applin Lê | Applin Carreiras",
    description:
      "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo, WhatsApp, trabalho autônomo e carreira 45+.",
    url: PODCASTS_CANONICAL_URL,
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

export async function generateMetadata(): Promise<Metadata> {
  return metadata;
}

export default async function PodcastsHubPage() {
  const [rawEpisodes, articles] = await Promise.all([
    getPodcasts(),
    fetchLiveEditorialPosts(),
  ]);
  const publishedArticles = articles.filter((p) => p.status === "published");
  const articleMap = new Map(publishedArticles.map((a) => [a.slug, a]));

  const episodes: PodcastHubEpisodeItem[] = rawEpisodes.map((ep, index) => {
    const linkedArticle = articleMap.get(ep.slug);
    const epNum = String(rawEpisodes.length - index).padStart(2, "0");
    const linkedSection = linkedArticle ? resolvePostSections(linkedArticle).section : undefined;
    const section = resolveHubItemSection({
      section: linkedSection,
      slug: ep.slug,
      category: linkedArticle?.category,
      title: ep.title,
      description: ep.description,
    });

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
      section,
    };
  });

  return (
    <GlobalPodcastProvider>
    <div>
      <StickySectionHero
        title="Podcast Applin Lê"
        className="border-b border-white/10 bg-[#0A2540] py-8 text-white sm:py-12"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h1 className="font-heading text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
              Podcast Applin Lê
            </h1>
            <p className="mt-3 text-base leading-relaxed text-slate-200 sm:text-lg">
              Guias em áudio sobre currículo, emprego e carreira, narrados por <strong>Dora Ramos</strong>.
            </p>
          </div>
        </div>
      </StickySectionHero>

      {/* ─── Corpo Full-Width por Clusters (Padrão /videos e /web-stories) ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <PodcastHubClient episodes={episodes} />

        <div className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-zinc-200 dark:border-zinc-800 pt-5 text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-medium text-zinc-700 dark:text-zinc-300">Disponível também em:</span>
          <ul aria-label="Plataformas do podcast" className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {PODCAST_LINKS.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className="font-semibold text-[#0A2540] dark:text-zinc-100 hover:text-[#BA2221] dark:hover:text-red-400 hover:underline"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <AdSenseDisplay className="!my-8" />

        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData
        data={buildPodcastsHubSchema(
          rawEpisodes,
          PODCASTS_CANONICAL_URL,
          rawEpisodes.length,
        )}
      />
      <PodcastFooterSpacer />
    </div>
    </GlobalPodcastProvider>
  );
}
