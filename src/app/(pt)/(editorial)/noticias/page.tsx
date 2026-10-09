import type { Metadata } from 'next';
import HeroFeatureSection from "@/components/editorial/HeroFeatureSection";
import RecentPublicationsSection from "@/components/editorial/RecentPublicationsSection";
import SecondaryArticlesGrid from "@/components/editorial/SecondaryArticlesGrid";
import ThemeSection from "@/components/editorial/ThemeSection";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import { buildNewsEditorialData } from "@/lib/editorial/homeData";

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  metadataBase: new URL('https://applin.com.br'),
  title: 'Notícias | Applin',
  description: 'Acompanhe as últimas notícias sobre recrutamento, currículo e mercado de trabalho.',
  alternates: { canonical: 'https://applin.com.br/noticias' },
  openGraph: {
    title: 'Notícias | Applin',
    description: 'Acompanhe as últimas notícias sobre recrutamento, currículo e mercado de trabalho.',
    url: 'https://applin.com.br/noticias',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
    images: [{ url: 'https://applin.com.br/opengraph-image', width: 1200, height: 630, alt: 'Notícias | Applin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Notícias | Applin',
    description: 'Acompanhe as últimas notícias sobre recrutamento, currículo e mercado de trabalho.',
    images: ['https://applin.com.br/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

const sectionTitles: Record<string, string> = {
  curriculo: "Currículo",
  carreira: "Carreira",
  emprego: "Emprego",
  profissoes: "Profissões",
  "mercado-de-trabalho": "Mercado de trabalho",
};
const sectionOrder = ["curriculo", "carreira", "emprego", "profissoes", "mercado-de-trabalho"];

export default async function NewsHubPage() {
  let livePosts: readonly BlogRegistryPost[];
  try {
    livePosts = (await fetchLiveEditorialPosts()) as readonly BlogRegistryPost[];
  } catch (err) {
    console.warn("[NewsHubPage] Fallback para registro local:", err);
    livePosts = blogPostsFromRegistry as readonly BlogRegistryPost[];
  }
  const data = buildNewsEditorialData(livePosts);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Notícias | Applin',
    breadcrumb: {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: 'https://applin.com.br',
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Notícias',
          item: 'https://applin.com.br/noticias',
        },
      ],
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="mx-auto max-w-7xl space-y-14 px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-4">
          <h1 className="text-3xl font-bold tracking-tight text-foreground md:text-5xl">Notícias</h1>
          <p className="mt-4 text-muted-foreground">Últimas notícias sobre recrutamento, processos seletivos e mercado de trabalho.</p>
        </div>
        
        {data.featured && (
          <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
            <HeroFeatureSection featured={data.featured} headingLevel="h2" />
            <SecondaryArticlesGrid secondary={data.secondary} />
          </div>
        )}
        
        <RecentPublicationsSection recent={data.recent} />
        
        {sectionOrder.map((section) => (
          <ThemeSection
            key={section}
            title={sectionTitles[section]}
            anchorId={section}
            articles={data.byTheme[section] ?? []}
          />
        ))}
      </div>
    </>
  );
}
