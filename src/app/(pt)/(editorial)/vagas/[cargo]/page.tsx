import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildJobsCargoSchema } from "@/components/seo/JobsSchemas";
import VagasSearchClient from "@/components/editorial/vagas/VagasSearchClient";
import {
  fetchJobsIndexSafe,
  fetchJobsCargoSafe,
  getIndexableCargoSlugs,
  isVagasRouteIndexable,
} from "@/lib/editorial/vagas";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

type Params = Promise<{ cargo: string }>;

export async function generateStaticParams(): Promise<{ cargo: string }[]> {
  const slugs = await getIndexableCargoSlugs();
  return slugs.map((cargo) => ({ cargo }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { cargo: cargoSlug } = await params;
  const payload = await fetchJobsCargoSafe(cargoSlug);
  const indexable = isVagasRouteIndexable(payload.jobs.length);

  const label = payload.label || cargoSlug;
  const title = `Vagas de ${label} | Applin Carreiras`;
  const description = payload.avgSalaryBrl
    ? `${payload.jobs.length} vaga${payload.jobs.length !== 1 ? "s" : ""} de ${label}. Salário médio: R$ ${payload.avgSalaryBrl.toLocaleString("pt-BR")} (${payload.salarySource ?? "MTE/CAGED"}).`
    : `${payload.jobs.length} vaga${payload.jobs.length !== 1 ? "s" : ""} de ${label} no Brasil. Remoto, presencial e híbrido.`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: `${SITE_URL}/vagas/${cargoSlug}` },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: true },
    openGraph: {
      title,
      description,
      url: `${SITE_URL}/vagas/${cargoSlug}`,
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

export default async function VagasCargoPage({ params }: { params: Params }) {
  const { cargo: cargoSlug } = await params;
  const [index, payload] = await Promise.all([
    fetchJobsIndexSafe(),
    fetchJobsCargoSafe(cargoSlug),
  ]);

  // 404 apenas quando o slug não existe em nenhum cargo conhecido
  const cargoExists = index.cargos.some((c) => c.slug === cargoSlug);
  if (!cargoExists && payload.jobs.length === 0) {
    notFound();
  }

  const label = payload.label || cargoSlug;
  const faqItems = buildCargoFaq(label, payload.avgSalaryBrl, payload.salarySource);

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
            <li className="font-medium text-zinc-800" aria-current="page">{label}</li>
          </ol>
        </div>
      </nav>

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <StickySectionHero title={`Vagas de ${label}`}>
        <div className="absolute -right-20 -top-20 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Vagas de {label}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl leading-relaxed">
            {payload.jobs.length} vaga{payload.jobs.length !== 1 ? "s" : ""} ativas de fontes
            públicas e parceiros — sem cadastro.
          </p>
        </div>
      </StickySectionHero>

      {/* ── Corpo ─────────────────────────────────────────────────────── */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8">

        {/* Bloco E-E-A-T: Dados do Cargo (CBO/CAGED) */}
        <CargoEeatBlock
          label={label}
          cboCode={payload.cboCode}
          avgSalaryBrl={payload.avgSalaryBrl}
          salarySource={payload.salarySource}
          commonRequirements={payload.commonRequirements}
        />

        <AdSenseDisplay className="!my-6" />

        {/* Busca/filtro interativo */}
        <VagasSearchClient
          jobs={payload.jobs}
          cargos={index.cargos}
          activeCargo={cargoSlug}
          heading={`Vagas de ${label}`}
        />

        <AdSenseDisplay className="!mt-8" />

        {/* Flywheel */}
        <FlywheelCallout label={label} />

        {/* FAQ nativo com <details>/<summary> */}
        {faqItems.length > 0 && (
          <section aria-labelledby="faq-heading" className="mt-10">
            <h2 id="faq-heading" className="font-serif text-xl font-bold text-[#0A2540] mb-4">
              Perguntas sobre vagas de {label}
            </h2>
            <div className="space-y-3">
              {faqItems.map((item, i) => (
                <details
                  key={i}
                  className="rounded-xl border border-zinc-200 bg-white open:border-[#0A2540]/30"
                >
                  <summary className="flex cursor-pointer items-center justify-between px-5 py-4 text-sm font-semibold text-zinc-900 select-none list-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] rounded-xl">
                    {item.question}
                    <svg className="h-4 w-4 shrink-0 text-zinc-400 transition-transform details-open:rotate-180" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path fillRule="evenodd" d="M5.22 8.22a.75.75 0 0 1 1.06 0L10 11.94l3.72-3.72a.75.75 0 1 1 1.06 1.06l-4.25 4.25a.75.75 0 0 1-1.06 0L5.22 9.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                    </svg>
                  </summary>
                  <div className="px-5 pb-4 text-sm text-zinc-700 leading-relaxed">
                    <p>{item.answer}</p>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>

      <StructuredData
        data={buildJobsCargoSchema({
          slug: cargoSlug,
          label,
          jobCount: payload.jobs.length,
          cboCode: payload.cboCode,
          avgSalaryBrl: payload.avgSalaryBrl,
          salarySource: payload.salarySource,
          faqItems,
        })}
      />
    </main>
  );
}

// ── Componentes auxiliares ────────────────────────────────────────────────────

function CargoEeatBlock({
  label,
  cboCode,
  avgSalaryBrl,
  salarySource,
  commonRequirements,
}: {
  label: string;
  cboCode: string | null;
  avgSalaryBrl: number | null;
  salarySource: string | null;
  commonRequirements: string[];
}) {
  if (!cboCode && !avgSalaryBrl && commonRequirements.length === 0) return null;

  return (
    <div className="mb-8 rounded-xl border-l-4 border-[#0A2540] bg-white p-5 shadow-sm">
      <h2 className="text-base font-semibold text-[#0A2540] mb-3">
        Dados do cargo: {label}
      </h2>
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm">
        {cboCode && (
          <div>
            <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Código CBO</dt>
            <dd className="mt-0.5 font-semibold text-zinc-900">{cboCode}</dd>
          </div>
        )}
        {avgSalaryBrl && (
          <div>
            <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide">Salário médio</dt>
            <dd className="mt-0.5 font-semibold text-emerald-700">
              R$ {avgSalaryBrl.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}
              {salarySource && (
                <span className="ml-1 text-xs font-normal text-zinc-500">({salarySource})</span>
              )}
            </dd>
          </div>
        )}
        {commonRequirements.length > 0 && (
          <div className="sm:col-span-3">
            <dt className="text-xs font-medium text-zinc-500 uppercase tracking-wide mb-1">
              Requisitos mais pedidos
            </dt>
            <dd className="flex flex-wrap gap-1.5">
              {commonRequirements.map((req) => (
                <span
                  key={req}
                  className="inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-0.5 text-xs text-zinc-700"
                >
                  {req}
                </span>
              ))}
            </dd>
          </div>
        )}
      </dl>
    </div>
  );
}

function FlywheelCallout({ label }: { label: string }) {
  return (
    <aside
      aria-label="Ferramentas relacionadas"
      className="mt-10 rounded-xl border border-[#0A2540]/20 bg-[#0A2540]/5 p-5"
    >
      <p className="text-sm font-semibold text-[#0A2540] mb-1">
        Vai se candidatar para {label}?
      </p>
      <p className="text-xs text-zinc-600 mb-3">
        Monte um currículo em 1 coluna (compatível com ATS Gupy/Kenoby) ou prepare uma
        mensagem profissional para enviar pelo WhatsApp.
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
  );
}

function buildCargoFaq(
  label: string,
  avgSalary: number | null,
  salarySource: string | null,
): Array<{ question: string; answer: string }> {
  const faqs: Array<{ question: string; answer: string }> = [
    {
      question: `Como me candidatar a vagas de ${label}?`,
      answer: `Clique no botão "Ver vaga" ao lado da oportunidade que te interessar. Você será direcionado para a página original da vaga (GitHub, Adzuna, Remotive etc.) onde poderá se candidatar diretamente. O Applin não participa do processo seletivo.`,
    },
    {
      question: `As vagas de ${label} são atualizadas com frequência?`,
      answer: `Sim. O Applin coleta novas vagas diariamente de fontes públicas (GitHub Issues, Querido Diário, Remotive e Adzuna). Vagas expiradas são removidas automaticamente após 21 dias sem atividade.`,
    },
  ];

  if (avgSalary && salarySource) {
    faqs.push({
      question: `Qual é o salário médio para ${label} no Brasil?`,
      answer: `Segundo ${salarySource}, o salário médio para ${label} é de aproximadamente R$ ${avgSalary.toLocaleString("pt-BR", { minimumFractionDigits: 0 })}. Os valores podem variar conforme a região, nível de experiência e tipo de empresa.`,
    });
  }

  return faqs;
}
