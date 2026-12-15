import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ClusterHubClient from "@/components/editorial/ClusterHubClient";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import WebStoriesStripSection from "@/components/editorial/WebStoriesStripSection";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";
import {
  fetchPublishedWebStories,
  filterWebStoriesForSection,
} from "@/lib/editorial/webStoriesService";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import {
  EDITORIAL_SECTIONS,
  EDITORIAL_SECTION_BY_SLUG,
  getEditorialSectionForPost,
  type EditorialSection,
} from "@/lib/editorial/taxonomy";
import {
  BLOG_SITE_URL,
  RSS_FEED_ALTERNATE_TYPES,
  buildIndexableRobots,
  getBlogPostUrl,
} from "@/lib/seo/blog";

export const revalidate = 3600;

const MONTH_1_PROFESSION_PILOTS = [
  { slug: "curriculo-para-porteiro", label: "Porteiro", cbo: "CBO 5174-10" },
  { slug: "curriculo-para-vigilante", label: "Vigilante", cbo: "CBO 5173-30" },
  { slug: "curriculo-cuidador-de-idosos", label: "Cuidador de Idosos", cbo: "CBO 5162-10" },
  { slug: "curriculo-para-diarista-e-faxineira", label: "Diarista e Faxineira", cbo: "CBO 5121-20/15" },
  { slug: "curriculo-para-motorista", label: "Motorista", cbo: "CBO 7823-10 / 7825-10" },
  { slug: "curriculo-para-auxiliar-de-limpeza", label: "Auxiliar de Limpeza", cbo: "CBO 5143-20" },
  { slug: "curriculo-para-cozinheira", label: "Cozinheira", cbo: "CBO 5132-05/10" },
  { slug: "curriculo-para-recepcionista", label: "Atendente e Recepcionista", cbo: "CBO 4221-05" },
] as const;

interface EditorialSectionPageProps {
  params: Promise<{ section: string }>;
}

export function generateStaticParams() {
  return EDITORIAL_SECTIONS.map(({ slug }) => ({ section: slug }));
}

function getSection(slug: string) {
  return EDITORIAL_SECTION_BY_SLUG[slug as EditorialSection];
}

export async function generateMetadata({ params }: EditorialSectionPageProps): Promise<Metadata> {
  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) return {};

  const canonicalUrl = `${BLOG_SITE_URL}/${section.slug}`;
  const title = `${section.label} | Applin Carreiras`;
  return {
    title,
    description: section.description,
    alternates: { canonical: canonicalUrl, types: RSS_FEED_ALTERNATE_TYPES },
    robots: buildIndexableRobots(true),
    openGraph: {
      title,
      description: section.description,
      url: canonicalUrl,
      type: "website",
      siteName: "Applin Carreiras",
      locale: "pt_BR",
      images: [{ url: `${BLOG_SITE_URL}/opengraph-image`, width: 1200, height: 630, alt: title }],
    },
  };
}

function parseTimestamp(article: BlogRegistryPost): number {
  return Date.parse(article.updatedAt || article.publishedAt || "") || 0;
}

export default async function EditorialSectionPage({ params }: EditorialSectionPageProps) {
  const { section: slug } = await params;
  const section = getSection(slug);
  if (!section) notFound();

  const [postsResult, allStories] = await Promise.all([
    fetchLiveEditorialPosts().catch((err) => {
      console.warn(`[EditorialSectionPage:${slug}] Fallback para registro local:`, err);
      return blogPostsFromRegistry as readonly BlogRegistryPost[];
    }),
    fetchPublishedWebStories(48),
  ]);
  const livePosts = postsResult as readonly BlogRegistryPost[];

  const publishedAll = livePosts
    .filter((article) => article.status === "published" && article.locale === "pt-BR")
    .toSorted((a, b) => parseTimestamp(b) - parseTimestamp(a));
  const sectionArticles = publishedAll.filter(
    (article) => getEditorialSectionForPost(article) === section.slug,
  );
  const sectionStories = filterWebStoriesForSection(allStories, sectionArticles, section.slug, 4);
  const guideArticles = publishedAll.filter((article) => article.type !== "news");
  const canonicalUrl = `${BLOG_SITE_URL}/${section.slug}`;
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${canonicalUrl}#webpage`,
        url: canonicalUrl,
        name: `${section.label} | Applin Carreiras`,
        description: section.description,
        inLanguage: "pt-BR",
        isPartOf: { "@id": `${BLOG_SITE_URL}/#website` },
        breadcrumb: { "@id": `${canonicalUrl}#breadcrumb` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${canonicalUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Início", item: `${BLOG_SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: section.label, item: canonicalUrl },
        ],
      },
      {
        "@type": "ItemList",
        "@id": `${canonicalUrl}#itemlist`,
        numberOfItems: sectionArticles.length,
        itemListElement: sectionArticles.slice(0, 20).map((article, index) => ({
          "@type": "ListItem",
          position: index + 1,
          url: `${BLOG_SITE_URL}${getBlogPostUrl(article)}`,
          name: article.title,
        })),
      },
    ],
  };

  return (
    <div>
      <StickySectionHero title={section.label}>
        <div className="absolute -right-20 -top-20 h-96 w-96 rounded-full bg-red-600/15 blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 h-80 w-80 rounded-full bg-blue-500/15 blur-2xl pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">
            {section.label}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-300 sm:text-base">
            {section.description}
          </p>
        </div>
      </StickySectionHero>
      <div className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 lg:px-8 space-y-8">
        {section.slug === "oficios-e-curriculo" && (
          <section
            aria-labelledby="guias-por-profissao-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                  Cluster Principal · Ofícios Essenciais
                </p>
                <h2
                  id="guias-por-profissao-heading"
                  className="mt-1 font-serif text-2xl font-bold text-[#0A2540]"
                >
                  Guias por Profissão
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Modelos prontos com CBO atualizado, média salarial e palavras-chave que passam nos filtros de seleção.
                </p>
              </div>
              <Link
                href="/negocios-e-mei"
                className="text-sm font-semibold text-[#0A2540] hover:underline shrink-0"
              >
                Ver guias de autônomos e MEI →
              </Link>
            </div>
            <ul className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {MONTH_1_PROFESSION_PILOTS.map((pilot) => {
                const published = publishedAll.find((a) => a.slug === pilot.slug);
                if (!published) {
                  return (
                    <li
                      key={pilot.slug}
                      className="rounded-xl border border-dashed border-slate-200 bg-slate-50/60 px-4 py-3 text-slate-500"
                    >
                      <span className="block text-xs font-semibold uppercase tracking-wide">
                        {pilot.cbo}
                      </span>
                      <span className="mt-0.5 block font-serif text-base font-bold text-slate-700">
                        Currículo para {pilot.label}
                      </span>
                      <span className="mt-1 inline-block text-xs text-slate-500">
                        Em produção editorial
                      </span>
                    </li>
                  );
                }
                return (
                  <li key={pilot.slug}>
                    <Link
                      href={getBlogPostUrl(published)}
                      className="block h-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-3 transition hover:border-[#0A2540] hover:bg-white"
                    >
                      <span className="block text-xs font-semibold uppercase tracking-wide text-[#BA2221]">
                        {pilot.cbo}
                      </span>
                      <span className="mt-0.5 block font-serif text-base font-bold text-[#0A2540]">
                        Currículo para {pilot.label}
                      </span>
                      <span className="mt-1 inline-block text-xs font-medium text-slate-600">
                        Ler guia completo →
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}
        {(section.slug === "oficios-e-curriculo" || section.slug === "carreira") && (
          <section
            aria-labelledby="guias-essenciais-heading"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs"
          >
            <h2
              id="guias-essenciais-heading"
              className="font-serif text-xl font-bold text-[#0A2540]"
            >
              Guias Essenciais de Currículo e Envio pelo Celular
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Respostas diretas e modelos prontos para as dúvidas mais buscadas por quem está se candidatando.
            </p>
            <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "/blog/como-colocar-trabalho-autonomo-no-curriculo", label: "Como colocar trabalho autônomo e bicos no currículo" },
                { href: "/blog/como-enviar-curriculo-pelo-whatsapp", label: "Como enviar currículo pelo WhatsApp em PDF" },
                { href: "/blog/curriculo-para-servicos-gerais", label: "Modelo de currículo para serviços gerais" },
                { href: "/blog/como-colocar-cnh-no-curriculo", label: "Como e onde colocar CNH no currículo" },
                { href: "/blog/foto-no-curriculo-e-obrigatorio", label: "Currículo precisa ter foto? Quando evitar" },
                { href: "/blog/curriculo-para-auxiliar-de-limpeza", label: "Currículo de auxiliar de limpeza pronto" },
                { href: "/blog/curriculo-operador-de-caixa", label: "Currículo de operador de caixa: objetivo e funções" },
                { href: "/blog/curriculo-para-eletricista", label: "Currículo de eletricista predial e industrial" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="block h-full rounded-xl border border-slate-200 bg-slate-50/40 px-4 py-3 text-sm font-semibold text-[#0A2540] transition hover:border-[#0A2540] hover:bg-white hover:text-[#BA2221]"
                  >
                    {item.label} →
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ClusterHubClient
          articles={sectionArticles}
          searchPlaceholder={`Buscar em ${section.label.toLowerCase()}...`}
          clusterLabel={section.label}
        />
        <WebStoriesStripSection
          stories={sectionStories}
          heading={`Web Stories em ${section.label}`}
          description={`Resumos visuais rápidos sobre ${section.label.toLowerCase()} para ler no celular.`}
          maxItems={4}
        />
        <AdSenseDisplay className="!my-6" />
        <ToolsGuidesFeed articles={guideArticles} />
      </div>
      <StructuredData data={structuredData} />
    </div>
  );
}
