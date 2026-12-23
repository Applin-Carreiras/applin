import type { Metadata } from "next";
import Link from "next/link";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";
import ToolInteractiveSearch from "@/components/editorial/ToolInteractiveSearch";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import StructuredData, { buildToolsHubSchema } from "@/components/seo/StructuredData";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Ferramentas | Applin Carreiras",
  description:
    "Ferramentas práticas e simuladores gratuitos do Applin Carreiras: PIS/PASEP 2027, Escala 6x1, CLT x MEI, rescisão CLT, salário líquido, Seguro-Desemprego e currículo ATS.",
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
    <div>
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
            O <strong>Applin Carreiras</strong> disponibiliza ferramentas práticas e gratuitas para trabalhadores e profissionais: calculadoras de PIS/PASEP 2027, Escala 6x1 e horas extras, simulador CLT x MEI, rescisão trabalhista, Seguro-Desemprego, salário líquido, consulta de código CBO e gerador de currículo ATS em 1 coluna.
          </p>
        </div>
      </StickySectionHero>

      {/* ─── Corpo: Busca + Grade de Cards Vivos + Feed de Guias ─── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* Campo de Busca + Grid de Cards */}
        <ToolInteractiveSearch initialTools={EDITORIAL_TOOLS} />

        {/* Entrada discreta para o Raio-X Profissional ATS (atrás de feature flag) */}
        {isFunnelEnabled() && (
          <section
            aria-label="Raio-X Profissional de Currículo ATS"
            className="mt-8 rounded-2xl border border-[#0A2540]/15 bg-slate-50 p-5 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-6"
          >
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                Diagnóstico Individual · R$ 9,90 no Pix
              </p>
              <h2 className="mt-1 font-serif text-xl font-bold text-[#0A2540]">
                Quer um Raio-X Profissional do seu currículo atual?
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-slate-600">
                Envie seu PDF ou Word e receba em instantes sua nota ATS, 2
                pontos fortes, 3 ajustes prioritários e aderência à vaga alvo.
              </p>
            </div>
            <Link
              href="/servicos/analisar-curriculo"
              className="mt-4 inline-flex min-h-[48px] shrink-0 items-center justify-center rounded-xl bg-[#0A2540] px-5 text-sm font-bold text-white transition-colors hover:bg-[#13385e] sm:mt-0"
            >
              Fazer Raio-X (R$ 9,90)
            </Link>
          </section>
        )}

        {/* Feed "Últimos Guias e Artigos" com Botão "Carregar mais" */}
        <ToolsGuidesFeed articles={publishedArticles} />

        <section aria-label="Novidades de ferramentas do Applin" className="mt-10">
          <LeadCaptureCard
            variant="quick_alert"
            mode="updates"
            leadIntent="tools_updates"
            layout="inline"
            sourceSlug="ferramentas"
            sourcePageType="blog_hub"
            title="Receba novidades das ferramentas e calculadoras"
            description="Avisamos no máximo 1 vez por semana quando houver atualização de tabela ou nova ferramenta."
          />
        </section>
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData data={buildToolsHubSchema()} />
    </div>
  );
}
