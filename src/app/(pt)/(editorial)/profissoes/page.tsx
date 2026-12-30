import type { Metadata } from "next";
import Link from "next/link";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildProfissoesHubSchema } from "@/components/seo/profissoesSchema";
import ProfissoesHubInteractive from "@/components/editorial/profissoes/ProfissoesHubInteractive";
import { fetchProfissoesManifest } from "@/lib/editorial/profissoes";
import { fetchWorkerIndicators } from "@/lib/editorial/indicators";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  title: "Profissões e Salários CBO 2002 (Novo CAGED 45+) | Applin",
  description:
    "Consulte salários medianos de admissão CLT, contratações 45+ por estado, código CBO 2002 e atividades oficiais das profissões que mais contratam no Brasil.",
  alternates: {
    canonical: `${SITE_URL}/profissoes`,
  },
  openGraph: {
    title: "Profissões e Salários CBO 2002 (Novo CAGED 45+) | Applin",
    description:
      "Fichas oficiais de profissões com código CBO 2002, salários de admissão CLT, recorte por estado e oportunidades para profissionais 45+.",
    url: `${SITE_URL}/profissoes`,
    type: "website",
    siteName: "Applin Carreiras",
  },
};

export default async function ProfissoesHubPage() {
  const [manifest, indicators] = await Promise.all([
    fetchProfissoesManifest(),
    fetchWorkerIndicators(),
  ]);
  const destaques = manifest?.ocupacoes_destaque ?? [];
  const janelaInicio = manifest?.controle_temporal.janela_caged_inicio;
  const janelaFim = manifest?.controle_temporal.janela_caged_fim;
  const publishedArticles = blogPostsFromRegistry.filter((p) => p.status === "published");

  return (
    <div>
      <IndicatorsTickerBar indicators={indicators} />
      {/* ─── Hero Editorial Limpo (mesmo ritmo de /ferramentas e /noticias) ─── */}
      <StickySectionHero title="Profissões e Salários">
        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Profissões e Salários no Brasil
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Confira o código oficial da <strong>CBO 2002</strong>, o salário mediano de admissão CLT e o volume de contratações de profissionais 45+ nos últimos 12 meses
            {janelaInicio && janelaFim ? ` (${janelaInicio} a ${janelaFim})` : ""}. Veja também o{" "}
            <Link
              href="/indicadores/caged"
              className="text-white underline underline-offset-4 hover:text-amber-200 transition-colors font-semibold"
            >
              painel Novo CAGED por estado
            </Link>{" "}
            ou compare dois cargos no{" "}
            <Link
              href="/ferramentas/comparador-profissoes"
              className="text-white underline underline-offset-4 hover:text-amber-200 transition-colors font-semibold"
            >
              Comparador de Profissões
            </Link>
            .
          </p>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 pb-12 space-y-10">
        {/* ─── Busca + Filtros + Grade 4 Colunas ─── */}
        <section aria-label="Catálogo de profissões em destaque">
          <ProfissoesHubInteractive
            destaques={destaques}
            totalAtivas={manifest?.totais.ocupacoes_ativas ?? 2725}
          />
        </section>

        <AdSenseDisplay className="!my-4" />

        {/* ─── Últimos Guias e Artigos (mesmo padrão de /ferramentas) ─── */}
        <ToolsGuidesFeed articles={publishedArticles} />

        {/* ─── Nota Metodológica Discreta (sem caixa de borda) ─── */}
        {manifest?.rastreabilidade && (
          <footer className="border-t border-slate-200 pt-6 text-xs text-slate-500 space-y-1.5 leading-relaxed">
            <p className="font-semibold text-slate-700">Nota metodológica e fontes oficiais</p>
            <p>{manifest.rastreabilidade.metodologia_curta}</p>
            <p>{manifest.rastreabilidade.citacao_pronta}</p>
          </footer>
        )}
      </div>

      <StructuredData data={buildProfissoesHubSchema(manifest)} />
    </div>
  );
}
