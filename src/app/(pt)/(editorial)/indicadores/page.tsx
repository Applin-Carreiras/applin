import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import IndicatorSparklineChart from "@/components/editorial/IndicatorSparklineChart";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData, { buildIndicatorsHubSchema } from "@/components/seo/StructuredData";
import { fetchWorkerIndicators, type WorkerIndicator } from "@/lib/editorial/indicators";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";

export const revalidate = 86400;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Indicadores do Trabalho e Economia do Brasil | Applin",
  description:
    "Acompanhe os indicadores oficiais que afetam seu emprego e bolso: desemprego (IBGE), salário mínimo, vagas CLT (Novo Caged), IPCA e Selic com fontes primárias.",
  alternates: {
    canonical: `${SITE_URL}/indicadores`,
  },
  openGraph: {
    title: "Indicadores do Trabalho e Economia do Brasil | Applin",
    description:
      "Acompanhe os indicadores oficiais que afetam seu emprego e bolso: desemprego (IBGE), salário mínimo, vagas CLT (Novo Caged), IPCA e Selic com fontes primárias.",
    url: `${SITE_URL}/indicadores`,
    type: "website",
    siteName: "Applin Carreiras",
  },
  twitter: {
    card: "summary_large_image",
    title: "Indicadores do Trabalho e Economia do Brasil | Applin",
    description:
      "Desemprego (IBGE), salário mínimo, Novo Caged, IPCA e Selic explicados para o trabalhador brasileiro.",
  },
};

function getDeltaTextClass(item: WorkerIndicator): string {
  if (item.trend === "neutral" || !item.delta) return "text-zinc-500 dark:text-zinc-400";
  const isFavorable =
    (item.trend === "up" && item.positiveIsGood) ||
    (item.trend === "down" && !item.positiveIsGood);
  return isFavorable ? "text-emerald-700 dark:text-emerald-400" : "text-[#BA2221] dark:text-red-400";
}

function getDeltaPillClass(item: WorkerIndicator): string {
  if (item.trend === "neutral" || !item.delta) {
    return "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300";
  }
  const isFavorable =
    (item.trend === "up" && item.positiveIsGood) ||
    (item.trend === "down" && !item.positiveIsGood);
  return isFavorable
    ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
    : "bg-red-50 text-[#BA2221] dark:bg-red-950/60 dark:text-red-300";
}

const THEME_BLOCKS = [
  {
    title: "Emprego & Caged",
    description: "Saldo de vagas com carteira assinada e taxa oficial de desocupação no país.",
    href: "/indicadores/desemprego",
  },
  {
    title: "Salário & INSS",
    description: "Piso salarial nacional, correção de benefícios e impacto direto no MEI.",
    href: "/indicadores/salario-minimo",
  },
  {
    title: "Inflação & Compras",
    description: "Evolução do IPCA em 12 meses e perda do poder de compra das famílias.",
    href: "/indicadores/ipca-12m",
  },
  {
    title: "Negócios & Juros",
    description: "Taxa Selic para capital de giro de pequenas empresas e reservas seguras.",
    href: "/indicadores/selic",
  },
] as const;

export default async function IndicatorsHubPage() {
  const [indicators, publishedArticles] = await Promise.all([
    fetchWorkerIndicators(),
    Promise.resolve(blogPostsFromRegistry.filter((p) => p.status === "published")),
  ]);

  const leadIndicator = indicators[0];
  const laborIndicators = indicators.filter((i) => i.category === "trabalho");
  const economyIndicators = indicators.filter((i) => i.category === "economia");

  return (
    <div>
      <IndicatorsTickerBar indicators={indicators} />
      {/* ─── Hero Compacto Estilo InfoMoney Cotações ─── */}
      <StickySectionHero
        title="Indicadores do Trabalho e Economia"
        className="bg-[#0A2540] text-white py-8 sm:py-10 px-4 sm:px-6 lg:px-8 border-b border-white/10"
      >
        <div className="mx-auto max-w-7xl">
          <nav aria-label="Breadcrumb" className="text-xs text-white/65 mb-2 flex items-center gap-1.5">
            <Link href="/" className="hover:text-white transition-colors">
              Início
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">Indicadores</span>
          </nav>

          <h1 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Indicadores do Trabalho e Economia
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Acompanhe os números oficiais do Brasil (IBGE, Banco Central e MTE) com histórico e fontes primárias verificadas.
          </p>

          {/* Pills de navegação rápida para páginas individuais */}
          <div className="mt-5 flex flex-wrap items-center gap-2">
            {indicators.map((item) => (
              <Link
                key={item.id}
                href={`/indicadores/${item.slug}`}
                className="inline-flex items-center rounded-full border border-white/25 bg-white/5 hover:bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors min-h-[36px]"
              >
                {item.shortLabel}
              </Link>
            ))}
          </div>
        </div>
      </StickySectionHero>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-8 space-y-10">
        {/* ─── Painel Principal em 2 Colunas (Gráfico + Tabelas Organizadas) ─── */}
        <section aria-label="Painel resumido de indicadores" className="grid gap-6 lg:grid-cols-12 items-start">
          {/* Coluna Esquerda (8 cols): Destaque com Gráfico + Tabela Comparativa */}
          <div className="lg:col-span-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex flex-wrap items-baseline gap-3">
                <Link
                  href={`/indicadores/${leadIndicator.slug}`}
                  className="font-heading text-lg sm:text-xl font-bold text-[#0A2540] dark:text-white hover:text-[#BA2221] transition-colors"
                >
                  {leadIndicator.label}
                </Link>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#0A2540] dark:text-white tabular-nums">
                  {leadIndicator.value}
                </span>
                {leadIndicator.delta && (
                  <span className={`text-xs font-bold tabular-nums ${getDeltaTextClass(leadIndicator)}`}>
                    {leadIndicator.delta}
                  </span>
                )}
              </div>
              <span className="text-xs text-zinc-500 dark:text-zinc-400">
                Ref.: {leadIndicator.referenceDate} · {leadIndicator.source}
              </span>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-12 items-center">
              {/* Gráfico SVG da Série Histórica Real */}
              <div className="md:col-span-6">
                <IndicatorSparklineChart history={leadIndicator.history} accentColor="#166534" height={175} />
                <p className="mt-2 text-[11px] text-zinc-500 dark:text-zinc-400">
                  Evolução recente ({leadIndicator.sourceName})
                </p>
              </div>

              {/* Tabela Compacta de Resumo */}
              <div className="md:col-span-6">
                <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 pb-2 border-b border-zinc-200 dark:border-zinc-800">
                  <span>Indicador</span>
                  <div className="flex items-center gap-6">
                    <span>Atual</span>
                    <span className="w-16 text-right">Var.</span>
                  </div>
                </div>
                <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                  {indicators.map((item) => (
                    <Link
                      key={item.id}
                      href={`/indicadores/${item.slug}`}
                      className="flex items-center justify-between py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                    >
                      <span className="font-semibold text-[#0A2540] dark:text-zinc-100">
                        {item.shortLabel}
                      </span>
                      <div className="flex items-center gap-6 tabular-nums">
                        <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                        <span className={`w-16 text-right font-semibold ${getDeltaTextClass(item)}`}>
                          {item.delta ?? "—"}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
                <div className="mt-4">
                  <Link
                    href={`/indicadores/${leadIndicator.slug}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#0A2540] hover:bg-[#061526] px-4 py-2.5 text-xs font-bold text-white transition-colors min-h-[40px]"
                  >
                    <span>Ver série completa de {leadIndicator.shortLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </div>

          {/* Coluna Direita (4 cols): 2 Caixas Compactas Empilhadas */}
          <div className="lg:col-span-4 space-y-4">
            {/* Caixa 1: Trabalho & Renda */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-100 dark:border-zinc-800">
                <h2 className="font-heading text-base font-bold text-[#0A2540] dark:text-white">
                  Trabalho &amp; Renda
                </h2>
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">IBGE / MTE</span>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {laborIndicators.map((item) => (
                  <Link
                    key={item.id}
                    href={`/indicadores/${item.slug}`}
                    className="flex items-center justify-between py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                  >
                    <span className="font-semibold text-[#0A2540] dark:text-zinc-200">{item.label}</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                      <span className={`text-[11px] font-semibold ${getDeltaTextClass(item)}`}>
                        {item.delta ?? item.referenceDate}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Caixa 2: Preços & Juros */}
            <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-zinc-100 dark:border-zinc-800">
                <h2 className="font-heading text-base font-bold text-[#0A2540] dark:text-white">
                  Preços &amp; Juros
                </h2>
                <span className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400">BCB / Copom</span>
              </div>
              <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                {economyIndicators.map((item) => (
                  <Link
                    key={item.id}
                    href={`/indicadores/${item.slug}`}
                    className="flex items-center justify-between py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-zinc-800/60 px-1.5 -mx-1.5 rounded transition-colors"
                  >
                    <span className="font-semibold text-[#0A2540] dark:text-zinc-200">{item.label}</span>
                    <div className="flex items-center gap-3 tabular-nums">
                      <span className="font-bold text-zinc-900 dark:text-white">{item.value}</span>
                      <span className={`text-[11px] font-semibold ${getDeltaTextClass(item)}`}>
                        {item.delta ?? item.referenceDate}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── Faixa Horizontal de Mini-Cards (Estilo Ações no InfoMoney) ─── */}
        <section aria-label="Acesso rápido por indicador">
          <h2 className="font-heading text-lg font-bold text-[#0A2540] dark:text-white mb-3">
            Indicadores do Brasil
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {indicators.map((item) => (
              <Link
                key={item.id}
                href={`/indicadores/${item.slug}`}
                className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 hover:border-[#0A2540] dark:hover:border-zinc-600 transition-colors"
              >
                <p className="text-xs font-bold text-zinc-600 dark:text-zinc-400 truncate">
                  {item.shortLabel}
                </p>
                <div className="mt-2 flex items-baseline justify-between gap-2">
                  <span className="text-base font-extrabold text-[#0A2540] dark:text-white tabular-nums">
                    {item.value}
                  </span>
                  <span
                    className={`inline-flex items-center rounded px-1.5 py-0.5 text-[11px] font-bold tabular-nums ${getDeltaPillClass(item)}`}
                  >
                    {item.delta ?? item.referenceDate}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* ─── 4 Blocos Temáticos Compactos (Estilo B3 / Ações / FIIs do InfoMoney) ─── */}
        <section aria-label="Indicadores por tema">
          <h2 className="font-heading text-lg font-bold text-[#0A2540] dark:text-white mb-3">
            Explore por Tema
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {THEME_BLOCKS.map((block) => (
              <div
                key={block.title}
                className="flex flex-col justify-between rounded-xl bg-zinc-100/80 dark:bg-zinc-900 border border-zinc-200/70 dark:border-zinc-800 p-5"
              >
                <div>
                  <h3 className="font-heading text-base font-bold text-[#0A2540] dark:text-white">
                    {block.title}
                  </h3>
                  <p className="mt-1.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {block.description}
                  </p>
                </div>
                <div className="mt-4">
                  <Link
                    href={block.href}
                    className="inline-flex items-center rounded-full bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-[#BA2221] dark:hover:bg-[#BA2221] dark:hover:text-white px-4 py-1.5 text-xs font-bold transition-colors min-h-[36px]"
                  >
                    Acessar
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ─── Publicidade Display (Auto Ads Desativado — CLS Zero) ─── */}
        <AdSenseDisplay className="!my-4" />

        {/* ─── Metodologia e Transparência (FAQ Interativo) ─── */}
        <section aria-label="Perguntas frequentes sobre os indicadores" className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6">
          <h2 className="font-heading text-xl font-bold text-[#0A2540] dark:text-white">
            Metodologia e Transparência dos Dados
          </h2>
          <p className="mt-1 mb-4 text-xs text-zinc-500 dark:text-zinc-400">
            Clique em qualquer pergunta abaixo para abrir ou fechar a explicação:
          </p>
          <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
            <details className="py-2.5 group" open>
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer text-sm font-semibold text-[#0A2540] dark:text-zinc-100 flex items-center justify-between gap-4 min-h-[44px] rounded-lg px-2 -mx-2 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                <span>De onde vêm os dados exibidos nesta página e na barra superior?</span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-[#0A2540] dark:text-zinc-200 group-hover:bg-[#0A2540] group-hover:text-white group-open:bg-[#0A2540] group-open:text-white transition-all">
                  <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-2 px-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                Os indicadores de Desemprego (PNAD Contínua), Salário Mínimo, IPCA acumulado em 12 meses e Selic Meta são consultados diretamente na API oficial de Dados Abertos do Banco Central do Brasil (SGS), com atualização automática a cada 6 horas. O saldo de vagas CLT (Novo Caged) segue os balanços oficiais do Ministério do Trabalho e Emprego.
              </p>
            </details>
            <details className="py-2.5 group">
              <summary className="list-none [&::-webkit-details-marker]:hidden cursor-pointer text-sm font-semibold text-[#0A2540] dark:text-zinc-100 flex items-center justify-between gap-4 min-h-[44px] rounded-lg px-2 -mx-2 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors">
                <span>Qual a diferença entre a taxa de desemprego do IBGE e o saldo do Novo Caged?</span>
                <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 dark:bg-zinc-800 text-[#0A2540] dark:text-zinc-200 group-hover:bg-[#0A2540] group-hover:text-white group-open:bg-[#0A2540] group-open:text-white transition-all">
                  <ChevronDown className="h-4 w-4 transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                </span>
              </summary>
              <p className="mt-2 px-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                A PNAD Contínua (IBGE) entrevista domicílios em todo o país e retrata tanto o trabalho com carteira assinada quanto o trabalho por conta própria e informal. Já o Novo Caged (MTE) contabiliza exclusivamente os contratos formais regidos pela CLT.
              </p>
            </details>
          </div>
        </section>

        {/* Feed de Guias e Artigos relacionados */}
        <ToolsGuidesFeed articles={publishedArticles} />
      </div>

      {/* ─── Schema.org Structured Data ─── */}
      <StructuredData data={buildIndicatorsHubSchema(indicators)} />
    </div>
  );
}
