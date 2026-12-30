import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import {
  SeguroDesempregoIllustration,
  RescisaoIllustration,
  SalarioLiquidoIllustration,
  WhatsAppIllustration,
  ObjetivoIllustration,
  CurriculoAtsIllustration,
  ConsultaCboIllustration,
  ComparadorProfissoesIllustration,
  PisPasepIllustration,
  CltVsMeiIllustration,
  Escala6x1Illustration,
} from "./ToolIllustrations";

function renderIllustration(toolSlug: string) {
  if (toolSlug.includes("pis-pasep")) return <PisPasepIllustration className="w-full h-32" />;
  if (toolSlug.includes("clt-x-mei")) return <CltVsMeiIllustration className="w-full h-32" />;
  if (toolSlug.includes("escala-6x1")) return <Escala6x1Illustration className="w-full h-32" />;
  if (toolSlug.includes("seguro-desemprego")) return <SeguroDesempregoIllustration className="w-full h-32" />;
  if (toolSlug.includes("salario-liquido")) return <SalarioLiquidoIllustration className="w-full h-32" />;
  if (toolSlug.includes("rescisao")) return <RescisaoIllustration className="w-full h-32" />;
  if (toolSlug.includes("whatsapp")) return <WhatsAppIllustration className="w-full h-32" />;
  if (toolSlug.includes("curriculo-ats") || toolSlug === "analisador-curriculo") return <CurriculoAtsIllustration className="w-full h-32" />;
  if (toolSlug.includes("consulta-cbo")) return <ConsultaCboIllustration className="w-full h-32" />;
  if (toolSlug.includes("comparador-profissoes")) return <ComparadorProfissoesIllustration className="w-full h-32" />;
  if (toolSlug.includes("objetivo")) return <ObjetivoIllustration className="w-full h-32" />;
  return <RescisaoIllustration className="w-full h-32" />;
}

function getCategoryTheme(toolSlug: string) {
  if (toolSlug.includes("pis-pasep")) {
    return {
      label: "ABONO 2027",
      pill: "bg-emerald-100 text-emerald-900 border-emerald-200",
      action: "Consultar abono",
      actionColor: "text-emerald-800 group-hover:text-emerald-950",
    };
  }
  if (toolSlug.includes("clt-x-mei")) {
    return {
      label: "CLT x MEI",
      pill: "bg-rose-100 text-rose-900 border-rose-200",
      action: "Comparar regimes",
      actionColor: "text-[#BA2221] group-hover:text-red-900",
    };
  }
  if (toolSlug.includes("escala-6x1")) {
    return {
      label: "JORNADA CLT",
      pill: "bg-blue-100 text-blue-900 border-blue-200",
      action: "Simular hora",
      actionColor: "text-[#0A2540] group-hover:text-blue-900",
    };
  }
  if (toolSlug.includes("seguro-desemprego")) {
    return {
      label: "BENEFÍCIO CLT",
      pill: "bg-sky-100 text-sky-900 border-sky-200",
      action: "Simular parcelas",
      actionColor: "text-blue-700 group-hover:text-blue-800",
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
  if (toolSlug.includes("curriculo-ats") || toolSlug === "analisador-curriculo") {
    return {
      label: toolSlug === "analisador-curriculo" ? "REVISÃO" : "CURRÍCULO ATS",
      pill: "bg-blue-100 text-blue-900 border-blue-200",
      action: toolSlug === "analisador-curriculo" ? "Analisar currículo" : "Criar currículo",
      actionColor: "text-[#0A2540] group-hover:text-blue-900",
    };
  }
  if (toolSlug.includes("consulta-cbo")) {
    return {
      label: "PROFISSÕES & CBO",
      pill: "bg-slate-100 text-slate-800 border-slate-200",
      action: "Consultar CBO",
      actionColor: "text-[#0A2540] group-hover:text-[#BA2221]",
    };
  }
  if (toolSlug.includes("comparador-profissoes")) {
    return {
      label: "CARREIRA & DADOS",
      pill: "bg-slate-100 text-slate-800 border-slate-200",
      action: "Comparar cargos",
      actionColor: "text-[#0A2540] group-hover:text-[#BA2221]",
    };
  }
  return {
    label: "CURRÍCULO",
    pill: "bg-amber-100 text-amber-800 border-amber-200",
    action: "Criar objetivo",
    actionColor: "text-amber-700 group-hover:text-amber-800",
  };
}

/**
 * Faixa de Ferramentas Gratuitas para a Home (/).
 * Server Component puro seguindo o padrão visual editorial do Applin.
 */
export default function HomeToolsStrip() {
  return (
    <section
      aria-labelledby="home-ferramentas-title"
      className="my-8 sm:my-12 pt-8 border-t border-slate-200 dark:border-zinc-800"
    >
      <div className="flex items-center justify-between gap-4 mb-6">
        <div className="flex items-center gap-2">
          <span className="w-1.5 h-6 bg-[#BA2221] rounded-full inline-block shrink-0" />
          <h2
            id="home-ferramentas-title"
            className="font-heading text-xl sm:text-2xl font-bold text-slate-950 dark:text-zinc-50 tracking-tight"
          >
            Ferramentas gratuitas do Applin Carreiras
          </h2>
        </div>

        <Link
          href="/ferramentas"
          className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-semibold text-[#0A2540] dark:text-zinc-200 hover:text-[#BA2221] hover:underline shrink-0"
        >
          <span>Ver todas ({EDITORIAL_TOOLS.length})</span>
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {EDITORIAL_TOOLS.slice(0, 4).map((tool) => {
          const theme = getCategoryTheme(tool.slug);

          return (
            <Link
              key={tool.slug}
              href={`/ferramentas/${tool.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-md hover:border-slate-300 transition-all duration-200 cursor-pointer"
            >
              <div>
                <div className="relative">
                  {renderIllustration(tool.slug)}
                  {tool.isFeatured ? (
                    <span className="absolute top-2.5 right-2.5 z-20 rounded-full bg-[#BA2221] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                      Destaque
                    </span>
                  ) : null}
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
                    {tool.name}
                  </h3>

                  <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {tool.shortDescription}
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
  );
}
