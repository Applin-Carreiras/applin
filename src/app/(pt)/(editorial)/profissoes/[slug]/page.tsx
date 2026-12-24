import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  FileText,
  HelpCircle,
  Search,
  TrendingUp,
} from "lucide-react";
import IndicatorsTickerBar from "@/components/layout/IndicatorsTickerBar";
import { fetchWorkerIndicators } from "@/lib/editorial/indicators";
import BlogArticleCover from "@/components/blog/BlogArticleCover";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay, AdSenseMultiplex } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildProfissaoSchema } from "@/components/seo/profissoesSchema";
import CopyCboButton from "@/components/editorial/profissoes/CopyCboButton";
import ProfissaoUfTable from "@/components/editorial/profissoes/ProfissaoUfTable";
import {
  PROFISSOES_CDN_BASE,
  buildProfissaoFaqItems,
  fetchProfissaoMvpBySlug,
  fetchProfissoesManifest,
  formatCurrencyBrl,
  formatIntegerPtBr,
} from "@/lib/editorial/profissoes";
import { buildProfissaoMetaDescription } from "@/lib/editorial/profissoesContent";
import {
  buildAtividadeSeoDetail,
  buildProfissaoEditorialSections,
  buildProfissaoGeoCitationBlock,
  buildProfissaoSeoTitle,
  formatPortugueseJobTitle,
  resolveRelatedGuidesForProfissao,
} from "@/lib/editorial/profissoesContent";
import {
  resolveAtividadesProfissao,
  resolveFerramentasProfissao,
  resolveMediaProfissao,
} from "@/lib/editorial/profissoesCuradoria";
import { fetchLiveEditorialPosts } from "@/lib/editorial/articleService";

export const revalidate = 3600;
export const dynamicParams = true;

const SITE_URL = "https://applin.com.br";

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  const manifest = await fetchProfissoesManifest();
  if (!manifest?.ocupacoes_destaque?.length) return [];
  return manifest.ocupacoes_destaque.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await fetchProfissaoMvpBySlug(slug);

  if (!resolved) {
    return {
      title: "Profissão não encontrada | Applin",
    };
  }

  const { detalhe } = resolved;
  const tituloNatural = formatPortugueseJobTitle(detalhe.titulo);
  const canonical = `${SITE_URL}/profissoes/${detalhe.slug}`;
  const title = buildProfissaoSeoTitle(tituloNatural, detalhe.cbo_formatado, 60, detalhe.slug);
  const salarioStr = formatCurrencyBrl(
    detalhe.mercado_caged_12m.geral?.salario_admissao_mediano ??
      detalhe.mercado_caged_12m.geral?.salario_admissao_medio,
  );
  const mediaCurada = resolveMediaProfissao(detalhe);
  const description = buildProfissaoMetaDescription(
    tituloNatural,
    detalhe.cbo_formatado,
    salarioStr,
    detalhe.mercado_caged_12m.meses_cobertos,
  );

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      type: "website",
      siteName: "Applin Carreiras",
      ...(mediaCurada?.coverHorizontal
        ? { images: [{ url: mediaCurada.coverHorizontal, alt: mediaCurada.coverAlt || tituloNatural }] }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      ...(mediaCurada?.coverHorizontal ? { images: [mediaCurada.coverHorizontal] } : {}),
    },
  };
}

export default async function ProfissaoDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const resolved = await fetchProfissaoMvpBySlug(slug);

  if (!resolved) {
    notFound();
  }

  const { manifest, detalhe } = resolved;
  const tituloNatural = formatPortugueseJobTitle(detalhe.titulo);
  const familiaNatural = formatPortugueseJobTitle(detalhe.hierarquia.familia.titulo);
  const faqItems = buildProfissaoFaqItems(detalhe);
  const editorialSections = buildProfissaoEditorialSections(detalhe);
  const atividadesCuradas = resolveAtividadesProfissao(detalhe);
  const mediaCurada = resolveMediaProfissao(detalhe);
  const contextualTools = resolveFerramentasProfissao(detalhe, 3);
  const geoCitation = buildProfissaoGeoCitationBlock(detalhe);
  const [publishedArticles, indicators] = await Promise.all([
    fetchLiveEditorialPosts({ status: "published", limit: 300 }),
    fetchWorkerIndicators(),
  ]);
  const relatedGuides = resolveRelatedGuidesForProfissao(detalhe, publishedArticles, 3);
  const mvpSlugSet = new Set(manifest.ocupacoes_destaque.map((d) => d.slug));
  const caged = detalhe.mercado_caged_12m;
  const geral = caged.geral;
  const r45 = caged.recorte_45_mais;
  const qbq = detalhe.qualificacao_qbq;
  const jsonCdnUrl = `${PROFISSOES_CDN_BASE}/ocupacoes/${detalhe.cbo}.json`;

  const saldoPositivo = (geral?.saldo ?? 0) >= 0;
  const medianaGeral = geral ? formatCurrencyBrl(geral.salario_admissao_mediano ?? geral.salario_admissao_medio) : "—";
  const mediana45 = r45 ? formatCurrencyBrl(r45.salario_admissao_mediano ?? r45.salario_admissao_medio) : "—";

  return (
    <>
      <IndicatorsTickerBar indicators={indicators} />
      <article className="bg-background pb-12 pt-3 md:pb-16 md:pt-4">
      {/* ─── FAIXA 1: CABEÇALHO EDITORIAL CENTRALIZADO (768px, padrão Applin) ─── */}
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6">
        <nav aria-label="Breadcrumb" className="text-xs sm:text-sm text-zinc-500 flex flex-wrap items-center gap-1.5 mb-2">
          <Link href="/" className="hover:text-[#0A2540] transition-colors">
            Início
          </Link>
          <span aria-hidden="true">/</span>
          <Link href="/profissoes" className="hover:text-[#0A2540] transition-colors">
            Profissões
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-900 font-semibold">{tituloNatural}</span>
        </nav>

        <header className="space-y-2.5 sm:space-y-3 border-b border-zinc-200 pb-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <CopyCboButton cboFormatado={detalhe.cbo_formatado} />
            <span className="text-xs sm:text-sm text-zinc-600 inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-zinc-400 shrink-0" aria-hidden="true" />
              <span>
                Família <span className="tabular-nums font-medium">{detalhe.hierarquia.familia.codigo}</span>: {familiaNatural}
              </span>
            </span>
          </div>

          <h1 className="font-heading text-[28px] sm:text-[34px] md:text-[38px] font-bold tracking-tight text-zinc-950 leading-[1.13] text-balance">
            {tituloNatural}: salário CLT, CBO {detalhe.cbo_formatado} e o que faz
          </h1>

          {/* Resposta curta citável (GEO) — no mobile vem ANTES da imagem */}
          {caged.disponivel && geral && (
            <p className="text-[15px] sm:text-lg text-zinc-700 leading-[1.6]">
              O salário mediano de admissão CLT de <strong className="text-[#0A2540]">{tituloNatural}</strong> (CBO{" "}
              <strong className="text-[#0A2540] tabular-nums">{detalhe.cbo_formatado}</strong>) é de{" "}
              <strong className="text-[#0A2540] tabular-nums">{medianaGeral}</strong>
              {r45
                ? ` no recorte geral e ${mediana45} entre profissionais com 45 anos ou mais (${formatIntegerPtBr(r45.admissoes)} admissões formais 45+)`
                : ""}
              {caged.janela_inicio && caged.janela_fim
                ? `, entre ${caged.janela_inicio} e ${caged.janela_fim}`
                : ""}
              , segundo microdados do Novo CAGED/MTE em tabulação do Applin.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs sm:text-sm text-zinc-600 pt-1">
            <span className="font-semibold text-zinc-900">Applin Editorial</span>
            <span aria-hidden="true">·</span>
            <span>Fonte: Novo CAGED / CBO 2002 (MTE)</span>
            {caged.janela_inicio && caged.janela_fim && (
              <>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">Período: {caged.janela_inicio} a {caged.janela_fim}</span>
              </>
            )}
          </div>

          {detalhe.sinonimos.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="text-xs font-semibold text-zinc-500 mr-1">Também chamado de:</span>
              {detalhe.sinonimos.slice(0, 6).map((sin) => (
                <span
                  key={sin}
                  className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-zinc-700 border border-slate-200/80"
                >
                  {formatPortugueseJobTitle(sin)}
                </span>
              ))}
            </div>
          )}
        </header>

        {/* Foto leve e específica do ofício com legenda e crédito E-E-A-T */}
        {mediaCurada && (
          <div className="mt-3.5 sm:mt-4">
            <BlogArticleCover media={mediaCurada} title={tituloNatural} className="w-full" />
          </div>
        )}
      </div>

      {/* ─── FAIXA 2: KPIs & FICHA TÉCNICA (expandida centralizada até 960px) ─── */}
      {caged.disponivel && geral && (
        <section
          aria-labelledby="kpis-caged-heading"
          className="mx-auto w-full max-w-[960px] px-4 sm:px-6 md:px-8 mt-8 sm:mt-10"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h2
              id="kpis-caged-heading"
              className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
            >
              Mercado formal CLT nos últimos {caged.meses_cobertos} meses
            </h2>
            {caged.janela_inicio && caged.janela_fim && (
              <span className="text-xs font-semibold text-slate-600 bg-slate-100 px-2.5 py-1 rounded-full tabular-nums">
                Novo CAGED · {caged.janela_inicio} a {caged.janela_fim}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
            <div className="h-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Mediana salarial geral (CLT)
              </p>
              <p className="mt-1.5 font-heading text-2xl sm:text-3xl font-bold text-[#0A2540] tabular-nums">
                {medianaGeral}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                Média geral: {formatCurrencyBrl(geral.salario_admissao_medio)}
                {geral.salario_admissao_p25 !== null && geral.salario_admissao_p75 !== null
                  ? ` · P25–P75: ${formatCurrencyBrl(geral.salario_admissao_p25)} a ${formatCurrencyBrl(geral.salario_admissao_p75)}`
                  : ""}
              </p>
            </div>

            <div className="h-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Mediana salarial 45+ (CLT)
              </p>
              <p className="mt-1.5 font-heading text-2xl sm:text-3xl font-bold text-[#0A2540] tabular-nums">
                {mediana45}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                {r45
                  ? `${formatIntegerPtBr(r45.admissoes)} admissões 45+ (${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}% do total)`
                  : "Recorte 45+ indisponível"}
              </p>
            </div>

            <div className="h-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Admissões CLT (12m)
              </p>
              <p className="mt-1.5 font-heading text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                {formatIntegerPtBr(geral.admissoes)}
              </p>
              <p className="mt-1 text-xs text-slate-600 tabular-nums">
                Desligamentos: {formatIntegerPtBr(geral.desligamentos)}
              </p>
            </div>

            <div className="h-full rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-4 sm:p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Saldo líquido CLT (12m)
              </p>
              <p
                className={`mt-1.5 font-heading text-2xl sm:text-3xl font-bold tabular-nums ${
                  saldoPositivo ? "text-emerald-700" : "text-red-700"
                }`}
              >
                {saldoPositivo ? `+${formatIntegerPtBr(geral.saldo)}` : formatIntegerPtBr(geral.saldo)}
              </p>
              <p className="mt-1 text-xs text-slate-600">
                {saldoPositivo ? "Admissões acima de desligamentos" : "Desligamentos acima de admissões"}
              </p>
            </div>
          </div>

          {/* Tabela Técnica Semântica da Ocupação (HTML inicial SSR para SEO & GEO) */}
          <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <caption className="sr-only">
                Ficha técnica da ocupação {tituloNatural} (CBO {detalhe.cbo_formatado})
              </caption>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600 w-1/2">
                    Código oficial CBO 2002
                  </th>
                  <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                    {detalhe.cbo_formatado}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                    Mediana salarial geral (admissão CLT)
                  </th>
                  <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                    {medianaGeral}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                    Mediana salarial 45+ (admissão CLT)
                  </th>
                  <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                    {mediana45}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                    Admissões formais 45+ (últimos {caged.meses_cobertos} meses)
                  </th>
                  <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                    {r45 ? formatIntegerPtBr(r45.admissoes) : "Indisponível"}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                    Saldo líquido de empregos CLT ({caged.meses_cobertos}m)
                  </th>
                  <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                    {saldoPositivo ? `+${formatIntegerPtBr(geral.saldo)}` : formatIntegerPtBr(geral.saldo)}
                  </td>
                </tr>
                <tr>
                  <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                    Fonte e janela de apuração
                  </th>
                  <td className="px-4 py-2.5 text-slate-700">
                    Novo CAGED / MTE{caged.janela_inicio && caged.janela_fim ? ` (${caged.janela_inicio} a ${caged.janela_fim})` : ""}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ─── FAIXA 3: CORPO EDITORIAL & ATIVIDADES CURADAS (coluna centralizada 768px) ─── */}
      <div className="mx-auto w-full max-w-3xl px-4 sm:px-6 mt-10 space-y-8">
        <div className="space-y-8 border-t border-slate-200 pt-8">
          {editorialSections.map((sec) => (
            <section key={sec.id} aria-labelledby={`sec-${sec.id}`} className="space-y-3">
              <h2
                id={`sec-${sec.id}`}
                className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] leading-snug"
              >
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base sm:text-[17px] text-zinc-700 leading-[1.7]">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* Atividades típicas curadas (sem ruído de família CBO) */}
        {(qbq.disponivel || atividadesCuradas.length > 0) && (
          <section
            aria-labelledby="competencias-heading"
            className="border-t border-slate-200 pt-8 space-y-5"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <Briefcase className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
                <h2
                  id="competencias-heading"
                  className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
                >
                  Principais atividades e competências ({detalhe.cbo_formatado})
                </h2>
              </div>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
                Atribuições revisadas da rotina de {tituloNatural} com base na CBO 2002 (MTE)
                {qbq.disponivel ? " e no Quadro Brasileiro de Qualificações (QBQ)" : ""}.
                Clique em cada atividade para ver como descrevê-la no currículo.
              </p>
            </div>

            {atividadesCuradas.length > 0 && (
              <div className="space-y-2.5">
                {atividadesCuradas.map((ativ) => {
                  const detail = buildAtividadeSeoDetail(ativ, detalhe);
                  return (
                    <details
                      key={ativ}
                      className="group rounded-lg bg-[#F8FAFC] border border-slate-200/80 px-4 py-3 open:bg-white open:border-slate-300 transition-colors"
                    >
                      <summary className="flex cursor-pointer items-center justify-between gap-2 text-sm sm:text-base font-medium text-slate-800 hover:text-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] rounded list-none [&::-webkit-details-marker]:hidden">
                        <span className="flex items-start gap-2 leading-snug">
                          <CheckCircle2 className="w-4 h-4 text-[#BA2221] shrink-0 mt-1" aria-hidden="true" />
                          <span>{ativ}</span>
                        </span>
                        <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" aria-hidden="true" />
                      </summary>
                      <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2 text-sm text-slate-600 leading-relaxed">
                        <p>{detail.resumoPratico}</p>
                        <p className="rounded-md bg-slate-50 px-3 py-2 text-slate-700">
                          <strong className="text-[#0A2540]">Como colocar no currículo:</strong>{" "}
                          {detail.exemploCurriculo}
                        </p>
                      </div>
                    </details>
                  );
                })}
              </div>
            )}

            {qbq.disponivel && (qbq.conhecimentos.length > 0 || qbq.habilidades.length > 0 || qbq.atitudes.length > 0) && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-2">
                {qbq.conhecimentos.length > 0 && (
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Conhecimentos (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.conhecimentos.slice(0, 6).map((c) => (
                        <li key={c} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {qbq.habilidades.length > 0 && (
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Habilidades (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.habilidades.slice(0, 6).map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {qbq.atitudes.length > 0 && (
                  <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/70 p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Atitudes (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.atitudes.slice(0, 6).map((a) => (
                        <li key={a} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{a}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        <AdSenseDisplay className="!my-0" />
      </div>

      {/* ─── FAIXA 4: VEJA SEU ESTADO (expandida centralizada até 960px + CSV) ─── */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 md:px-8 mt-10">
        <ProfissaoUfTable
          titulo={tituloNatural}
          slug={detalhe.slug}
          cboFormatado={detalhe.cbo_formatado}
          porUf={caged.por_uf}
          janelaInicio={caged.janela_inicio}
          janelaFim={caged.janela_fim}
          geoCitation={geoCitation}
        />
      </div>

      {/* ─── FAIXA 5: FAQ PRÁTICO (coluna centralizada 768px) ─── */}
      {faqItems.length > 0 && (
        <section
          aria-labelledby="faq-profissao-heading"
          className="mx-auto w-full max-w-3xl px-4 sm:px-6 mt-10"
        >
          <div className="border-t border-slate-200 pt-8">
            <div className="flex items-center gap-2.5 mb-5">
              <HelpCircle className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
              <h2
                id="faq-profissao-heading"
                className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
              >
                Dúvidas frequentes sobre {tituloNatural}
              </h2>
            </div>

            <div className="divide-y divide-slate-200">
              {faqItems.map((item, idx) => (
                <details key={item.question} className="group py-4 first:pt-0 last:pb-0" open={idx === 0}>
                  <summary className="flex cursor-pointer items-center justify-between rounded-md text-base sm:text-lg font-semibold text-slate-900 hover:text-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] list-none [&::-webkit-details-marker]:hidden">
                    <span className="pr-4 leading-snug">{item.question}</span>
                    <ChevronDown className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform shrink-0" aria-hidden="true" />
                  </summary>
                  <p className="mt-2.5 text-sm sm:text-base text-slate-700 leading-relaxed pr-6">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ─── FAIXA 6: GUIAS, FERRAMENTAS, RELACIONADAS & METODOLOGIA (960px) ─── */}
      <div className="mx-auto w-full max-w-[960px] px-4 sm:px-6 md:px-8 mt-10 space-y-10">
        {relatedGuides.length > 0 && (
          <section
            aria-labelledby="guias-relacionados-heading"
            className="border-t border-slate-200 pt-8 space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
                <h2
                  id="guias-relacionados-heading"
                  className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
                >
                  Guias de currículo e carreira relacionados
                </h2>
              </div>
              <Link
                href="/blog/recentes"
                className="text-xs sm:text-sm font-bold text-[#0A2540] hover:text-[#BA2221] transition-colors"
              >
                Ver todos os guias →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
              {relatedGuides.map((post) => (
                <Link
                  key={post.slug}
                  href={`/blog/${post.slug}`}
                  className="h-full group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 hover:border-[#0A2540] transition-colors"
                >
                  <div>
                    <p className="font-heading text-base font-bold text-slate-900 group-hover:text-[#BA2221] transition-colors leading-snug line-clamp-2">
                      {post.title}
                    </p>
                    {post.description && (
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                        {post.description}
                      </p>
                    )}
                  </div>
                  <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-[#0A2540]">
                    <span>Ler guia</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="ctas-profissao-heading"
          className="border-t border-slate-200 pt-8 space-y-4"
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
            <h2
              id="ctas-profissao-heading"
              className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540]"
            >
              Ferramentas gratuitas para {tituloNatural}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
            {contextualTools.map((tool, index) => {
              const isPrimary = index === 0;
              const Icon =
                tool.slug === "comparador-profissoes"
                  ? TrendingUp
                  : tool.slug === "consulta-cbo"
                    ? Search
                    : FileText;
              const iconColor =
                tool.slug === "comparador-profissoes"
                  ? "text-emerald-700"
                  : tool.slug === "consulta-cbo"
                    ? "text-[#BA2221]"
                    : "text-[#0A2540]";

              return (
                <Link
                  key={tool.slug}
                  href={`/ferramentas/${tool.slug}`}
                  className={`h-full group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border transition-colors ${
                    isPrimary
                      ? "border-[#0A2540]/40 ring-1 ring-[#0A2540]/10 hover:border-[#0A2540]"
                      : "border-slate-200 hover:border-[#0A2540]"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <Icon className={`w-5 h-5 ${iconColor} shrink-0`} aria-hidden="true" />
                      {isPrimary && (
                        <span className="text-[11px] font-bold uppercase tracking-wider text-[#BA2221] bg-red-50 px-2 py-0.5 rounded-full">
                          Recomendada
                        </span>
                      )}
                    </div>
                    <p className="font-bold text-base text-[#0A2540] group-hover:text-[#BA2221] transition-colors leading-snug">
                      {tool.name}
                    </p>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed line-clamp-3">
                      {tool.shortDescription}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
                    <span>Abrir ferramenta grátis</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </section>

        {detalhe.ocupacoes_relacionadas.length > 0 && (
          <section aria-labelledby="relacionadas-heading" className="border-t border-slate-200 pt-8 space-y-3">
            <div>
              <h2
                id="relacionadas-heading"
                className="font-heading text-xl font-bold text-[#0A2540]"
              >
                Profissões parecidas na mesma área
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Cargos relacionados na tabela oficial do MTE (grupo{" "}
                <span className="font-mono tabular-nums">{detalhe.hierarquia.familia.codigo}</span>) — clique para ver salário e código CBO.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {detalhe.ocupacoes_relacionadas.map((rel) => {
                const relTitle = formatPortugueseJobTitle(rel.titulo);
                const cboFmt = `${rel.cbo.slice(0, 4)}-${rel.cbo.slice(4)}`;
                const href = mvpSlugSet.has(rel.slug)
                  ? `/profissoes/${rel.slug}`
                  : `/ferramentas/consulta-cbo?q=${encodeURIComponent(cboFmt)}`;
                return (
                  <Link
                    key={rel.cbo}
                    href={href}
                    className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-full border border-slate-200 bg-white text-sm font-medium text-[#0A2540] hover:bg-[#0A2540] hover:text-white hover:border-[#0A2540] transition-colors"
                  >
                    <span>{relTitle}</span>
                    <ArrowRight className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        <ToolsGuidesFeed articles={publishedArticles} />

        <footer className="border-t border-slate-200 pt-6 text-xs sm:text-sm text-slate-600 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-800">Metodologia e fontes oficiais (E-E-A-T)</p>
          <p>{detalhe.rastreabilidade.metodologia_curta}</p>
          <p>{detalhe.rastreabilidade.citacao_pronta}</p>
          <div className="flex flex-wrap items-center gap-4 pt-1">
            {detalhe.rastreabilidade.fontes_links.map((src) => (
              <a
                key={src.url}
                href={src.url}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#0A2540] underline underline-offset-4 hover:text-[#BA2221]"
              >
                {src.nome}
              </a>
            ))}
            <a
              href={jsonCdnUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#0A2540] underline underline-offset-4 hover:text-[#BA2221]"
            >
              Dados estruturados (JSON)
            </a>
            <Link
              href="/indicadores/caged"
              className="font-semibold text-[#0A2540] underline underline-offset-4 hover:text-[#BA2221]"
            >
              Painel do Novo CAGED
            </Link>
          </div>
        </footer>

        <AdSenseMultiplex className="!my-0" />
      </div>

      <StructuredData data={buildProfissaoSchema(detalhe, faqItems)} />
    </article>
    </>
  );
}
