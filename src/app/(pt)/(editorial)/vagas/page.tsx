import type { Metadata } from "next";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildJobsHubSchema } from "@/components/seo/JobsSchemas";
import VagasSearchClient from "@/components/editorial/vagas/VagasSearchClient";
import HomeToolsStrip from "@/components/editorial/tools/HomeToolsStrip";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { fetchJobsCargoSafe, fetchJobsIndexSafe, isVagasRouteIndexable } from "@/lib/editorial/vagas";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters = !!(params.q ?? params.cidade ?? params.modalidade ?? params.cargo);

  const title = "Vagas de Emprego no Brasil | Applin Carreiras";
  const description =
    "Encontre vagas de emprego atualizadas em todo o Brasil — presenciais, híbridas e remotas — sem precisar de cadastro.";

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: `${SITE_URL}/vagas` },
    robots: hasFilters
      ? { index: false, follow: true }
      : { index: true, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/vagas`,
      type: "website",
      siteName: "Applin Carreiras",
      locale: "pt_BR",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function VagasHubPage() {
  const index = await fetchJobsIndexSafe();
  const indexableCargos = index.cargos.filter((c) =>
    isVagasRouteIndexable(c.activeCount)
  );
  const cargoFiles = await Promise.all(
    indexableCargos.map((c) => fetchJobsCargoSafe(c.slug))
  );
  const allJobs = cargoFiles.flatMap((file) => file?.jobs ?? []);
  const publishedArticles = blogPostsFromRegistry.filter((p) => p.status === "published");

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <StickySectionHero title="Vagas de Emprego">
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute right-1/4 -bottom-24 w-80 h-80 bg-indigo-500/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Vagas de Emprego
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Oportunidades de emprego atualizadas em todo o Brasil — presenciais, híbridas e remotas — sem precisar de cadastro.
          </p>
          {index.totalActiveJobs > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              {index.totalActiveJobs.toLocaleString("pt-BR")} vaga
              {index.totalActiveJobs !== 1 ? "s" : ""} ativas agora
            </p>
          )}
        </div>
      </StickySectionHero>

      {/* ── Corpo: Formulário + Cards de Vagas ────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {allJobs.length > 0 ? (
          <VagasSearchClient
            jobs={allJobs}
            cargos={indexableCargos}
            heading="Vagas disponíveis"
          />
        ) : (
          <div className="rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
            <p className="text-zinc-600 font-medium">
              As vagas serão exibidas em breve.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Nossa base é atualizada diariamente a partir de fontes públicas.
            </p>
          </div>
        )}

        {/* Outras ferramentas gratuitas do Applin */}
        <HomeToolsStrip />

        {/* Últimas notícias e guias */}
        <ToolsGuidesFeed articles={publishedArticles} />

        <AdSenseDisplay className="!my-6" />
      </div>

      <StructuredData data={buildJobsHubSchema()} />
    </main>
  );
}
