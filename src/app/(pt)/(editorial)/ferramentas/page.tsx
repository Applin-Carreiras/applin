import type { Metadata } from "next";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ToolInteractiveSearch from "@/components/editorial/ToolInteractiveSearch";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData, { buildToolsHubSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ferramentas | Applin Carreiras",
  description:
    "Ferramentas práticas e simuladores do Applin Carreiras: cálculo de rescisão trabalhista CLT, gerador de objetivo para currículo ATS e mensagens para WhatsApp.",
  alternates: {
    canonical: `${SITE_URL}/ferramentas`,
  },
  openGraph: {
    title: "Ferramentas | Applin Carreiras",
    description:
      "Ferramentas práticas e simuladores do Applin Carreiras: cálculo de rescisão trabalhista CLT, gerador de objetivo para currículo ATS e mensagens para WhatsApp.",
    url: `${SITE_URL}/ferramentas`,
    type: "website",
    siteName: "Applin Carreiras",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ferramentas | Applin Carreiras",
    description:
      "Ferramentas práticas e simuladores do Applin Carreiras: cálculo de rescisão trabalhista CLT, gerador de objetivo para currículo ATS e mensagens para WhatsApp.",
  },
};

export default function ToolsHubPage() {
  const publishedArticles = blogPostsFromRegistry.filter((p) => p.status === "published");

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      {/* ─── Cabeçalho Elegante com Textura Sutil (Apenas Nome Ferramentas e Subtítulo Rico para SEO) ─── */}
      <StickySectionHero title="Ferramentas">
        {/* Glow decorativo de fundo */}
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Ferramentas
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            O <strong>Applin Carreiras</strong> disponibiliza ferramentas práticas e gratuitas para trabalhadores e profissionais: simulação exata de rescisão trabalhista CLT (saldo de salário, aviso prévio, 13º proporcional, férias e multa do FGTS), geradores de frases de objetivo profissional para currículos otimizados para triagem automatizada ATS (Gupy, Kenoby) e modelos formais de contato com recrutadores via WhatsApp.
          </p>
        </div>
      </StickySectionHero>

      {/* ─── Corpo: Busca + Grade de Cards Vivos + Feed de Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* Campo de Busca + Grid de Cards */}
        <ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />

        {/* Publicidade Display (Auto Ads Desativado — CLS Zero) */}
        <AdSenseDisplay className="!my-6" />

        {/* Feed "Últimos Guias e Artigos" com Botão "Carregar mais" */}
        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData data={buildToolsHubSchema()} />
    </main>
  );
}
