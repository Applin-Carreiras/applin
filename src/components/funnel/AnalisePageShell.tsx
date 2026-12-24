"use client";

import { useState, type ReactNode } from "react";
import AnaliseHeroExperience, {
  type HeroFlowStage,
} from "./AnaliseHeroExperience";

interface AnalisePageShellProps {
  children: ReactNode;
}

const PROGRESS_STEPS = [
  { num: 1, label: "Currículo" },
  { num: 2, label: "Resultado" },
  { num: 3, label: "Pagamento" },
  { num: 4, label: "Relatório" },
] as const;

function resolveProgressStep(stage: HeroFlowStage): number {
  switch (stage) {
    case "selecao":
    case "leitura":
      return 1;
    case "previa":
      return 2;
    case "checkout":
    case "pix":
      return 3;
    case "processamento":
    case "resultado":
      return 4;
  }
}

/**
 * Separa o estado pré-upload (landing editorial com Hero azul-marinho sólido + seções SSR)
 * das etapas internas do funil V1 (fundo branco papel + barra compacta de progresso).
 */
export default function AnalisePageShell({ children }: AnalisePageShellProps) {
  const [stage, setStage] = useState<HeroFlowStage>("selecao");
  const isLanding = stage === "selecao";
  const currentStep = resolveProgressStep(stage);

  return (
    <div className="font-sans">
      {/* Barra compacta de progresso nas etapas internas */}
      {!isLanding && (
        <div className="border-b border-[#DCE3EC] bg-[#F4F7FA] text-[#1E293B]">
          <div className="mx-auto max-w-5xl px-4 py-2.5 sm:px-6">
            <ol
              aria-label="Progresso da análise"
              className="flex flex-wrap items-center justify-between gap-y-1 text-[11px] font-medium sm:flex-nowrap sm:justify-start sm:gap-3 sm:text-sm"
            >
              {PROGRESS_STEPS.map((item, idx) => {
                const done = item.num < currentStep;
                const active = item.num === currentStep;
                return (
                  <li
                    key={item.num}
                    className="flex items-center gap-1 whitespace-nowrap sm:gap-1.5"
                  >
                    {idx > 0 && (
                      <span
                        aria-hidden="true"
                        className="mr-0.5 text-slate-400 sm:mr-1.5"
                      >
                        →
                      </span>
                    )}
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-bold ${
                        done
                          ? "bg-[#15803D] text-white"
                          : active
                            ? "bg-[#0A2540] text-white"
                            : "border border-[#DCE3EC] bg-white text-[#526277]"
                      }`}
                    >
                      {done ? "✓" : item.num}
                    </span>
                    <span
                      className={
                        done
                          ? "text-[#15803D]"
                          : active
                            ? "font-bold text-[#0A2540]"
                            : "text-[#526277]"
                      }
                    >
                      {item.label}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      )}

      {/* Etapa 1 (Landing Hero Azul-Marinho Sólido) vs. Etapas Internas (Fundo Branco Papel) */}
      <div className={isLanding ? "bg-[#0A2540] text-white" : "bg-white text-[#1E293B]"}>
        <AnaliseHeroExperience onStageChange={setStage} />
      </div>

      {isLanding && children}
    </div>
  );
}
