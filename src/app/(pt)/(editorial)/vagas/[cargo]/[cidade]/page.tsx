import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildJobsCidadeSchema } from "@/components/seo/JobsSchemas";
import VagasSearchClient from "@/components/editorial/vagas/VagasSearchClient";
import {
  fetchJobsIndexSafe,
  fetchJobsCargoSafe,
  getIndexableCargosCidades,
  isVagasRouteIndexable,
} from "@/lib/editorial/vagas";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

type Params = Promise<{ cargo: string; cidade: string }>;

export async function generateStaticParams(): Promise<
  { cargo: string; cidade: string }[]
> {
  const pairs = await getIndexableCargosCidades();
  return pairs.map(({ cargoSlug, cidadeSlug }) => ({
    cargo: cargoSlug,
    cidade: cidadeSlug,
  }));
}

/** Converte um citySlug (ex.: "sao-paulo-sp") em label legível (ex.: "São Paulo - SP"). */
function citySlugToLabel(slug: string): string {
  if (slug === "remoto-br") return "Remoto (BR)";
  const parts = slug.split("-");
  const uf = parts[parts.length - 1].toUpperCase();
  const city = parts
    .slice(0, -1)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join(" ");
  return `${city} — ${uf}`;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { cargo: cargoSlug, cidade: cidadeSlug } = await params;
  const payload = await fetchJobsCargoSafe(cargoSlug);

  const cidadeJobs = payload.jobs.filter((j) => j.citySlug === cidadeSlug);
  const indexable = isVagasRouteIndexable(cidadeJobs.length);

  const label = payload.label || cargoSlug;
  const cidadeLabel = citySlugToLabel(cidadeSlug);
  const title = `Vagas de ${label} em ${cidadeLabel} | Applin Carreiras`;
  const description = `${cidadeJobs.length} vaga${cidadeJobs.length !== 1 ? "s" : ""} de ${label} em ${cidadeLabel}. Oportunidades consolidadas de fontes públicas — sem cadastro.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: `${SITE_URL}/vagas/${cargoSlug}/${cidadeSlug}` },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/vagas/${cargoSlug}/${cidadeSlug}`,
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

export default async function VagasCidadePage({ params }: { params: Params }) {
  const { cargo: cargoSlug, cidade: cidadeSlug } = await params;

  const [index, payload] = await Promise.all([
    fetchJobsIndexSafe(),
    fetchJobsCargoSafe(cargoSlug),
  ]);

  const cidadeJobs = payload.jobs.filter((j) => j.citySlug === cidadeSlug);

  // 404 se o cargo não existe no índice ou não há vagas para essa cidade
  const cargoExists = index.cargos.some((c) => c.slug === cargoSlug);
  if (!cargoExists && payload.jobs.length === 0) {
    notFound();
  }
  if (cidadeJobs.length === 0) {
    notFound();
  }

  const label = payload.label || cargoSlug;
  const cidadeLabel = citySlugToLabel(cidadeSlug);

  return (
    <main className="min-h-screen pb-16 md:pb-24 bg-slate-50/50">
      {/* ── Breadcrumb ───────────────────────────────────────────────── */}
      <nav aria-label="Caminho" className="border-b border-zinc-100 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-2.5">
          <ol className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
            <li>
              <Link href="/" className="hover:text-[#0A2540] transition-colors">Início</Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link href="/vagas" className="hover:text-[#0A2540] transition-colors">Vagas</Link>
            </li>
            <li aria-hidden="true">›</li>
            <li>
              <Link href={`/vagas/${cargoSlug}`} className="hover:text-[#0A2540] transition-colors">
                {label}
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li className="font-medium text-zinc-800" aria-current="page">{cidadeLabel}</li>
          </ol>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <StickySectionHero title={`${label} — ${cidadeLabel}`}>
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Vagas de {label}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {cidadeJobs.length} vaga{cidadeJobs.length !== 1 ? "s" : ""} em{" "}
            <strong className="text-white">{cidadeLabel}</strong> — sem cadastro.
          </p>
        </div>
      </StickySectionHero>

      {/* ── Corpo ─────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">

        {/* E-E-A-T: salário + link para o cargo */}
        {payload.avgSalaryBrl && (
          <div className="mb-6 rounded-xl border-l-4 border-[#0A2540] bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-700">
              Salário médio para <strong>{label}</strong>:{" "}
              <span className="font-semibold text-emerald-700">
                R$ {payload.avgSalaryBrl.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
              </span>
              {payload.salarySource && (
                <span className="ml-1 text-xs text-zinc-500">({payload.salarySource})</span>
              )}
            </p>
          </div>
        )}

        <AdSenseDisplay className="!my-6" />

        {/* Lista de vagas filtradas pela cidade */}
        <VagasSearchClient
          jobs={cidadeJobs}
          cargos={index.cargos}
          activeCargo={cargoSlug}
          heading={`Vagas de ${label} em ${cidadeLabel}`}
        />

        <AdSenseDisplay className="!mt-8" />

        {/* Link de retorno para o cargo */}
        <div className="mt-8">
          <Link
            href={`/vagas/${cargoSlug}`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-zinc-300 bg-white px-5 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:border-[#0A2540]/50 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
          >
            <svg className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M17 10a.75.75 0 0 1-.75.75H5.612l4.158 3.96a.75.75 0 1 1-1.04 1.08l-5.5-5.25a.75.75 0 0 1 0-1.08l5.5-5.25a.75.75 0 1 1 1.04 1.08L5.612 9.25H16.25A.75.75 0 0 1 17 10Z" clipRule="evenodd" />
            </svg>
            Ver todas as vagas de {label}
          </Link>
        </div>

        {/* Flywheel */}
        <aside
          aria-label="Ferramentas relacionadas"
          className="mt-10 rounded-xl border border-[#0A2540]/20 bg-[#0A2540]/5 p-5"
        >
          <p className="text-sm font-semibold text-[#0A2540] mb-3">
            Prepare-se para se candidatar:
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#0A2540] bg-white px-5 py-2 text-sm font-semibold text-[#0A2540] transition-colors hover:bg-[#0A2540] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
            >
              Gerador de Currículo ATS grátis
            </Link>
            <Link
              href="/ferramentas/gerador-mensagem-whatsapp"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-zinc-300 bg-white px-5 py-2 text-sm font-semibold text-zinc-700 transition-colors hover:border-[#0A2540]/50 hover:bg-zinc-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540]"
            >
              Mensagem de WhatsApp profissional
            </Link>
          </div>
        </aside>
      </div>

      <StructuredData
        data={buildJobsCidadeSchema({
          cargoSlug,
          cargoLabel: label,
          cidadeSlug,
          cidadeLabel,
          jobCount: cidadeJobs.length,
        })}
      />
    </main>
  );
}
