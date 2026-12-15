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
import StickySectionHero from "@/components/editorial/StickySectionHero";
import ToolsGuidesFeed from "@/components/editorial/ToolsGuidesFeed";
import { AdSenseDisplay, AdSenseMultiplex } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildProfissaoSchema } from "@/components/seo/profissoesSchema";
import CopyCboButton from "@/components/editorial/profissoes/CopyCboButton";
import ProfissaoUfTable from "@/components/editorial/profissoes/ProfissaoUfTable";
import {
  buildProfissaoFaqItems,
  fetchProfissaoMvpBySlug,
  fetchProfissoesManifest,
  formatCurrencyBrl,
  formatIntegerPtBr,
} from "@/lib/editorial/profissoes";
import {
  buildAtividadeSeoDetail,
  buildProfissaoEditorialSections,
  buildProfissaoSeoTitle,
  formatPortugueseJobTitle,
  resolveRelatedGuidesForProfissao,
} from "@/lib/editorial/profissoesContent";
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
  const title = buildProfissaoSeoTitle(tituloNatural, detalhe.cbo_formatado);
  const salarioStr = formatCurrencyBrl(
    detalhe.mercado_caged_12m.geral?.salario_admissao_mediano ??
      detalhe.mercado_caged_12m.geral?.salario_admissao_medio,
  );
  const description = `Guia completo de ${tituloNatural} (CBO ${detalhe.cbo_formatado}): o que faz, salário mediano CLT (${salarioStr}), contratações 45+ por estado no Novo CAGED e como destacar no currículo ATS.`;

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
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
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
  const publishedArticles = await fetchLiveEditorialPosts({ status: "published", limit: 300 });
  const relatedGuides = resolveRelatedGuidesForProfissao(detalhe, publishedArticles, 3);
  const mvpSlugSet = new Set(manifest.ocupacoes_destaque.map((d) => d.slug));
  const caged = detalhe.mercado_caged_12m;
  const geral = caged.geral;
  const r45 = caged.recorte_45_mais;
  const qbq = detalhe.qualificacao_qbq;

  const saldoPositivo = (geral?.saldo ?? 0) >= 0;

  return (
    <div>
      {/* ─── Hero Editorial com CBO copiável ─── */}
      <StickySectionHero
        title={`${tituloNatural} — CBO ${detalhe.cbo_formatado}`}
        className="bg-[#0A2540] text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800"
        containerClassName="max-w-5xl mx-auto"
        backHref="/profissoes"
        backLabel="← Profissões"
      >
        <div className="max-w-5xl mx-auto space-y-4">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap items-center gap-1.5">
            <Link href="/" className="hover:text-white transition-colors">
              Início
            </Link>
            <span aria-hidden="true">/</span>
            <Link href="/profissoes" className="hover:text-white transition-colors">
              Profissões
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-white font-semibold">{tituloNatural}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <CopyCboButton cboFormatado={detalhe.cbo_formatado} />
            <span className="text-xs sm:text-sm text-slate-300 inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                Família <span className="tabular-nums">{detalhe.hierarquia.familia.codigo}</span>: {familiaNatural}
              </span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            {tituloNatural}
          </h1>

          {detalhe.sinonimos.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Sinônimos oficiais:
              </span>
              {detalhe.sinonimos.slice(0, 6).map((sin) => (
                <span
                  key={sin}
                  className="text-xs font-medium px-2.5 py-1 rounded-full bg-white/10 text-slate-100 border border-white/15"
                >
                  {formatPortugueseJobTitle(sin)}
                </span>
              ))}
            </div>
          )}
        </div>
      </StickySectionHero>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        {/* ─── Resumo Executivo Citável (GEO) ─── */}
        {caged.disponivel && geral && (
          <section
            aria-label={`Resumo da ocupação ${tituloNatural}`}
            className="rounded-xl border border-slate-200 bg-[#F8FAFC] px-5 py-4"
          >
            <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
              A ocupação de <strong className="text-[#0A2540]">{tituloNatural}</strong> (CBO{" "}
              <strong className="text-[#0A2540]">{detalhe.cbo_formatado}</strong>) apresenta salário mediano de admissão CLT de{" "}
              <strong className="text-[#0A2540] tabular-nums">
                {formatCurrencyBrl(geral.salario_admissao_mediano ?? geral.salario_admissao_medio)}
              </strong>
              {r45
                ? ` e registrou ${formatIntegerPtBr(r45.admissoes)} contratações de profissionais com 45 anos ou mais`
                : ""}
              {caged.janela_inicio && caged.janela_fim
                ? ` no Novo CAGED (${caged.janela_inicio} a ${caged.janela_fim})`
                : " no Novo CAGED"}
              , segundo dados oficiais do Ministério do Trabalho e Emprego (MTE).
            </p>
          </section>
        )}

        {/* ─── 4 KPIs Principais (Novo CAGED 12m) ─── */}
        {caged.disponivel && geral && (
          <section aria-labelledby="kpis-caged-heading">
            <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
              <h2
                id="kpis-caged-heading"
                className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
              >
                Mercado de trabalho CLT nos últimos {caged.meses_cobertos} meses
              </h2>
              {caged.janela_inicio && caged.janela_fim && (
                <span className="text-xs font-semibold text-slate-500 tabular-nums">
                  Novo CAGED · {caged.janela_inicio} a {caged.janela_fim}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
              <div className="h-full rounded-xl bg-[#F8FAFC] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Salário mediano (admissão)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0A2540] tabular-nums">
                  {formatCurrencyBrl(geral.salario_admissao_mediano ?? geral.salario_admissao_medio)}
                </p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">
                  Média geral: {formatCurrencyBrl(geral.salario_admissao_medio)}
                  {geral.salario_admissao_p25 !== null && geral.salario_admissao_p75 !== null
                    ? ` · P25–P75 (50% centrais): ${formatCurrencyBrl(geral.salario_admissao_p25)} a ${formatCurrencyBrl(geral.salario_admissao_p75)}`
                    : ""}
                </p>
              </div>

              <div className="h-full rounded-xl bg-[#F8FAFC] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Admissões CLT (12m)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-slate-950 tabular-nums">
                  {formatIntegerPtBr(geral.admissoes)}
                </p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">
                  Desligamentos: {formatIntegerPtBr(geral.desligamentos)}
                </p>
              </div>

              <div className="h-full rounded-xl bg-[#F8FAFC] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saldo de vagas (12m)
                </p>
                <p
                  className={`mt-1.5 font-serif text-2xl sm:text-3xl font-bold tabular-nums ${
                    saldoPositivo ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {saldoPositivo ? `+${formatIntegerPtBr(geral.saldo)}` : formatIntegerPtBr(geral.saldo)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {saldoPositivo ? "Geração líquida positiva" : "Retração líquida no período"}
                </p>
              </div>

              <div className="h-full rounded-xl bg-[#F8FAFC] p-5">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Contratações 45+ (12m)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0A2540] tabular-nums">
                  {formatIntegerPtBr(r45?.admissoes)}
                </p>
                <p className="mt-1 text-xs text-slate-600 tabular-nums">
                  {r45
                    ? `${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}% das vagas · Mediana ${formatCurrencyBrl(r45.salario_admissao_mediano)}`
                    : "Recorte 45+ indisponível"}
                </p>
              </div>
            </div>

            {/* ─── Tabela Técnica Semântica da Ocupação (GEO) ─── */}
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
                      Mediana salarial de admissão (CLT)
                    </th>
                    <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                      {formatCurrencyBrl(geral.salario_admissao_mediano ?? geral.salario_admissao_medio)}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                      Admissões 45+ (últimos {caged.meses_cobertos} meses)
                    </th>
                    <td className="px-4 py-2.5 font-bold text-[#0A2540] tabular-nums">
                      {r45 ? formatIntegerPtBr(r45.admissoes) : "Indisponível"}
                    </td>
                  </tr>
                  <tr>
                    <th scope="row" className="px-4 py-2.5 font-semibold text-slate-600">
                      Saldo líquido de vagas CLT ({caged.meses_cobertos}m)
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

        {/* ─── Conteúdo Editorial Factual Completo (SEO & GEO) ─── */}
        <div className="max-w-3xl space-y-8 border-t border-slate-200 pt-8">
          {editorialSections.map((sec) => (
            <section key={sec.id} aria-labelledby={`sec-${sec.id}`} className="space-y-3">
              <h2
                id={`sec-${sec.id}`}
                className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540] leading-snug"
              >
                {sec.heading}
              </h2>
              {sec.paragraphs.map((p, idx) => (
                <p key={idx} className="text-base text-slate-700 leading-relaxed">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* ─── Bloco de Anúncio 1 (entre Editorial e Recorte por UF) ─── */}
        <AdSenseDisplay className="!my-0" />

        {/* ─── Recorte por UF ─── */}
        <ProfissaoUfTable
          titulo={tituloNatural}
          porUf={caged.por_uf}
          janelaInicio={caged.janela_inicio}
          janelaFim={caged.janela_fim}
        />

        {/* ─── Competências QBQ & Atividades Oficiais da CBO ─── */}
        {(qbq.disponivel || qbq.atividades_cbo.length > 0) && (
          <section
            aria-labelledby="competencias-heading"
            className="border-t border-slate-200 pt-8 space-y-6"
          >
            <div>
              <div className="flex items-center gap-2.5 mb-2">
                <Briefcase className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
                <h2
                  id="competencias-heading"
                  className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
                >
                  Principais atividades e competências ({detalhe.cbo_formatado})
                </h2>
              </div>
              <p className="text-sm text-slate-600 leading-relaxed">
                Baseado no Perfil Ocupacional oficial da CBO 2002
                {qbq.disponivel ? " e no Quadro Brasileiro de Qualificações (QBQ / MTE)" : " (MTE)"}.
                Use estes termos práticos ao descrever sua experiência no currículo.
              </p>
            </div>

            {qbq.disponivel && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
                {qbq.conhecimentos.length > 0 && (
                  <div className="h-full rounded-xl bg-[#F8FAFC] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Conhecimentos (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.conhecimentos.slice(0, 8).map((c) => (
                        <li key={c} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{c}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {qbq.habilidades.length > 0 && (
                  <div className="h-full rounded-xl bg-[#F8FAFC] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Habilidades (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.habilidades.slice(0, 8).map((h) => (
                        <li key={h} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {qbq.atitudes.length > 0 && (
                  <div className="h-full rounded-xl bg-[#F8FAFC] p-4">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-2">
                      Atitudes (QBQ)
                    </h3>
                    <ul className="space-y-1.5 text-sm text-slate-700">
                      {qbq.atitudes.slice(0, 8).map((a) => (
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

            {qbq.atividades_cbo.length > 0 && (
              <div>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Atividades típicas da ocupação (clique para expandir e ver exemplo de currículo)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 items-start">
                  {qbq.atividades_cbo.map((ativ) => {
                    const detail = buildAtividadeSeoDetail(ativ, detalhe);
                    return (
                      <details
                        key={ativ}
                        className="group rounded-lg bg-[#F8FAFC] border border-slate-200/70 px-3.5 py-2.5 open:bg-white open:border-slate-300 transition-colors"
                      >
                        <summary className="flex cursor-pointer items-center justify-between gap-2 text-sm sm:text-base font-medium text-slate-800 hover:text-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] rounded list-none [&::-webkit-details-marker]:hidden">
                          <span className="flex items-start gap-2 leading-snug">
                            <CheckCircle2 className="w-4 h-4 text-[#BA2221] shrink-0 mt-1" aria-hidden="true" />
                            <span>{ativ}</span>
                          </span>
                          <ChevronDown className="w-4 h-4 text-slate-400 group-open:rotate-180 transition-transform shrink-0" aria-hidden="true" />
                        </summary>
                        <div className="mt-2.5 pt-2.5 border-t border-slate-100 space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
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
              </div>
            )}
          </section>
        )}

        {/* ─── CTAs Discretos para Ferramentas Gratuitas (sem fundo azul pesado) ─── */}
        <section
          aria-labelledby="ctas-profissao-heading"
          className="border-t border-slate-200 pt-8 space-y-4"
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
            <h2
              id="ctas-profissao-heading"
              className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
            >
              Ferramentas gratuitas para conquistar vaga como {tituloNatural}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 items-stretch">
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="h-full group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border border-slate-200 hover:border-[#0A2540] transition-colors"
            >
              <div>
                <FileText className="w-5 h-5 text-[#0A2540] mb-2" aria-hidden="true" />
                <p className="font-bold text-base text-[#0A2540] group-hover:text-[#BA2221] transition-colors leading-snug">
                  Montar currículo ATS grátis
                </p>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Gere seu PDF ou Word em 1 coluna usando o título oficial da CBO, sem cadastro.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
                <span>Criar currículo</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/ferramentas/comparador-profissoes"
              className="h-full group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border border-slate-200 hover:border-[#0A2540] transition-colors"
            >
              <div>
                <TrendingUp className="w-5 h-5 text-emerald-700 mb-2" aria-hidden="true" />
                <p className="font-bold text-base text-[#0A2540] group-hover:text-[#BA2221] transition-colors leading-snug">
                  Comparar com outro cargo
                </p>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Coloque {tituloNatural} lado a lado com outra profissão e compare salários e vagas 45+.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
                <span>Abrir comparador</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/ferramentas/consulta-cbo"
              className="h-full group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border border-slate-200 hover:border-[#0A2540] transition-colors"
            >
              <div>
                <Search className="w-5 h-5 text-[#BA2221] mb-2" aria-hidden="true" />
                <p className="font-bold text-base text-[#0A2540] group-hover:text-[#BA2221] transition-colors leading-snug">
                  Consultar outros códigos CBO
                </p>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Pesquise entre todas as 2.725 ocupações e 7.716 sinônimos oficiais do MTE.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
                <span>Abrir consulta CBO</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>

        {/* ─── 3 Guias e Artigos Relacionados (/blog) ─── */}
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
                  className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
                >
                  Guias e artigos relacionados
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
                    <p className="font-serif text-base font-bold text-slate-900 group-hover:text-[#BA2221] transition-colors leading-snug line-clamp-2">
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

        {/* ─── FAQ Nativo Server Component (sem borda externa pesada) ─── */}
        {faqItems.length > 0 && (
          <section
            aria-labelledby="faq-profissao-heading"
            className="border-t border-slate-200 pt-8"
          >
            <div className="flex items-center gap-2.5 mb-5">
              <HelpCircle className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
              <h2
                id="faq-profissao-heading"
                className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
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
          </section>
        )}

        {/* ─── Profissões Parecidas na Mesma Área (100% clicável) ─── */}
        {detalhe.ocupacoes_relacionadas.length > 0 && (
          <section aria-labelledby="relacionadas-heading" className="border-t border-slate-200 pt-8 space-y-3">
            <div>
              <h2
                id="relacionadas-heading"
                className="font-serif text-xl font-bold text-[#0A2540]"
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

        {/* ─── Últimos Guias e Artigos do Portal ─── */}
        <ToolsGuidesFeed articles={publishedArticles} />

        {/* ─── Nota Metodológica E-E-A-T Discreta (sem caixa de borda) ─── */}
        <footer className="border-t border-slate-200 pt-6 text-xs text-slate-500 space-y-2 leading-relaxed">
          <p className="font-semibold text-slate-700">Metodologia e fontes oficiais (E-E-A-T)</p>
          <p>{detalhe.rastreabilidade.metodologia_curta}</p>
          <p>{detalhe.rastreabilidade.citacao_pronta}</p>
          <div className="flex flex-wrap gap-4 pt-1">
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
          </div>
        </footer>

        <AdSenseMultiplex className="!my-0" />
      </div>

      <StructuredData data={buildProfissaoSchema(detalhe, faqItems)} />
    </div>
  );
}
