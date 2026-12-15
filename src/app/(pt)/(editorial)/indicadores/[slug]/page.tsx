import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, Calendar, RefreshCw, Calculator } from "lucide-react";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import IndicatorSparklineChart from "@/components/editorial/IndicatorSparklineChart";
import CagedUfRankingSection from "@/components/editorial/CagedUfRankingSection";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import StructuredData from "@/components/seo/StructuredData";
import {
  buildIndicatorDetailSchema,
  buildIndicatorFaqItems,
} from "@/lib/seo/indicatorsSchema";
import {
  FALLBACK_INDICATORS,
  fetchCaged45MaisUf,
  fetchWorkerIndicators,
  getWorkerIndicatorBySlug,
  type WorkerIndicator,
} from "@/lib/editorial/indicators";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 86400;

const SITE_URL = "https://applin.com.br";

export function generateStaticParams() {
  return FALLBACK_INDICATORS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await props.params;
  const indicator = await getWorkerIndicatorBySlug(slug);
  if (!indicator) {
    return { title: "Indicador não encontrado | Applin Carreiras" };
  }

  const isCaged = indicator.slug === "caged";
  const title = isCaged
    ? `${indicator.label}: ${indicator.value} e Ranking 45+ por Estado | Applin`
    : `${indicator.label}: ${indicator.value} hoje e série histórica | Applin Carreiras`;
  const description = isCaged
    ? `Novo Caged atualizado (${indicator.value}, ref. ${indicator.referenceDate}). Veja a série histórica nacional e o ranking de contratações formais 45+ nos 27 estados (UF) com dados do MTE e IBGE.`
    : `${indicator.label} atualizado (${indicator.value}, ref. ${indicator.referenceDate}). Veja evolução histórica, impacto no trabalho e fonte oficial (${indicator.sourceName}).`;
  const canonical = `${SITE_URL}/indicadores/${indicator.slug}`;

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      siteName: "Applin Carreiras",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function getDeltaBadgeClass(item: WorkerIndicator): string {
  if (item.trend === "neutral" || !item.delta) {
    return "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300";
  }
  const isFavorable =
    (item.trend === "up" && item.positiveIsGood) ||
    (item.trend === "down" && !item.positiveIsGood);
  return isFavorable
    ? "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800"
    : "bg-red-50 text-[#BA2221] border border-red-200 dark:bg-red-950/60 dark:text-red-300 dark:border-red-800";
}

export default async function IndicatorDetailPage(props: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await props.params;
  const [allIndicators, publishedArticles, cagedByUf] = await Promise.all([
    fetchWorkerIndicators(),
    Promise.resolve(blogPostsFromRegistry.filter((p) => p.status === "published")),
    slug === "caged" ? fetchCaged45MaisUf() : Promise.resolve(null),
  ]);

  const indicator = allIndicators.find((item) => item.slug === slug);
  if (!indicator) {
    notFound();
  }

  const otherIndicators = allIndicators.filter((item) => item.slug !== slug);
  const faqItems = buildIndicatorFaqItems(indicator, cagedByUf);
  const deltaSummary = indicator.delta ? `, com variação de ${indicator.delta}` : "";

  return (
    <div>
      {/* ─── Topo Editorial Compacto ─── */}
      <StickySectionHero
        title={indicator.label}
        className="bg-[#0A2540] text-white py-8 px-4 sm:px-6 lg:px-8 border-b border-white/10"
        backHref="/indicadores"
        backLabel="← Indicadores"
      >
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-xs text-white/65 mb-2 flex items-center gap-1.5">
            <Link href="/" className="hover:text-white transition-colors">
              Início
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/indicadores" className="hover:text-white transition-colors">
              Indicadores
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">{indicator.shortLabel}</span>
          </nav>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-300">
                {indicator.source}
              </span>
              <h1 className="mt-1 font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white">
                {indicator.label}
              </h1>
            </div>

            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-extrabold text-white tabular-nums">
                {indicator.value}
              </span>
              {indicator.delta && (
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${getDeltaBadgeClass(indicator)}`}>
                  {indicator.delta}
                </span>
              )}
            </div>
          </div>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* ─── Síntese Declarativa Citável (GEO) ─── */}
        <section
          aria-label={`Resumo de ${indicator.label}`}
          className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-slate-50/80 dark:bg-zinc-900/70 px-5 py-4"
        >
          <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 leading-relaxed">
            Segundo <strong className="text-[#0A2540] dark:text-white">{indicator.sourceName}</strong>, o indicador{" "}
            <strong className="text-[#0A2540] dark:text-white">{indicator.label}</strong> registra{" "}
            <strong className="text-[#0A2540] dark:text-white tabular-nums">{indicator.value}</strong> (referência{" "}
            {indicator.referenceDate}{deltaSummary}). {indicator.impactForWorker}
          </p>
        </section>

        {/* ─── Grid Principal: Gráfico + Ficha Técnica ─── */}
        <div className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Gráfico e Série Histórica */}
          <div className="lg:col-span-8 space-y-6">
            <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-zinc-100 dark:border-zinc-800">
                <h2 className="font-serif text-lg font-bold text-[#0A2540] dark:text-white">
                  Evolução Histórica Recente
                </h2>
                <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    Ref.: {indicator.referenceDate}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    {indicator.frequency}
                  </span>
                </div>
              </div>

              <IndicatorSparklineChart history={indicator.history} accentColor="#0A2540" height={220} />

              {/* Tabela Histórica */}
              <div className="mt-6 overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      <th className="py-2 font-bold">Período</th>
                      <th className="py-2 font-bold text-right">Valor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {[...indicator.history].reverse().map((point) => (
                      <tr key={point.date}>
                        <td className="py-2 font-medium text-zinc-700 dark:text-zinc-300 tabular-nums">
                          {point.label}
                        </td>
                        <td className="py-2 text-right font-bold text-[#0A2540] dark:text-white tabular-nums">
                          {point.formattedValue}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            {cagedByUf && <CagedUfRankingSection data={cagedByUf} />}

            {/* ─── Perguntas Frequentes (GEO / FAQPage) ─── */}
            <section
              aria-labelledby="faq-indicador-heading"
              className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6"
            >
              <h2
                id="faq-indicador-heading"
                className="font-serif text-lg font-bold text-[#0A2540] dark:text-white mb-4"
              >
                Perguntas Frequentes sobre {indicator.shortLabel}
              </h2>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {faqItems.map((item, idx) => (
                  <details key={item.question} className="py-3 first:pt-0 last:pb-0 group" open={idx === 0}>
                    <summary className="cursor-pointer font-semibold text-sm text-[#0A2540] dark:text-zinc-100 list-none flex items-center justify-between gap-3">
                      <span>{item.question}</span>
                      <span className="text-xs text-zinc-400 group-open:rotate-180 transition-transform" aria-hidden="true">
                        ▾
                      </span>
                    </summary>
                    <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                      {item.answer}
                    </p>
                  </details>
                ))}
              </div>
            </section>
          </div>

          {/* Barra Lateral: Impacto + Transparência + Outros Indicadores */}
          <aside className="lg:col-span-4 space-y-5">
            <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
              <h2 className="font-serif text-base font-bold text-[#0A2540] dark:text-white">
                O que muda para você
              </h2>
              <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {indicator.impactForWorker}
              </p>

              <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 space-y-2 text-xs">
                <p className="text-zinc-500 dark:text-zinc-400">
                  Fonte oficial: <strong className="text-zinc-800 dark:text-zinc-200">{indicator.sourceName}</strong>
                </p>
                <a
                  href={indicator.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-bold text-[#0A2540] dark:text-blue-400 hover:text-[#BA2221] transition-colors min-h-[40px]"
                >
                  <span>Consultar fonte oficial primária</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </section>

            {/* Outros Indicadores */}
            <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5">
              <h2 className="font-serif text-base font-bold text-[#0A2540] dark:text-white mb-2">
                Outros Indicadores
              </h2>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {otherIndicators.map((item) => (
                  <Link
                    key={item.id}
                    href={`/indicadores/${item.slug}`}
                    className="flex items-center justify-between py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                  >
                    <span className="font-semibold text-[#0A2540] dark:text-zinc-200">{item.label}</span>
                    <span className="font-bold text-zinc-900 dark:text-white tabular-nums">{item.value}</span>
                  </Link>
                ))}
              </div>
              <Link
                href="/indicadores"
                className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-[#BA2221] hover:underline min-h-[36px]"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Voltar ao painel geral</span>
              </Link>
            </section>

            <Link
              href="/ferramentas"
              className="flex items-center justify-center gap-2 rounded-full bg-[#BA2221] hover:bg-[#9d1a19] px-5 py-3 text-xs font-bold text-white transition-colors min-h-[44px]"
            >
              <Calculator className="h-4 w-4" aria-hidden="true" />
              <span>Simular Rescisão e Salário Grátis</span>
            </Link>
          </aside>
        </div>

        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      <StructuredData data={buildIndicatorDetailSchema(indicator, cagedByUf)} />
    </div>
  );
}
