import type { Metadata } from "next";
import EditorPicksSection from "@/components/editorial/EditorPicksSection";
import HeroFeatureSection from "@/components/editorial/HeroFeatureSection";
import RecentPublicationsSection from "@/components/editorial/RecentPublicationsSection";
import SecondaryArticlesGrid from "@/components/editorial/SecondaryArticlesGrid";
import ThemeSection from "@/components/editorial/ThemeSection";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import StructuredData, { buildEditorialHomeStructuredData } from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { buildHomeEditorialData } from "@/lib/editorial/homeData";
import { buildBlogHubMetadata } from "./BlogRouteViews";

export const revalidate = 3600;
export const metadata: Metadata = buildBlogHubMetadata("pt-BR");

const sectionTitles: Record<string, string> = {
  curriculo: "Currículo",
  carreira: "Carreira",
  emprego: "Emprego",
  profissoes: "Profissões",
  "mercado-de-trabalho": "Mercado de trabalho",
};
const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

export default async function BlogHubPage() {
  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[BlogHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }
  const data = buildHomeEditorialData(livePosts);
  return (
    <>
      <StructuredData data={buildEditorialHomeStructuredData(data.recent)} />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-2">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">Blog</h1>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Guias práticos, tutoriais de currículo ATS e análises para ajudar você a conquistar sua próxima vaga.
          </p>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <HeroFeatureSection featured={data.featured} headingLevel="h2" />
          <SecondaryArticlesGrid secondary={data.secondary} />
        </div>
        <RecentPublicationsSection recent={data.recent} />
        {sectionOrder.map((section) => (
          <ThemeSection
            key={section}
            title={sectionTitles[section]}
            anchorId={section}
            articles={data.byTheme[section] ?? []}
          />
        ))}
        <div className="py-2">
          <LeadCaptureCard
            variant="resume_kit"
            sourcePageType="blog_home"
            sourceSlug="blog-home"
          />
        </div>
        <EditorPicksSection editorPicks={data.editorPicks} />
      </div>
    </>
  );
}
