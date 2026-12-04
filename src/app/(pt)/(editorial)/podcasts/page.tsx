import type { Metadata } from "next";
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Podcast Applin Lê | Applin Carreiras",
  description:
    "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo, WhatsApp, trabalho autônomo e carreira 45+.",
  alternates: {
    canonical: `${SITE_URL}/podcasts`,
  },
  openGraph: {
    title: "Podcast Applin Lê | Applin Carreiras",
    description:
      "Ouça os episódios do podcast Applin Lê narrados por Dora Ramos: guias práticos em áudio sobre currículo, WhatsApp, trabalho autônomo e carreira 45+.",
    url: `${SITE_URL}/podcasts`,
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

export default async function PodcastsHubPage() {
  const publishedArticles = (await fetchLiveEditorialPosts()).filter((p) => p.status === "published");
  const articleMap = new Map(publishedArticles.map((a) => [a.slug, a]));

  const rawEpisodes = await getLiveApplinLePodcasts();
  const episodes: PodcastHubEpisodeItem[] = rawEpisodes.map((ep, index) => {
    const linkedArticle = articleMap.get(ep.slug);
    const epNum = String(rawEpisodes.length - index).padStart(2, "0");

    return {
      slug: ep.slug,
      title: ep.title,
      description: ep.description,
      spotifyUrl: ep.spotifyUrl,
      amazonMusicUrl: ep.amazonMusicUrl,
      rssContentUrl: ep.rssContentUrl,
      audioUrl: ep.audioUrl,
      durationLabel: ep.durationLabel,
      durationIso: ep.durationIso,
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
        </div>
      </StickySectionHero>

      {/* ─── Corpo: Lista 1 Coluna + Sidebar AdSense (Desktop) + Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-8">
            <PodcastHubClient episodes={episodes} />
          </div>
          <aside className="hidden lg:block lg:col-span-4 sticky top-24">
            <AdSenseSidebar className="!my-0" />
          </aside>
        </div>

        <AdSenseDisplay className="!my-6 lg:hidden" />

        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData data={buildPodcastsHubSchema(rawEpisodes)} />
    </main>
  );
}
