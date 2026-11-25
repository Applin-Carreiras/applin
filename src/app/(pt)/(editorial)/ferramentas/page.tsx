import type { Metadata } from "next";
import ToolInteractiveSearch from "@/components/editorial/ToolInteractiveSearch";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import StructuredData, { buildToolsHubSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ferramentas | Applin",
  description:
    "Explore as ferramentas gratuitas do Applin: calculadoras trabalhistas, geradores de mensagem e modelos práticos para sua carreira.",
  alternates: {
    canonical: `${SITE_URL}/ferramentas`,
  },
  openGraph: {
    title: "Ferramentas | Applin",
    description: "Explore as ferramentas do Applin.",
    url: `${SITE_URL}/ferramentas`,
    type: "website",
    siteName: "Applin Carreiras",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ferramentas | Applin",
    description: "Explore as ferramentas do Applin.",
  },
};

export default function ToolsHubPage() {
  const publishedArticles = blogPostsFromRegistry.filter((p) => p.status === "published");

  return (
    <main className="min-h-screen pb-16 md:pb-24">
      {/* ─── Cabeçalho Escuro Minimalista (Estilo InfoMoney) ─── */}
      <section className="bg-[#0A2540] text-white py-10 sm:py-12 px-4 sm:px-6 lg:px-8 border-b border-white/10 shadow-sm">
        <div className="mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Ferramentas
          </h1>
          <p className="mt-2 text-sm sm:text-base text-zinc-300">
            Explore as ferramentas do Applin
          </p>
        </div>
      </section>

      {/* ─── Corpo: Busca + Grade 4 Colunas + Feed de Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* Campo de Busca + Grid de Cards */}
        <ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />

        {/* Feed "Últimos Guias e Artigos" com Botão "Carregar mais" */}
        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData data={buildToolsHubSchema()} />
    </main>
  );
}
