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
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      {/* ─── Cabeçalho Elegante com Textura Sutil e Ondas de Luz (Mockup Hydrogen) ─── */}
      <section className="relative bg-[#0A2540] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10 shadow-sm overflow-hidden">
        {/* Glow decorativo de fundo */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-semibold text-sky-200 mb-3 backdrop-blur-xs border border-white/15">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Utilitários Práticos de Empregabilidade
          </div>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Ferramentas
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            Explore as ferramentas gratuitas do Applin para simular direitos, gerar mensagens e acelerar sua recolocação.
          </p>
        </div>
      </section>

      {/* ─── Corpo: Busca + Grade de Cards Vivos + Feed de Guias ─── */}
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
