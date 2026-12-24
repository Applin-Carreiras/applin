import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Calculator,
  Calendar,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  RefreshCw,
  XCircle,
} from "lucide-react";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import IndicatorSparklineChart from "@/components/editorial/IndicatorSparklineChart";
import CagedUfRankingSection from "@/components/editorial/CagedUfRankingSection";
import CsvDownloadButton from "@/components/editorial/CsvDownloadButton";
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
  getIndicatorInterpretation,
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
    ? "Novo Caged: saldo de empregos formais e recorte 45+ | Applin"
    : `${indicator.label}: ${indicator.value} e série histórica | Applin`;
  const description = isCaged
    ? `Novo Caged (${indicator.value}, ref. ${indicator.referenceDate}): entenda o saldo mensal de empregos CLT, o que o número diz e consulte o recorte 45+ por estado (UF) com dados do MTE e IBGE.`
    : `${indicator.label} (${indicator.value}, ref. ${indicator.referenceDate}): veja série histórica, como interpretar o dado na prática e a fonte oficial (${indicator.sourceName}).`;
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
  const interpretation = getIndicatorInterpretation(indicator.slug);
  const deltaSummary = indicator.delta ? `, com variação de ${indicator.delta}` : "";
  const isCaged = indicator.slug === "caged";

  const historyReversed = [...indicator.history].reverse();
  const historyCsvRows = historyReversed.map((point) => [
    point.label,
    point.formattedValue,
    point.value,
    indicator.sourceName,
  ]);

  return (
    <>
      <IndicatorsTickerBar indicators={allIndicators} />
      <article className="bg-background pb-12 pt-5 md:pb-16 md:pt-8">
      {/* ─── FAIXA 1: TOPO EDITORIAL CENTRALIZADO (720px, padrão Applin) ─── */}
      <div className="mx-auto w-full max-w-[720px] px-4 sm:px-6 md:px-8">
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-zinc-500 mb-3 flex flex-wrap items-center gap-1.5">
          <Link href="/" className="hover:text-[#0A2540] transition-colors">
            Início
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/indicadores" className="hover:text-[#0A2540] transition-colors">
            Indicadores
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-900 font-semibold">{indicator.shortLabel}</span>
        </nav>

        <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#BA2221]">
            <span>{indicator.source}</span>
            <span aria-hidden="true" className="text-zinc-300">·</span>
            <span className="text-zinc-600 dark:text-zinc-400 font-semibold normal-case tracking-normal">
              Atualização: {indicator.frequency}
            </span>
          </div>

          <h1 className="font-heading text-[28px] sm:text-4xl md:text-[42px] font-bold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.14] text-balance">
            {isCaged
              ? "Novo Caged: saldo de empregos formais e recorte 45+ por estado"
              : `${indicator.label}: valor atualizado e série histórica`}
          </h1>

          {/* Número principal + mês + fonte ANTES do gráfico no mobile */}
          <div className="rounded-xl border border-slate-200 dark:border-zinc-800 bg-[#F8FAFC] dark:bg-zinc-900/70 p-4 sm:p-5 space-y-2.5">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0A2540] dark:text-white tabular-nums">
                {indicator.value}
              </span>
              {indicator.delta && (
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold tabular-nums ${getDeltaBadgeClass(indicator)}`}>
                  {indicator.delta}
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-300 tabular-nums">
                <Calendar className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                Ref. série nacional: {indicator.referenceDate}
              </span>
            </div>

            <p className="text-sm sm:text-base text-zinc-700 dark:text-zinc-200 leading-relaxed">
              Segundo <strong className="text-[#0A2540] dark:text-white">{indicator.sourceName}</strong>,{" "}
              <strong className="text-[#0A2540] dark:text-white">{indicator.label}</strong> registrou{" "}
              <strong className="text-[#0A2540] dark:text-white tabular-nums">{indicator.value}</strong> em{" "}
              <strong className="text-[#0A2540] dark:text-white tabular-nums">{indicator.referenceDate}</strong>
              {deltaSummary}. {indicator.impactForWorker}
            </p>
          </div>
        </header>
      </div>

      {/* ─── FAIXA 2: BLOCO A — SÉRIE NACIONAL (expandida centralizada até 960px) ─── */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 md:px-8 mt-8 space-y-8">
        <section
          aria-labelledby="serie-nacional-heading"
          className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-7"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-zinc-100 dark:border-zinc-800">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">
                {isCaged ? "Bloco 1 · Saldo Nacional Mensal (MTE)" : "Série Histórica Oficial"}
              </span>
              <h2
                id="serie-nacional-heading"
                className="mt-1 font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white"
              >
                {isCaged ? "Evolução mensal do saldo de empregos CLT no Brasil" : `Evolução recente de ${indicator.label}`}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-zinc-800 px-3 py-1 text-xs font-bold text-[#0A2540] dark:text-zinc-200 tabular-nums">
                <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                Ref.: {indicator.referenceDate}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-zinc-500 dark:text-zinc-400">
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                {indicator.frequency}
              </span>
              <CsvDownloadButton
                filename={`applin-indicador-${indicator.slug}-serie.csv`}
                headers={["Periodo", "Valor_Formatado", "Valor_Numerico", "Fonte"]}
                rows={historyCsvRows}
                label="Baixar série (CSV)"
              />
            </div>
          </div>

          <figure>
            <IndicatorSparklineChart history={indicator.history} accentColor="#0A2540" height={230} />
            <figcaption className="mt-2 text-xs text-zinc-500 dark:text-zinc-400">
              Série histórica de {indicator.label} até {indicator.referenceDate} — Fonte: {indicator.sourceName}.
            </figcaption>
          </figure>

          {/* Tabela Histórica SSR (HTML inicial para SEO & GEO) */}
          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <caption className="sr-only">
                Tabela histórica de {indicator.label} ({indicator.sourceName})
              </caption>
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <th scope="col" className="py-2.5 font-bold">Período</th>
                  <th scope="col" className="py-2.5 font-bold text-right">Valor registrado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {historyReversed.map((point) => (
                  <tr key={point.date}>
                    <td className="py-2.5 font-medium text-zinc-700 dark:text-zinc-300 tabular-nums">
                      {point.label}
                    </td>
                    <td className="py-2.5 text-right font-bold text-[#0A2540] dark:text-white tabular-nums">
                      {point.formattedValue}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* ─── BLOCO B (EXCLUSIVO CAGED): RECORTE 45+ POR UF COM DATA INDEPENDENTE ─── */}
        {cagedByUf && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                Bloco 2 · Recorte Proprietário Applin (Admissões 45+ por Estado — calendário independente)
              </p>
              <span className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
                Microdados por UF/idade: ref. <strong>{cagedByUf.referenceLabel || cagedByUf.referencePeriod}</strong>
              </span>
            </div>
            <CagedUfRankingSection data={cagedByUf} />
          </div>
        )}
      </div>

      {/* ─── FAIXA 3: O QUE ESSE NÚMERO DIZ E O QUE NÃO DIZ + FAQ (720px) ─── */}
      <div className="mx-auto w-full max-w-[720px] px-4 sm:px-6 md:px-8 mt-10 space-y-10">
        <section
          aria-labelledby="interpretacao-indicador-heading"
          className="border-t border-zinc-200 dark:border-zinc-800 pt-8 space-y-4"
        >
          <h2
            id="interpretacao-indicador-heading"
            className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white"
          >
            O que esse número diz — e o que ele não diz
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            <div className="rounded-xl border border-emerald-200/80 dark:border-emerald-900 bg-emerald-50/40 dark:bg-emerald-950/20 p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-700 shrink-0" aria-hidden="true" />
                <span>O que esse número diz</span>
              </h3>
              <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {interpretation.says.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-700 shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-red-200/80 dark:border-red-900 bg-red-50/40 dark:bg-red-950/20 p-5 space-y-2.5">
              <h3 className="text-sm font-bold text-[#0A2540] dark:text-red-300 flex items-center gap-2">
                <XCircle className="h-4 w-4 text-[#BA2221] shrink-0" aria-hidden="true" />
                <span>O que esse número não diz</span>
              </h3>
              <ul className="space-y-2 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {interpretation.doesNotSay.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Perguntas Frequentes */}
        <section
          aria-labelledby="faq-indicador-heading"
          className="border-t border-zinc-200 dark:border-zinc-800 pt-8"
        >
          <div className="flex items-center gap-2.5 mb-5">
            <HelpCircle className="h-5 w-5 text-[#0A2540] dark:text-zinc-200 shrink-0" aria-hidden="true" />
            <h2
              id="faq-indicador-heading"
              className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] dark:text-white"
            >
              Dúvidas frequentes sobre {indicator.shortLabel}
            </h2>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            {faqItems.map((item, idx) => (
              <details key={item.question} className="py-4 first:pt-0 last:pb-0 group" open={idx === 0}>
                <summary className="cursor-pointer font-semibold text-base sm:text-lg text-[#0A2540] dark:text-zinc-100 list-none [&::-webkit-details-marker]:hidden flex items-center justify-between gap-3">
                  <span>{item.question}</span>
                  <ChevronDown className="h-5 w-5 text-zinc-400 group-open:rotate-180 transition-transform shrink-0" aria-hidden="true" />
                </summary>
                <p className="mt-2.5 text-sm sm:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed pr-6">
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
      </div>

      {/* ─── FAIXA 4: OUTROS INDICADORES, FERRAMENTAS, GUIAS & METODOLOGIA (960px) ─── */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 md:px-8 mt-10 space-y-10">
        <section
          aria-labelledby="outros-indicadores-heading"
          className="border-t border-zinc-200 dark:border-zinc-800 pt-8 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="outros-indicadores-heading"
              className="font-heading text-xl font-bold text-[#0A2540] dark:text-white"
            >
              Outros indicadores do trabalho e economia
            </h2>
            <Link
              href="/indicadores"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#BA2221] hover:underline min-h-[44px]"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Ver painel completo</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {otherIndicators.map((item) => (
              <Link
                key={item.id}
                href={`/indicadores/${item.slug}`}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 hover:border-[#0A2540] transition-colors"
              >
                <span className="text-xs font-semibold text-zinc-500">{item.source} · {item.referenceDate}</span>
                <span className="mt-1 font-heading text-base font-bold text-[#0A2540] dark:text-white">
                  {item.label}
                </span>
                <span className="mt-2 text-lg font-extrabold text-zinc-950 dark:text-zinc-100 tabular-nums">
                  {item.value}
                </span>
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/profissoes"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#0A2540] bg-[#0A2540] hover:bg-[#0A2540]/90 px-5 py-2.5 text-sm font-bold text-white transition-colors min-h-[44px]"
            >
              <span>Consultar salários por profissão (CBO)</span>
            </Link>
            <Link
              href="/ferramentas"
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white hover:border-[#0A2540] px-5 py-2.5 text-sm font-bold text-[#0A2540] transition-colors min-h-[44px]"
            >
              <Calculator className="h-4 w-4 text-[#BA2221]" aria-hidden="true" />
              <span>Simular Rescisão e Salário Grátis</span>
            </Link>
          </div>
        </section>

        <ToolsGuidesFeed articles={publishedArticles} />

        <footer className="border-t border-zinc-200 dark:border-zinc-800 pt-6 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 space-y-2 leading-relaxed">
          <p className="font-semibold text-zinc-800 dark:text-zinc-200">Fonte oficial e rastreabilidade (E-E-A-T)</p>
          <p>
            Fonte primária: <strong className="text-zinc-800 dark:text-zinc-200">{indicator.sourceName}</strong> (periodicidade{" "}
            {indicator.frequency.toLowerCase()}, referência {indicator.referenceDate}).
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            <a
              href={indicator.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[#0A2540] dark:text-blue-400 underline underline-offset-4 hover:text-[#BA2221]"
            >
              <span>Consultar fonte oficial primária</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            {cagedByUf && (
              <a
                href={cagedByUf.dataUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[#0A2540] dark:text-blue-400 underline underline-offset-4 hover:text-[#BA2221]"
              >
                <span>Recorte 45+ por UF (JSON)</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </div>
        </footer>
      </div>

      <StructuredData data={buildIndicatorDetailSchema(indicator, cagedByUf)} />
    </article>
    </>
  );
}
