import type { Metadata } from "next";
import EditorPicksSection from "@/components/editorial/EditorPicksSection";
import HeroFeatureSection from "@/components/editorial/HeroFeatureSection";
import RecentPublicationsSection from "@/components/editorial/RecentPublicationsSection";
import SecondaryArticlesGrid from "@/components/editorial/SecondaryArticlesGrid";
import ThemeSection from "@/components/editorial/ThemeSection";
import StructuredData, { buildEditorialHomeStructuredData } from "@/components/seo/StructuredData";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { buildHomeEditorialData, buildNewsEditorialData } from "@/lib/editorial/homeData";

export const revalidate = 3600;

const title = "Applin — Portal Editorial | Notícias, Guias de Currículo e Mercado de Trabalho";
const description =
  "O portal editorial completo com as últimas notícias sobre contratações, tendências de mercado, guias práticos de currículo ATS e orientação profissional.";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title,
  description,
  alternates: { canonical: "https://applin.com.br/" },
  openGraph: {
    title,
    description,
    url: "https://applin.com.br/",
    type: "website",
    siteName: "Applin",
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
};

const sectionTitles: Record<string, string> = {
  curriculo: "Currículo",
  carreira: "Carreira",
  emprego: "Emprego",
  profissoes: "Profissões",
  "mercado-de-trabalho": "Mercado de trabalho",
};
const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

export default async function EditorialHomePage() {
  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[EditorialHomePage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }
  const data = buildHomeEditorialData(livePosts);
  const newsData = buildNewsEditorialData(livePosts);

  return (
    <>
      <StructuredData data={buildEditorialHomeStructuredData(data.recent)} />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
        {/* Destaque principal do portal e grade secundária */}
        <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
          <HeroFeatureSection featured={data.featured} />
          <SecondaryArticlesGrid secondary={data.secondary} />
        </div>

        {/* Notícias em destaque do portal */}
        {newsData.recent.length > 0 && (
          <ThemeSection
            title="Últimas Notícias"
            anchorId="ultimas-noticias"
            articles={newsData.recent.slice(0, 3)}
          />
        )}

        {/* Publicações recentes de todos os temas */}
        <RecentPublicationsSection recent={data.recent} />

        {/* Seções por categoria temática */}
        {sectionOrder.map((section) => (
          <ThemeSection
            key={section}
            title={sectionTitles[section]}
            anchorId={section}
            articles={data.byTheme[section] ?? []}
          />
        ))}

        {/* Escolhas da equipe editorial */}
        <EditorPicksSection editorPicks={data.editorPicks} />
      </div>
    </>
  );
}
