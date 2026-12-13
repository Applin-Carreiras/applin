import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRight,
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

export const revalidate = 3600;
export const dynamicParams = false;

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
  const canonical = `${SITE_URL}/profissoes/${detalhe.slug}`;
  const title = `${detalhe.titulo} (CBO ${detalhe.cbo_formatado}): Salário e Vagas 45+ | Applin`;
  const salarioStr = formatCurrencyBrl(
    detalhe.mercado_caged_12m.geral?.salario_admissao_mediano ??
      detalhe.mercado_caged_12m.geral?.salario_admissao_medio,
  );
  const description = `Confira o código CBO ${detalhe.cbo_formatado} de ${detalhe.titulo}, salário mediano de admissão CLT (${salarioStr}), contratações 45+ por estado no Novo CAGED e atividades oficiais do MTE.`;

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
  const faqItems = buildProfissaoFaqItems(detalhe);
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
        title={`${detalhe.titulo} — CBO ${detalhe.cbo_formatado}`}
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
            <span className="text-white font-semibold">{detalhe.titulo}</span>
          </nav>

          <div className="flex flex-wrap items-center gap-3">
            <CopyCboButton cboFormatado={detalhe.cbo_formatado} />
            <span className="text-xs sm:text-sm text-slate-300 inline-flex items-center gap-1.5">
              <Building2 className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <span>
                Família {detalhe.hierarquia.familia.codigo}: {detalhe.hierarquia.familia.titulo}
              </span>
            </span>
          </div>

          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            {detalhe.titulo}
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
                  {sin}
                </span>
              ))}
            </div>
          )}
        </div>
      </StickySectionHero>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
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
                <span className="text-xs font-semibold text-slate-500">
                  Novo CAGED · {caged.janela_inicio} a {caged.janela_fim}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Salário mediano (admissão)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0A2540]">
                  {formatCurrencyBrl(geral.salario_admissao_mediano ?? geral.salario_admissao_medio)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Média: {formatCurrencyBrl(geral.salario_admissao_medio)}
                  {geral.salario_admissao_p25 !== null && geral.salario_admissao_p75 !== null
                    ? ` · Faixa: ${formatCurrencyBrl(geral.salario_admissao_p25)}–${formatCurrencyBrl(geral.salario_admissao_p75)}`
                    : ""}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Admissões CLT (12m)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-slate-950">
                  {formatIntegerPtBr(geral.admissoes)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  Desligamentos: {formatIntegerPtBr(geral.desligamentos)}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Saldo de vagas (12m)
                </p>
                <p
                  className={`mt-1.5 font-serif text-2xl sm:text-3xl font-bold ${
                    saldoPositivo ? "text-emerald-700" : "text-red-700"
                  }`}
                >
                  {saldoPositivo ? `+${formatIntegerPtBr(geral.saldo)}` : formatIntegerPtBr(geral.saldo)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {saldoPositivo ? "Geração líquida positiva" : "Retração líquida no período"}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Contratações 45+ (12m)
                </p>
                <p className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-[#0A2540]">
                  {formatIntegerPtBr(r45?.admissoes)}
                </p>
                <p className="mt-1 text-xs text-slate-600">
                  {r45
                    ? `${r45.participacao_admissoes_pct.toFixed(1).replace(".", ",")}% das vagas · Mediana ${formatCurrencyBrl(r45.salario_admissao_mediano)}`
                    : "Recorte 45+ indisponível"}
                </p>
              </div>
            </div>
          </section>
        )}

        {/* ─── Bloco de Anúncio 1 (entre KPIs e Recorte por UF) ─── */}
        <AdSenseDisplay className="!my-0" />

        {/* ─── Recorte por UF ─── */}
        <ProfissaoUfTable
          titulo={detalhe.titulo}
          porUf={caged.por_uf}
          janelaInicio={caged.janela_inicio}
          janelaFim={caged.janela_fim}
        />

        {/* ─── Competências QBQ & Atividades Oficiais da CBO ─── */}
        {(qbq.disponivel || qbq.atividades_cbo.length > 0) && (
          <section
            aria-labelledby="competencias-heading"
            className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-6"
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
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {qbq.conhecimentos.length > 0 && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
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
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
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
                  <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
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
                  Atividades típicas da ocupação (CBO / MTE)
                </h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-sm sm:text-base text-slate-800">
                  {qbq.atividades_cbo.map((ativ) => (
                    <li
                      key={ativ}
                      className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50/60 px-3.5 py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#BA2221] shrink-0 mt-1" aria-hidden="true" />
                      <span className="leading-snug">{ativ}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* ─── CTAs para Ferramentas e Guias (/ferramentas e /blog) ─── */}
        <section
          aria-labelledby="ctas-profissao-heading"
          className="rounded-2xl border border-slate-200 bg-slate-50/90 p-5 sm:p-7 space-y-4"
        >
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
            <h2
              id="ctas-profissao-heading"
              className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
            >
              Ferramentas gratuitas para conquistar vaga como {detalhe.titulo}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            <Link
              href="/ferramentas/gerador-curriculo-ats"
              className="group flex flex-col justify-between rounded-xl bg-[#0A2540] text-white p-5 hover:bg-[#061526] transition-colors"
            >
              <div>
                <FileText className="w-5 h-5 text-amber-300 mb-2" aria-hidden="true" />
                <p className="font-bold text-base leading-snug">Montar currículo ATS grátis</p>
                <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
                  Gere seu PDF ou Word em 1 coluna usando o título oficial da CBO, sem cadastro.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                <span>Criar currículo</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/ferramentas/consulta-cbo"
              className="group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border-2 border-slate-200 hover:border-[#0A2540] transition-colors"
            >
              <div>
                <Search className="w-5 h-5 text-[#BA2221] mb-2" aria-hidden="true" />
                <p className="font-bold text-base leading-snug">Consultar outros códigos CBO</p>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Pesquise entre todas as 2.725 ocupações e 7.716 sinônimos oficiais do MTE.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                <span>Abrir consulta CBO</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/blog/curriculo-para-servicos-gerais"
              className="group flex flex-col justify-between rounded-xl bg-white text-[#0A2540] p-5 border-2 border-slate-200 hover:border-[#0A2540] transition-colors"
            >
              <div>
                <TrendingUp className="w-5 h-5 text-emerald-700 mb-2" aria-hidden="true" />
                <p className="font-bold text-base leading-snug">Guias práticos de currículo</p>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  Veja modelos prontos, objetivos e dicas para passar na triagem e no WhatsApp.
                </p>
              </div>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold">
                <span>Ler guia completo</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          </div>
        </section>

        {/* ─── FAQ Nativo Server Component ─── */}
        {faqItems.length > 0 && (
          <section
            aria-labelledby="faq-profissao-heading"
            className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs"
          >
            <div className="flex items-center gap-2.5 mb-5 pb-4 border-b border-slate-100">
              <HelpCircle className="w-5 h-5 text-[#0A2540] shrink-0" aria-hidden="true" />
              <h2
                id="faq-profissao-heading"
                className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]"
              >
                Dúvidas frequentes sobre {detalhe.titulo}
              </h2>
            </div>

            <div className="divide-y divide-slate-100">
              {faqItems.map((item, idx) => (
                <details key={item.question} className="group py-3.5 first:pt-0 last:pb-0" open={idx === 0}>
                  <summary className="flex cursor-pointer items-center justify-between text-base sm:text-lg font-semibold text-slate-900 hover:text-[#0A2540] list-none [&::-webkit-details-marker]:hidden">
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

        {/* ─── Ocupações Relacionadas da Mesma Família ─── */}
        {detalhe.ocupacoes_relacionadas.length > 0 && (
          <section aria-labelledby="relacionadas-heading" className="space-y-4">
            <h2
              id="relacionadas-heading"
              className="font-serif text-xl font-bold text-[#0A2540]"
            >
              Outras ocupações da família {detalhe.hierarquia.familia.codigo}
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {detalhe.ocupacoes_relacionadas.map((rel) =>
                mvpSlugSet.has(rel.slug) ? (
                  <Link
                    key={rel.cbo}
                    href={`/profissoes/${rel.slug}`}
                    className="inline-flex items-center gap-2 min-h-[42px] px-4 py-2 rounded-full border border-slate-300 bg-white text-sm font-semibold text-[#0A2540] hover:bg-[#0A2540] hover:text-white transition-colors"
                  >
                    <span>{rel.titulo}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                ) : (
                  <span
                    key={rel.cbo}
                    className="inline-flex items-center min-h-[42px] px-4 py-2 rounded-full border border-slate-200 bg-slate-50 text-sm text-slate-700"
                  >
                    {rel.titulo}
                  </span>
                ),
              )}
            </div>
          </section>
        )}

        {/* ─── Nota Metodológica E-E-A-T com Links Oficiais ─── */}
        <footer className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 text-xs sm:text-sm text-slate-600 space-y-2.5">
          <p className="font-bold text-slate-900">Metodologia e fontes oficiais (E-E-A-T)</p>
          <p className="leading-relaxed">{detalhe.rastreabilidade.metodologia_curta}</p>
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
