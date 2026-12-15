import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import StickySectionHero from "@/components/editorial/StickySectionHero";
import StructuredData, { buildToolSchema } from "@/components/seo/StructuredData";
import { AdSenseDisplay, AdSenseMultiplex } from "@/components/blog/AdSenseUnit";
import { EDITORIAL_TOOLS, getEditorialToolBySlug } from "@/lib/editorial/tools";
import RescisaoCalculator from "@/components/editorial/tools/RescisaoCalculator";
import SeguroDesempregoCalculator from "@/components/editorial/tools/SeguroDesempregoCalculator";
import SalarioLiquidoCalculator from "@/components/editorial/tools/SalarioLiquidoCalculator";
import WhatsAppMessageGenerator from "@/components/editorial/tools/WhatsAppMessageGenerator";
import ObjetivoCurriculoGenerator from "@/components/editorial/tools/ObjetivoCurriculoGenerator";
import CurriculoAtsGenerator from "@/components/editorial/tools/curriculo-ats/CurriculoAtsGenerator";
import ConsultaCboTool from "@/components/editorial/tools/ConsultaCboTool";
import ComparadorProfissoesTool from "@/components/editorial/tools/ComparadorProfissoesTool";
import ToolFaqAccordion from "@/components/editorial/tools/ToolFaqAccordion";
import { fetchProfissaoByCbo, fetchProfissoesManifest } from "@/lib/editorial/profissoes";
import {
  RescisaoIllustration,
  SeguroDesempregoIllustration,
  SalarioLiquidoIllustration,
  WhatsAppIllustration,
  ObjetivoIllustration,
  CurriculoAtsIllustration,
  ConsultaCboIllustration,
  ComparadorProfissoesIllustration,
} from "@/components/editorial/tools/ToolIllustrations";

export const revalidate = 3600;

const SITE_URL = "https://applin.com.br";

export async function generateStaticParams(): Promise<Array<{ slug: string }>> {
  return EDITORIAL_TOOLS.map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const tool = getEditorialToolBySlug(slug);

  if (!tool) {
    return {
      title: "Ferramenta não encontrada | Applin",
    };
  }

  const canonical = `${SITE_URL}/ferramentas/${tool.slug}`;

  return {
    metadataBase: new URL(SITE_URL),
    title: tool.seoTitle,
    description: tool.shortDescription,
    alternates: {
      canonical,
    },
    openGraph: {
      title: tool.seoTitle,
      description: tool.shortDescription,
      url: canonical,
      type: "website",
      siteName: "Applin Carreiras",
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.shortDescription,
    },
  };
}

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

export default async function EditorialToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getEditorialToolBySlug(slug);

  if (!tool) {
    notFound();
  }

  const otherTools = EDITORIAL_TOOLS.filter((t) => t.slug !== tool.slug);
  const profissoesManifest =
    tool.slug === "consulta-cbo" || tool.slug === "comparador-profissoes"
      ? await fetchProfissoesManifest()
      : null;

  const [initialCompareA, initialCompareB] =
    tool.slug === "comparador-profissoes"
      ? await Promise.all([
          fetchProfissaoByCbo(profissoesManifest?.ocupacoes_destaque?.[0]?.cbo ?? "514320"),
          fetchProfissaoByCbo(profissoesManifest?.ocupacoes_destaque?.[3]?.cbo ?? "715210"),
        ])
      : [null, null];

  const renderIllustration = (toolSlug: string) => {
    if (toolSlug.includes("seguro-desemprego")) return <SeguroDesempregoIllustration className="w-full h-32" />;
    if (toolSlug.includes("salario-liquido")) return <SalarioLiquidoIllustration className="w-full h-32" />;
    if (toolSlug.includes("rescisao")) return <RescisaoIllustration className="w-full h-32" />;
    if (toolSlug.includes("whatsapp")) return <WhatsAppIllustration className="w-full h-32" />;
    if (toolSlug.includes("curriculo-ats")) return <CurriculoAtsIllustration className="w-full h-32" />;
    if (toolSlug.includes("consulta-cbo")) return <ConsultaCboIllustration className="w-full h-32" />;
    if (toolSlug.includes("comparador-profissoes")) return <ComparadorProfissoesIllustration className="w-full h-32" />;
    if (toolSlug.includes("objetivo")) return <ObjetivoIllustration className="w-full h-32" />;
    return <RescisaoIllustration className="w-full h-32" />;
  };

  const getCategoryTheme = (toolSlug: string) => {
    if (toolSlug.includes("seguro-desemprego")) {
      return {
        label: "BENEFÍCIO CLT",
        pill: "bg-teal-100 text-teal-800 border-teal-200",
        action: "Simular parcelas",
        actionColor: "text-teal-700 group-hover:text-teal-800",
      };
    }
    if (toolSlug.includes("salario-liquido")) {
      return {
        label: "FINANÇAS",
        pill: "bg-purple-100 text-purple-800 border-purple-200",
        action: "Calcular salário",
        actionColor: "text-purple-700 group-hover:text-purple-800",
      };
    }
    if (toolSlug.includes("rescisao")) {
      return {
        label: "TRABALHISTA",
        pill: "bg-sky-100 text-sky-800 border-sky-200",
        action: "Calcular agora",
        actionColor: "text-blue-700 group-hover:text-blue-800",
      };
    }
    if (toolSlug.includes("whatsapp")) {
      return {
        label: "COMUNICAÇÃO",
        pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
        action: "Gerar mensagem",
        actionColor: "text-emerald-700 group-hover:text-emerald-800",
      };
    }
    if (toolSlug.includes("curriculo-ats")) {
      return {
        label: "CURRÍCULO ATS",
        pill: "bg-blue-100 text-blue-900 border-blue-200",
        action: "Criar currículo",
        actionColor: "text-[#0A2540] group-hover:text-blue-900",
      };
    }
    if (toolSlug.includes("consulta-cbo")) {
      return {
        label: "CBO / OCUPAÇÕES",
        pill: "bg-indigo-100 text-indigo-900 border-indigo-200",
        action: "Consultar CBO",
        actionColor: "text-indigo-800 group-hover:text-indigo-950",
      };
    }
    if (toolSlug.includes("comparador-profissoes")) {
      return {
        label: "COMPARADOR CBO",
        pill: "bg-rose-100 text-rose-900 border-rose-200",
        action: "Comparar cargos",
        actionColor: "text-[#BA2221] group-hover:text-red-900",
      };
    }
    return {
      label: "CURRÍCULO",
      pill: "bg-amber-100 text-amber-800 border-amber-200",
      action: "Criar objetivo",
      actionColor: "text-amber-700 group-hover:text-amber-800",
    };
  };

  return (
    <div>
      {/* ─── Hero Header Dark (Padrão InfoMoney / Identidade Applin Carreiras) ─── */}
      <StickySectionHero
        title={tool.name}
        className="bg-[#0A2540] text-white py-10 sm:py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800"
        containerClassName="max-w-4xl mx-auto"
        backHref="/ferramentas"
        backLabel="← Ferramentas"
      >
        <div className="max-w-4xl mx-auto">
          {/* Kicker / Breadcrumb */}
          <nav aria-label="Navegação da ferramenta" className="mb-3">
            <Link
              href="/ferramentas"
              className="text-xs uppercase tracking-wider text-slate-300 hover:text-white font-semibold inline-flex items-center gap-1.5 transition-colors"
            >
              <span>← Voltar para Ferramentas</span>
            </Link>
          </nav>

          {/* Título Principal */}
          <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white leading-tight">
            {tool.name}
          </h1>

          {/* Subtítulo Rico com SEO Applin Carreiras */}
          <p className="mt-3 text-base sm:text-lg text-slate-300 leading-relaxed max-w-3xl">
            {tool.shortDescription}
          </p>
        </div>
      </StickySectionHero>

      {/* ─── Conteúdo Centralizado (2 colunas no Gerador ATS, 1 coluna nas demais) ─── */}
      <div
        className={`${
          tool.slug === "gerador-curriculo-ats" ? "max-w-6xl" : "max-w-4xl"
        } mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-12`}
      >
        {/* Card Principal da Ferramenta (Consulta CBO e Comparador repousam limpos sobre branco) */}
        <section
          aria-label={tool.name}
          className={
            tool.slug === "consulta-cbo" || tool.slug === "comparador-profissoes"
              ? "bg-white"
              : "bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs"
          }
        >
          {tool.slug === "calculadora-rescisao-clt" && <RescisaoCalculator />}
          {tool.slug === "calculadora-seguro-desemprego" && <SeguroDesempregoCalculator />}
          {tool.slug === "calculadora-salario-liquido-clt" && <SalarioLiquidoCalculator />}
          {tool.slug === "gerador-mensagem-whatsapp" && <WhatsAppMessageGenerator />}
          {tool.slug === "gerador-objetivo-curriculo" && <ObjetivoCurriculoGenerator />}
          {tool.slug === "gerador-curriculo-ats" && <CurriculoAtsGenerator />}
          {tool.slug === "consulta-cbo" && <ConsultaCboTool initialManifest={profissoesManifest} />}
          {tool.slug === "comparador-profissoes" && (
            <ComparadorProfissoesTool
              initialManifest={profissoesManifest}
              initialDetailA={initialCompareA}
              initialDetailB={initialCompareB}
            />
          )}
        </section>

        {tool.slug === "calculadora-rescisao-clt" && (
          <section
            aria-labelledby="tabela-rescisao-2026-heading"
            className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-4"
          >
            <h2 id="tabela-rescisao-2026-heading" className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]">
              Comparativo de Verbas por Tipo de Demissão (CLT 2026/2027)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Confira o que você recebe em cada modalidade considerando o salário mínimo de <strong>R$ 1.621,00</strong>, teto do INSS de <strong>R$ 8.475,55</strong> e faixas do Seguro-Desemprego entre <strong>R$ 1.621,00</strong> e <strong>R$ 2.518,65</strong>.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[#0A2540]">
                    <th className="py-2.5 px-3 font-bold">Modalidade</th>
                    <th className="py-2.5 px-3 font-bold">Aviso Prévio</th>
                    <th className="py-2.5 px-3 font-bold">Multa FGTS</th>
                    <th className="py-2.5 px-3 font-bold">Seguro-Desemprego</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  <tr>
                    <td className="py-2.5 px-3 font-semibold">Sem justa causa</td>
                    <td className="py-2.5 px-3">Sim (30 + 3 dias/ano)</td>
                    <td className="py-2.5 px-3">40% sobre saldo</td>
                    <td className="py-2.5 px-3">Sim (conforme carência)</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-semibold">Pedido de demissão</td>
                    <td className="py-2.5 px-3">Cumpre ou desconta</td>
                    <td className="py-2.5 px-3">Não recebe</td>
                    <td className="py-2.5 px-3">Não tem direito</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-semibold">Acordo trabalhista (Art. 484-A)</td>
                    <td className="py-2.5 px-3">50% se indenizado</td>
                    <td className="py-2.5 px-3">20% sobre saldo</td>
                    <td className="py-2.5 px-3">Não tem direito</td>
                  </tr>
                  <tr>
                    <td className="py-2.5 px-3 font-semibold">Justa causa</td>
                    <td className="py-2.5 px-3">Não recebe</td>
                    <td className="py-2.5 px-3">Não recebe</td>
                    <td className="py-2.5 px-3">Não tem direito</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <strong>Exemplo numérico rápido:</strong> Em uma demissão sem justa causa com salário de <strong>R$ 2.500,00</strong>, 15 dias trabalhados no mês, 1 ano de casa e aviso indenizado (33 dias): saldo de salário de R$ 1.250,00 + aviso de R$ 2.750,00 + 13º proporcional (1/12) e férias proporcionais com 1/3, além de saque do FGTS com multa de 40%.
            </p>
          </section>
        )}

        {tool.slug === "calculadora-salario-liquido-clt" && (
          <section
            aria-labelledby="tabela-salario-2026-heading"
            className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs space-y-4"
          >
            <h2 id="tabela-salario-2026-heading" className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540]">
              Regras Oficiais de INSS e IRPF Aplicadas (2026/2027)
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              O cálculo aplica as alíquotas progressivas do INSS do salário mínimo de <strong>R$ 1.621,00</strong> até o teto de <strong>R$ 8.475,55</strong>, e a nova regra da Lei nº 15.270/2025 com <strong>isenção total do IRPF até R$ 5.000,00</strong> e redutor gradual até <strong>R$ 7.350,00</strong>.
            </p>
            <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
              <strong>Memória de cálculo (exemplo de R$ 3.500,00 brutos, sem dependentes):</strong> primeiro aplica-se o desconto progressivo do INSS por faixa salarial (aproximadamente R$ 304,13); sobre a base restante, aplica-se a tabela do IRPF com o redutor da Lei nº 15.270/2025 (resultando em <strong>R$ 0,00 de IRPF</strong> abaixo de R$ 5.000,00). O salário líquido final fica em torno de <strong>R$ 3.195,87</strong>.
            </p>
          </section>
        )}

        {/* Bloco de Anúncio 2: Pós-ferramenta (entre o resultado e o FAQ) */}
        <AdSenseDisplay className="!my-0" />

        {/* ─── Dúvidas Frequentes da Ferramenta (Accordion Nativo Server Component) ─── */}
        <section aria-label="Dúvidas Frequentes">
          <ToolFaqAccordion toolSlug={tool.slug} />
        </section>

        {/* Bloco de Anúncio 3: Pré-navegação (entre o FAQ e outras ferramentas) */}
        <AdSenseDisplay className="!my-0" />

        {/* ─── Explore Outras Ferramentas (Grade Horizontal Padrão InfoMoney) ─── */}
        <section aria-labelledby="outras-ferramentas-title" className="pt-6 border-t border-slate-200">
          <div className="flex items-center gap-2 mb-6">
            <span className="w-1.5 h-6 bg-[#BA2221] rounded-full inline-block" />
            <h2
              id="outras-ferramentas-title"
              className="font-serif text-xl sm:text-2xl font-bold text-slate-950 tracking-tight"
            >
              Explore outras ferramentas
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {otherTools.map((other) => {
              const theme = getCategoryTheme(other.slug);

              return (
                <Link
                  key={other.slug}
                  href={`/ferramentas/${other.slug}`}
                  className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
                >
                  <div>
                    {/* Banner Ilustrado */}
                    <div className="relative">
                      {renderIllustration(other.slug)}
                    </div>

                    <div className="p-5">
                      <div className="mb-2">
                        <span
                          className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${theme.pill}`}
                        >
                          {theme.label}
                        </span>
                      </div>

                      <h3 className="text-base font-bold text-slate-900 group-hover:text-blue-900 transition-colors leading-snug">
                        {other.name}
                      </h3>

                      <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {other.shortDescription}
                      </p>
                    </div>
                  </div>

                  <div className="px-5 pb-5 pt-1">
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-bold transition-colors ${theme.actionColor}`}
                    >
                      <span>{theme.action}</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* Bloco de Anúncio 4: Rodapé (Multiplex / Recomendações) */}
        <AdSenseMultiplex className="!my-0" />
      </div>

      {/* ─── Injeção de StructuredData JSON-LD ─── */}
      <StructuredData data={buildToolSchema(tool)} />
    </div>
  );
}
