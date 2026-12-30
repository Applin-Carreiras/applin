import type { Metadata } from "next";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import WebStoriesHubClient, {
  type WebStoryHubItem,
} from "@/components/editorial/WebStoriesHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { fetchPublishedWebStories } from "@/lib/editorial/webStoriesService";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { resolveHubItemSection } from "@/lib/editorial/hubClusters";
import { resolvePostSections } from "@/lib/editorial/taxonomy";
import {
  blogPostsFromRegistry,
  type BlogRegistryPost,
} from "@/lib/editorial/registry";
import { BLOG_SITE_URL, buildIndexableRobots } from "@/lib/seo/blog";
import { getWebStoryUrl, type WebStoryRecord } from "@/lib/editorial/webStories";

export const revalidate = 86400;

const WEB_STORIES_HUB_URL = `${BLOG_SITE_URL}/web-stories`;

export const metadata: Metadata = {
  title: "Web Stories de Carreira, Trabalho e Benefícios | Applin",
  description:
    "Resumos visuais rápidos sobre direitos trabalhistas, salário mínimo, benefícios, vagas e currículo para ler no celular.",
  alternates: {
    canonical: WEB_STORIES_HUB_URL,
  },
  robots: buildIndexableRobots(true),
  openGraph: {
    title: "Web Stories de Carreira, Trabalho e Benefícios | Applin",
    description:
      "Resumos visuais rápidos sobre direitos trabalhistas, salário mínimo, benefícios, vagas e currículo.",
    url: WEB_STORIES_HUB_URL,
    type: "website",
    siteName: "Applin",
    locale: "pt_BR",
  },
};

export default async function WebStoriesHubPage() {
  const stories: WebStoryRecord[] = await fetchPublishedWebStories(48);

  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[WebStoriesHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }

  const guideArticles = livePosts.filter(
    (article) =>
      article.status === "published" &&
      article.locale === "pt-BR" &&
      article.type !== "news",
  );

  const postBySlug = new Map(livePosts.map((post) => [post.slug, post]));
  const hubStories: WebStoryHubItem[] = stories.map((story) => {
    const linkedPost =
      (story.sourceSlug ? postBySlug.get(story.sourceSlug) : undefined) ??
      postBySlug.get(story.slug);
    const linkedSection = linkedPost ? resolvePostSections(linkedPost).section : undefined;
    const section = resolveHubItemSection({
      section: linkedSection,
      slug: story.slug,
      sourceSlug: story.sourceSlug,
      category: story.category,
      title: story.title,
      description: story.description,
      tags: story.tags,
    });
    return { ...story, section };
  });

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${WEB_STORIES_HUB_URL}#collection`,
        url: WEB_STORIES_HUB_URL,
        name: "Web Stories de Carreira, Trabalho e Benefícios | Applin",
        description:
          "Resumos visuais rápidos sobre direitos trabalhistas, salário mínimo, benefícios e mercado de trabalho.",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        publisher: { "@id": `${BLOG_SITE_URL}/#organization` },
      },
      {
        "@type": "ItemList",
        itemListElement: stories.map((story, idx) => ({
          "@type": "ListItem",
          position: idx + 1,
          url: getWebStoryUrl(story.slug),
          name: story.title,
        })),
      },
    ],
  };

  return (
    <div>
      <StructuredData data={structuredData} />
      <StickySectionHero title="Web Stories">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Web Stories
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Resumos visuais diretos ao ponto sobre mercado de trabalho, benefícios,
            salários e currículo, feitos para leitura rápida no celular pelo{" "}
            <strong>Applin Carreiras</strong>.
          </p>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        <WebStoriesHubClient stories={hubStories} />

        <AdSenseDisplay className="!my-6" />

        <ToolsGuidesFeed articles={guideArticles} />
      </div>
    </div>
  );
}
