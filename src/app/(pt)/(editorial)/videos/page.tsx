import type { Metadata } from "next";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import VideosHubClient from "@/components/editorial/VideosHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialVideos } from "@/lib/editorial/videos";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  blogPostsFromRegistry,
  type BlogRegistryPost,
} from "@/lib/editorial/registry";
import { BLOG_SITE_URL, buildIndexableRobots } from "@/lib/seo/blog";

export const revalidate = 1800;

const VIDEOS_HUB_URL = `${BLOG_SITE_URL}/videos`;

export const metadata: Metadata = {
  title: "Vídeos Curtos sobre Currículo, Carreira e Emprego | Applin",
  description:
    "Assista aos vídeos curtos e dicas práticas do canal Applin Carreiras sobre currículo, WhatsApp, entrevistas, carreira 50+ e trabalho autônomo.",
  alternates: {
    canonical: VIDEOS_HUB_URL,
  },
  robots: buildIndexableRobots(true),
  openGraph: {
    title: "Vídeos Curtos sobre Currículo, Carreira e Emprego | Applin",
    description:
      "Vídeos curtos e orientações práticas do canal Applin Carreiras sobre currículo, entrevistas e mercado de trabalho.",
    url: VIDEOS_HUB_URL,
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
  },
};

export default async function VideosHubPage() {
  const videos = await fetchLiveEditorialVideos();

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[VideosHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const guideArticles = livePosts.filter(
    (article) =>
      article.status === "published" &&
      article.locale === "pt-BR" &&
      article.type !== "news",
  );

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${VIDEOS_HUB_URL}#collection`,
        url: VIDEOS_HUB_URL,
        name: "Vídeos Curtos sobre Currículo, Carreira e Emprego | Applin",
        description:
          "Acervo organizado por temas com vídeos curtos do canal Applin Carreiras sobre currículo, WhatsApp, carreira 50+ e trabalho autônomo.",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        publisher: { "@id": `${BLOG_SITE_URL}/#organization` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${VIDEOS_HUB_URL}#breadcrumb`,
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Início",
            item: `${BLOG_SITE_URL}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Vídeos",
            item: VIDEOS_HUB_URL,
          },
        ],
      },
    ],
  };

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      <StructuredData data={structuredData} />
      <StickySectionHero title="Vídeos">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Vídeos
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Dicas rápidas e orientações práticas do canal{" "}
            <strong>Applin Carreiras</strong> organizadas por tema para você
            assistir direto no portal.
          </p>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <VideosHubClient videos={videos} />

        <AdSenseDisplay className="!my-6" />

        <ToolsGuidesFeed articles={guideArticles} />
      </div>
    </main>
  );
}
