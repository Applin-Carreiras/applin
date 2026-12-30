"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ChevronRight } from "lucide-react";
import type { EditorialTool } from "@/lib/editorial/tools";
import {
  RescisaoIllustration,
  SeguroDesempregoIllustration,
  SalarioLiquidoIllustration,
  WhatsAppIllustration,
  ObjetivoIllustration,
  CurriculoAtsIllustration,
  ConsultaCboIllustration,
  ComparadorProfissoesIllustration,
  PisPasepIllustration,
  CltVsMeiIllustration,
  Escala6x1Illustration,
} from "./tools/ToolIllustrations";

interface ToolInteractiveSearchProps {
  initialTools: readonly EditorialTool[];
}

export default function ToolInteractiveSearch({ initialTools }: ToolInteractiveSearchProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredTools = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return initialTools;

    return initialTools.filter(
      (t) =>
        t.name.toLowerCase().includes(term) ||
        t.shortDescription.toLowerCase().includes(term) ||
        t.categoryLabel.toLowerCase().includes(term)
    );
  }, [searchTerm, initialTools]);

  const renderIllustration = (slug: string) => {
    if (slug.includes("pis-pasep")) return <PisPasepIllustration className="w-full h-36" />;
    if (slug.includes("clt-x-mei")) return <CltVsMeiIllustration className="w-full h-36" />;
    if (slug.includes("escala-6x1")) return <Escala6x1Illustration className="w-full h-36" />;
    if (slug.includes("seguro-desemprego")) return <SeguroDesempregoIllustration className="w-full h-36" />;
    if (slug.includes("salario-liquido")) return <SalarioLiquidoIllustration className="w-full h-36" />;
    if (slug.includes("rescisao")) return <RescisaoIllustration className="w-full h-36" />;
    if (slug.includes("whatsapp")) return <WhatsAppIllustration className="w-full h-36" />;
    if (slug.includes("curriculo-ats") || slug === "analisador-curriculo") return <CurriculoAtsIllustration className="w-full h-36" />;
    if (slug.includes("consulta-cbo")) return <ConsultaCboIllustration className="w-full h-36" />;
    if (slug.includes("comparador-profissoes")) return <ComparadorProfissoesIllustration className="w-full h-36" />;
    if (slug.includes("objetivo")) return <ObjetivoIllustration className="w-full h-36" />;
    return <RescisaoIllustration className="w-full h-36" />;
  };

  const getCategoryTheme = (slug: string, fallbackLabel: string) => {
    if (slug.includes("pis-pasep")) {
      return {
        label: "ABONO 2027",
        pill: "bg-emerald-100 text-emerald-900 border-emerald-200",
        action: "Consultar abono",
        actionColor: "text-emerald-800 group-hover:text-emerald-950",
      };
    }
    if (slug.includes("clt-x-mei")) {
      return {
        label: "CLT x MEI",
        pill: "bg-rose-100 text-rose-900 border-rose-200",
        action: "Comparar regimes",
        actionColor: "text-[#BA2221] group-hover:text-red-900",
      };
    }
    if (slug.includes("escala-6x1")) {
      return {
        label: "JORNADA CLT",
        pill: "bg-blue-100 text-blue-900 border-blue-200",
        action: "Simular hora",
        actionColor: "text-[#0A2540] group-hover:text-blue-900",
      };
    }
    if (slug.includes("seguro-desemprego")) {
      return {
        label: "BENEFÍCIO CLT",
        pill: "bg-teal-100 text-teal-800 border-teal-200",
        action: "Simular parcelas",
        actionColor: "text-teal-700 group-hover:text-teal-800",
      };
    }
    if (slug.includes("salario-liquido")) {
      return {
        label: "FINANÇAS",
        pill: "bg-purple-100 text-purple-800 border-purple-200",
        action: "Calcular salário",
        actionColor: "text-purple-700 group-hover:text-purple-800",
      };
    }
    if (slug.includes("rescisao")) {
      return {
        label: "TRABALHISTA",
        pill: "bg-sky-100 text-sky-800 border-sky-200",
        action: "Calcular agora",
        actionColor: "text-blue-700 group-hover:text-blue-800",
      };
    }
    if (slug.includes("whatsapp")) {
      return {
        label: "COMUNICAÇÃO",
        pill: "bg-emerald-100 text-emerald-800 border-emerald-200",
        action: "Gerar mensagem",
        actionColor: "text-emerald-700 group-hover:text-emerald-800",
      };
    }
    if (slug.includes("curriculo-ats") || slug === "analisador-curriculo") {
      return {
        label: slug === "analisador-curriculo" ? "REVISÃO" : "CURRÍCULO ATS",
        pill: "bg-blue-100 text-blue-900 border-blue-200",
        action: slug === "analisador-curriculo" ? "Analisar currículo" : "Criar currículo",
        actionColor: "text-[#0A2540] group-hover:text-blue-900",
      };
    }
    if (slug.includes("consulta-cbo")) {
      return {
        label: "CBO / OCUPAÇÕES",
        pill: "bg-indigo-100 text-indigo-900 border-indigo-200",
        action: "Consultar CBO",
        actionColor: "text-indigo-800 group-hover:text-indigo-950",
      };
    }
    if (slug.includes("comparador-profissoes")) {
      return {
        label: "COMPARADOR CBO",
        pill: "bg-rose-100 text-rose-900 border-rose-200",
        action: "Comparar cargos",
        actionColor: "text-[#BA2221] group-hover:text-red-900",
      };
    }
    if (slug.includes("objetivo")) {
      return {
        label: "CURRÍCULO",
        pill: "bg-amber-100 text-amber-800 border-amber-200",
        action: "Criar objetivo",
        actionColor: "text-amber-700 group-hover:text-amber-800",
      };
    }
    return {
      label: fallbackLabel.toUpperCase(),
      pill: "bg-slate-100 text-slate-800 border-slate-200",
      action: "Acessar ferramenta",
      actionColor: "text-slate-700 group-hover:text-slate-900",
    };
  };

  return (
    <div className="space-y-6">
      {/* ─── Campo de Busca ─── */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Buscar ferramenta..."
          aria-label="Buscar ferramenta"
          className="w-full rounded-xl border border-slate-200 bg-white pl-11 pr-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
        />
      </div>

      {/* ─── Grade de 4 Cards Ilustrados (Simetria Completa) ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filteredTools.map((tool) => {
          const theme = getCategoryTheme(tool.slug, tool.categoryLabel);

          return (
            <Link
              key={tool.slug}
              href={`/ferramentas/${tool.slug}`}
              className="group flex flex-col justify-between rounded-2xl border border-slate-200/90 bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-slate-300 transition-all duration-200 cursor-pointer"
            >
              <div>
                {/* Banner Ilustrado Superior */}
                <div className="relative">
                  {renderIllustration(tool.slug)}
                  {tool.isFeatured ? (
                    <span className="absolute top-3 right-3 z-20 rounded-full bg-[#BA2221] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-xs">
                      Destaque
                    </span>
                  ) : null}
                </div>

                {/* Conteúdo do Card */}
                <div className="p-5">
                  {/* Tag Temática em Pílula */}
                  <div className="mb-2.5">
                    <span
                      className={`inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${theme.pill}`}
                    >
                      {theme.label}
                    </span>
                  </div>

                  {/* Título */}
                  <h2 className="text-base font-bold text-slate-900 group-hover:text-blue-900 transition-colors leading-snug">
                    {tool.name}
                  </h2>

                  {/* Descrição Curta (1 a 2 linhas) */}
                  <p className="mt-1.5 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {tool.shortDescription}
                  </p>
                </div>
              </div>

              {/* Rodapé com Link de Ação Explícito */}
              <div className="px-5 pb-5 pt-0">
                <div
                  className={`inline-flex items-center gap-1 text-xs font-semibold ${theme.actionColor} transition-colors`}
                >
                  <span>{theme.action}</span>
                  <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {filteredTools.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-12 text-center text-sm text-slate-500 shadow-2xs">
          Nenhuma ferramenta encontrada para &quot;{searchTerm}&quot;.
        </div>
      )}
    </div>
  );
}
