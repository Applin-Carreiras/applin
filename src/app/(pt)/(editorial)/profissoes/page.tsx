import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Briefcase, Search, TrendingUp } from "lucide-react";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import { AdSenseDisplay } from "@/components/blog/AdSenseUnit";
import StructuredData from "@/components/seo/StructuredData";
import { buildProfissoesHubSchema } from "@/components/seo/profissoesSchema";
import {
  fetchProfissoesManifest,
  formatCurrencyBrl,
  formatIntegerPtBr,
} from "@/lib/editorial/profissoes";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Profissões e Salários CBO 2002 (Novo CAGED 45+) | Applin",
  description:
    "Consulte salários medianos de admissão CLT, contratações 45+ por estado, código CBO 2002 e atividades oficiais das profissões que mais contratam no Brasil.",
  alternates: {
    canonical: `${SITE_URL}/profissoes`,
  },
  openGraph: {
    title: "Profissões e Salários CBO 2002 (Novo CAGED 45+) | Applin",
    description:
      "Fichas oficiais de profissões com código CBO 2002, salários de admissão CLT, recorte por estado e oportunidades para profissionais 45+.",
    url: `${SITE_URL}/profissoes`,
    type: "website",
    siteName: "Applin Carreiras",
  },
};

export default async function ProfissoesHubPage() {
  const manifest = await fetchProfissoesManifest();
  const destaques = manifest?.ocupacoes_destaque ?? [];
  const janelaInicio = manifest?.controle_temporal.janela_caged_inicio;
  const janelaFim = manifest?.controle_temporal.janela_caged_fim;

  return (
    <div>
      <StickySectionHero
        title="Profissões e Salários CBO"
        className="bg-[#0A2540] text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800"
        containerClassName="max-w-6xl mx-auto"
      >
        <div className="max-w-6xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
            Dados Oficiais · CBO 2002 + Novo CAGED (MTE)
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            Profissões e Salários no Brasil
          </h1>
          <p className="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            Confira o código CBO, o salário mediano de admissão com carteira assinada e o volume de
            contratações de profissionais 45+ nos últimos 12 meses
            {janelaInicio && janelaFim ? ` (${janelaInicio} a ${janelaFim})` : ""}.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/ferramentas/consulta-cbo"
              className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-[#BA2221] text-white text-sm sm:text-base font-bold hover:bg-[#991B1B] transition-colors"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Buscar entre todas as {formatIntegerPtBr(manifest?.totais.ocupacoes_ativas ?? 2725)} ocupações CBO</span>
            </Link>
            <Link
              href="/indicadores/caged"
              className="inline-flex items-center gap-2 min-h-[48px] px-5 py-3 rounded-xl bg-white/10 text-white border border-white/25 text-sm sm:text-base font-semibold hover:bg-white/20 transition-colors"
            >
              <TrendingUp className="w-4 h-4" aria-hidden="true" />
              <span>Ver painel Novo CAGED por UF</span>
            </Link>
          </div>
        </div>
      </StickySectionHero>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-10">
        <section aria-labelledby="ocupacoes-destaque-heading">
          <div className="flex items-center gap-2.5 mb-2">
            <span className="w-1.5 h-6 bg-[#BA2221] rounded-full inline-block" aria-hidden="true" />
            <h2
              id="ocupacoes-destaque-heading"
              className="font-serif text-2xl sm:text-3xl font-bold text-[#0A2540] tracking-tight"
            >
              Ocupações que mais contratam profissionais 45+
            </h2>
          </div>
          <p className="text-sm sm:text-base text-slate-600 mb-6 max-w-3xl leading-relaxed">
            Selecione uma profissão para ver salário médio e mediano de admissão, faixa salarial
            (P25–P75), ranking por estado, atividades oficiais da CBO e modelos de currículo.
          </p>

          {destaques.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center">
              <p className="text-base font-semibold text-slate-800">
                Catálogo de profissões temporariamente indisponível.
              </p>
              <p className="mt-2 text-sm text-slate-600">
                Você ainda pode pesquisar qualquer código na{" "}
                <Link href="/ferramentas/consulta-cbo" className="font-bold text-[#0A2540] underline">
                  Consulta CBO 2002 Grátis
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {destaques.map((occ) => (
                <Link
                  key={occ.cbo}
                  href={`/profissoes/${occ.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white p-5 hover:border-[#0A2540] hover:shadow-md transition-all"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2.5">
                      <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#0A2540] text-white">
                        CBO {occ.cbo_formatado}
                      </span>
                      <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                        {formatCurrencyBrl(occ.salario_admissao_mediano)}/mês
                      </span>
                    </div>

                    <h3 className="font-serif text-lg font-bold text-slate-950 group-hover:text-[#BA2221] transition-colors leading-snug">
                      {occ.titulo}
                    </h3>

                    {occ.admissoes_45_mais_12m !== null && (
                      <p className="mt-2 text-xs sm:text-sm text-slate-600 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                        <span>
                          <strong className="text-slate-900">{formatIntegerPtBr(occ.admissoes_45_mais_12m)}</strong>{" "}
                          contratações 45+ (12m)
                        </span>
                      </p>
                    )}
                  </div>

                  <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540] group-hover:text-[#BA2221] transition-colors">
                    <span>Ver ficha completa</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>

        <AdSenseDisplay className="!my-0" />

        {manifest?.rastreabilidade && (
          <footer className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 text-xs sm:text-sm text-slate-600 space-y-2">
            <p className="font-bold text-slate-900">Nota metodológica e fontes oficiais</p>
            <p className="leading-relaxed">{manifest.rastreabilidade.metodologia_curta}</p>
            <p>{manifest.rastreabilidade.citacao_pronta}</p>
          </footer>
        )}
      </div>

      <StructuredData data={buildProfissoesHubSchema(manifest)} />
    </div>
  );
}
