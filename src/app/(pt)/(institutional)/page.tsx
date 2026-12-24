import type { Metadata } from "next";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import InstitutionalLandingClient from "./InstitutionalLandingClient";
import StructuredData, {
  buildEditorialHomeStructuredData,
} from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts, fetchMostReadSlugs } from "@/lib/editorial/articleService";
import { toEditorialCardDto } from "@/lib/editorial/cardDto";
import { fetchPublishedWebStories } from "@/lib/editorial/webStoriesService";
import type { WebStoryRecord } from "@/lib/editorial/webStories";
import { fetchWorkerIndicators, FALLBACK_INDICATORS, type WorkerIndicator } from "@/lib/editorial/indicators";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  fetchProfissoesManifest,
  type ProfissaoDestaque,
} from "@/lib/editorial/profissoes";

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
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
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
  let webStories: readonly WebStoryRecord[] = [];
  let profissoesDestaque: readonly ProfissaoDestaque[] = [];
  let totalOcupacoesAtivas: number | undefined;
  try {
    const [
      postsResult,
      mostReadResult,
      indicatorsResult,
      webStoriesResult,
      profissoesManifest,
    ] = await Promise.all([
      fetchLiveEditorialPosts(),
      fetchMostReadSlugs(),
      fetchWorkerIndicators(),
      fetchPublishedWebStories(5),
      fetchProfissoesManifest().catch(() => null),
    ]);
    livePosts = (postsResult as readonly BlogRegistryPost[]).map((p) =>
      toEditorialCardDto(p, { includeBlur: false }),
    );
    mostReadSlugs = mostReadResult;
    indicators = indicatorsResult;
    webStories = webStoriesResult;
    if (profissoesManifest?.ocupacoes_destaque?.length) {
      profissoesDestaque = profissoesManifest.ocupacoes_destaque.slice(0, 8);
      totalOcupacoesAtivas = profissoesManifest.totais.ocupacoes_ativas;
    }
  } catch {
    livePosts = (blogPostsFromRegistry as readonly BlogRegistryPost[]).map((p) =>
      toEditorialCardDto(p, { includeBlur: false }),
    );
  }

  const published = livePosts
    .filter((post) => post.status === "published" && post.locale === "pt-BR" && post.type !== "news")
    .toSorted((first, second) => (Date.parse(second.updatedAt || second.publishedAt || "") || 0) - (Date.parse(first.updatedAt || first.publishedAt || "") || 0));

  return (
    <>
      <IndicatorsTickerBar indicators={indicators} />
      <StructuredData data={buildEditorialHomeStructuredData(published.slice(0, 10))} />
      <InstitutionalLandingClient
        posts={livePosts}
        mostReadSlugs={mostReadSlugs}
        indicators={indicators}
        webStories={webStories}
        profissoesDestaque={profissoesDestaque}
        totalOcupacoesAtivas={totalOcupacoesAtivas}
      />
    </>
  );
}
