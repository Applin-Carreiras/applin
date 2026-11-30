import type { Metadata } from "next";
import Link from "next/link";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildJobsHubSchema } from "@/components/seo/JobsSchemas";
import VagasSearchClient from "@/components/editorial/vagas/VagasSearchClient";
import { fetchJobsIndexSafe, isVagasRouteIndexable } from "@/lib/editorial/vagas";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}): Promise<Metadata> {
  const params = await searchParams;
  const hasFilters = !!(params.q ?? params.cidade ?? params.modalidade ?? params.cargo);

  const title = "Vagas de Emprego | Applin Carreiras";
  const description =
    "Encontre vagas de emprego consolidadas de fontes públicas e parceiros: GitHub, Remotive, Querido Diário e Adzuna. Presencial, remoto e híbrido em todo o Brasil.";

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
            O <strong>Applin Carreiras</strong> consolida vagas de fontes públicas e parceiros
            confiáveis — GitHub, Remotive, Querido Diário e Adzuna — sem precisar de cadastro.
            Encontre oportunidades presenciais, remotas e híbridas em todo o Brasil.
          </p>
          {index.totalActiveJobs > 0 && (
            <p className="mt-2 text-xs text-slate-400">
              {index.totalActiveJobs.toLocaleString("pt-BR")} vaga
              {index.totalActiveJobs !== 1 ? "s" : ""} ativas agora
            </p>
          )}
        </div>
      </StickySectionHero>

      {/* ── Corpo ─────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">
        {/* Aviso de compliance */}
        <p className="mb-6 rounded-lg border border-zinc-200 bg-white px-4 py-3 text-xs text-zinc-500">
          As vagas exibidas são agregadas de fontes públicas e parceiros (GitHub Issues, Querido Diário, Remotive e Adzuna).
          O Applin não é responsável pelo processo seletivo. Sempre verifique a autenticidade da vaga antes de se candidatar.
        </p>

        {/* Grade de cargos em alta */}
        {indexableCargos.length > 0 && (
          <section aria-labelledby="cargos-heading" className="mb-10">
            <h2
              id="cargos-heading"
              className="mb-4 font-serif text-xl font-bold text-[#0A2540]"
            >
              Áreas em destaque
            </h2>
            <ul
              className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4"
              role="list"
            >
              {indexableCargos.map((cargo) => (
                <li key={cargo.slug}>
                  <Link
                    href={`/vagas/${cargo.slug}`}
                    className="flex flex-col rounded-xl border border-zinc-200 bg-white p-4 transition-shadow hover:shadow-md hover:border-[#0A2540]/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
                  >
                    <span className="text-sm font-semibold text-zinc-900 leading-snug line-clamp-2">
                      {cargo.label}
                    </span>
                    <span className="mt-1.5 text-xs font-medium text-[#BA2221]">
                      {cargo.activeCount} vaga{cargo.activeCount !== 1 ? "s" : ""}
                    </span>
                    {cargo.topCities.length > 0 && (
                      <span className="mt-1 text-xs text-zinc-500 line-clamp-1">
                        {cargo.topCities[0]}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <AdSenseDisplay className="!my-6" />

        {/* Flywheel — ferramentas Applin */}
        <FlywheelCallout />

        {/* Busca interativa — sem vagas pré-carregadas no hub */}
        <div className="mt-10">
          <VagasSearchClient
            jobs={[]}
            cargos={indexableCargos}
            heading="Todas as vagas"
          />
        </div>

        {index.totalActiveJobs === 0 && (
          <div className="mt-6 rounded-xl border border-dashed border-zinc-300 bg-white py-16 text-center">
            <p className="text-zinc-600 font-medium">
              As vagas serão exibidas em breve.
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              Nossa base é atualizada diariamente a partir de fontes públicas.
            </p>
          </div>
        )}
      </div>

      <StructuredData data={buildJobsHubSchema()} />
    </main>
  );
}

// ── Flywheel interno (Server Component puro) ────────────────────────────────

function FlywheelCallout() {
  return (
    <aside
      aria-label="Ferramentas relacionadas"
      className="rounded-xl border border-[#0A2540]/20 bg-[#0A2540]/5 p-5"
    >
      <p className="text-sm font-semibold text-[#0A2540] mb-3">
        Vai se candidatar? Prepare-se com as ferramentas gratuitas do Applin:
      </p>
      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Link
          href="/ferramentas/gerador-curriculo-ats"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#0A2540] bg-white px-5 py-2 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-[#0A2540] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
        >
          Gerador de Currículo ATS
        </Link>
        <Link
          href="/ferramentas/gerador-mensagem-whatsapp"
          className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-300 bg-white px-5 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:border-[#0A2540]/50 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
        >
          Mensagem de WhatsApp profissional
        </Link>
      </div>
    </aside>
  );
}
