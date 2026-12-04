import type { Metadata } from "next";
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
      {/* ─── Cabeçalho Editorial (Padrão /ferramentas) ─── */}
      <StickySectionHero title="Podcast Applin Lê">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-red-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-blue-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Podcast Applin Lê
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Ensaios práticos em áudio narrados por <strong>Dora Ramos</strong> (5 a 9 minutos) para você ouvir no caminho do trabalho ou enquanto prepara o currículo. Sem jargões difíceis: orientações diretas sobre envio pelo WhatsApp, carreira acima dos 50 anos, trabalho autônomo e ofícios operacionais.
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
      </StickySectionHero>

      {/* ─── Corpo: Lista 1 Coluna + Sidebar AdSense (Desktop) + Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <PodcastHubClient
              episodes={episodes.slice(startIndex, endIndex)}
              allEpisodes={episodes}
              currentPage={currentPage}
              totalPages={totalPages}
            />
          </div>
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <AdSenseSidebar className="!my-0" />
          </aside>
        </div>

        <AdSenseDisplay className="!my-6 lg:hidden" />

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
