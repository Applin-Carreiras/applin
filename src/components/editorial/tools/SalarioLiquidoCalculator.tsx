"use client";

import { useState } from "react";
import { RotateCcw, HelpCircle } from "lucide-react";
import { ContrachequeMensalMockup, type SalarioLiquidoResult } from "./ContrachequeMensalMockup";

export default function SalarioLiquidoCalculator() {
  const [salarioBruto, setSalarioBruto] = useState<string>("3000");
  const [dependentes, setDependentes] = useState<number>(0);
  const [descontarVt, setDescontarVt] = useState<boolean>(false);
  const [pensao, setPensao] = useState<string>("0");
  const [outrosDescontos, setOutrosDescontos] = useState<string>("0");

  const calcularSalario = (): SalarioLiquidoResult => {
    const bruto = parseFloat(salarioBruto.replace(",", ".")) || 0;
    const pensaoNum = parseFloat(pensao.replace(",", ".")) || 0;
    const outrosNum = parseFloat(outrosDescontos.replace(",", ".")) || 0;

    if (bruto <= 0) {
      return {
        salarioBruto: 0,
        inss: 0,
        aliquotaEfetivaInss: 0,
        irrf: 0,
        aliquotaEfetivaIrrf: 0,
        valeTransporte: 0,
        outrosDescontos: 0,
        pensaoAlimenticia: 0,
        totalDescontos: 0,
        salarioLiquido: 0,
        depositoFgts: 0,
        dependentes: 0,
        tipoDeducaoIrrf: "isento",
      };
    }

    // ─── 1. Cálculo Progressivo do INSS 2026 ───
    let inssTotal = 0;

    // Faixa 1: até R$ 1.518,00 -> 7,5%
    const faixa1 = Math.min(bruto, 1518.00);
    inssTotal += faixa1 * 0.075;

    // Faixa 2: de R$ 1.518,01 até R$ 2.793,88 -> 9%
    if (bruto > 1518.00) {
      const faixa2 = Math.min(bruto, 2793.88) - 1518.00;
      inssTotal += faixa2 * 0.09;
    }

    // Faixa 3: de R$ 2.793,89 até R$ 4.190,83 -> 12%
    if (bruto > 2793.88) {
      const faixa3 = Math.min(bruto, 4190.83) - 2793.88;
      inssTotal += faixa3 * 0.12;
    }

    // Faixa 4: de R$ 4.190,84 até R$ 8.157,41 -> 14%
    if (bruto > 4190.83) {
      const faixa4 = Math.min(bruto, 8157.41) - 4190.83;
      inssTotal += faixa4 * 0.14;
    }

    // Teto oficial do INSS: R$ 951,63
    inssTotal = Math.min(inssTotal, 951.63);
    inssTotal = Math.round(inssTotal * 100) / 100;
    const aliquotaEfetivaInss = (inssTotal / bruto) * 100;

    // ─── 2. Cálculo do IRRF 2026 (Escolha da menor alíquota) ───
    const deducaoDependentes = dependentes * 189.59;
    const baseTradicional = Math.max(0, bruto - inssTotal - deducaoDependentes - pensaoNum);
    const baseSimplificada = Math.max(0, bruto - 564.80);

    const calcularTabelaIrrf = (base: number) => {
      if (base <= 2259.20) return 0;
      if (base <= 2826.65) return base * 0.075 - 169.44;
      if (base <= 3751.05) return base * 0.15 - 381.44;
      if (base <= 4664.68) return base * 0.225 - 662.77;
      return base * 0.275 - 896.00;
    };

    const irrfTradicional = Math.max(0, Math.round(calcularTabelaIrrf(baseTradicional) * 100) / 100);
    const irrfSimplificado = Math.max(0, Math.round(calcularTabelaIrrf(baseSimplificada) * 100) / 100);

    let irrfFinal = 0;
    let tipoDeducao: "isento" | "simplificado" | "legal" = "isento";

    if (irrfTradicional === 0 && irrfSimplificado === 0) {
      irrfFinal = 0;
      tipoDeducao = "isento";
    } else if (irrfSimplificado <= irrfTradicional) {
      irrfFinal = irrfSimplificado;
      tipoDeducao = "simplificado";
    } else {
      irrfFinal = irrfTradicional;
      tipoDeducao = "legal";
    }

    const aliquotaEfetivaIrrf = bruto > 0 ? (irrfFinal / bruto) * 100 : 0;

    // ─── 3. Descontos Opcionais ───
    const valeTransporte = descontarVt ? Math.round(bruto * 0.06 * 100) / 100 : 0;
    const totalDescontos =
      Math.round((inssTotal + irrfFinal + valeTransporte + pensaoNum + outrosNum) * 100) / 100;
    const salarioLiquido = Math.max(0, Math.round((bruto - totalDescontos) * 100) / 100);
    const depositoFgts = Math.round(bruto * 0.08 * 100) / 100;

    return {
      salarioBruto: bruto,
      inss: inssTotal,
      aliquotaEfetivaInss,
      irrf: irrfFinal,
      aliquotaEfetivaIrrf,
      valeTransporte,
      outrosDescontos: outrosNum,
      pensaoAlimenticia: pensaoNum,
      totalDescontos,
      salarioLiquido,
      depositoFgts,
      dependentes,
      tipoDeducaoIrrf: tipoDeducao,
    };
  };

  const resultado = calcularSalario();

  const handleLimpar = () => {
    setSalarioBruto("3000");
    setDependentes(0);
    setDescontarVt(false);
    setPensao("0");
    setOutrosDescontos("0");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ─── Coluna Esquerda: Formulário de Preenchimento (6 colunas) ─── */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-950">
              Dados do Salário e Descontos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              O holerite demonstrativo é recalculado instantaneamente
            </p>
          </div>

          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Restaurar</span>
          </button>
        </div>

        <div className="space-y-4">
          {/* Salário Bruto */}
          <div>
            <label htmlFor="salarioBruto" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Salário Bruto Contratual (R$)
            </label>
            <input
              id="salarioBruto"
              type="number"
              step="0.01"
              value={salarioBruto}
              onChange={(e) => setSalarioBruto(e.target.value)}
              placeholder="Ex: 3000.00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Dependentes */}
            <div>
              <label htmlFor="dependentes" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Número de Dependentes
              </label>
              <input
                id="dependentes"
                type="number"
                min="0"
                max="10"
                value={dependentes}
                onChange={(e) => setDependentes(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
              <span className="text-[10px] text-slate-400 mt-0.5 block">
                Dedução de R$ 189,59 por dependente
              </span>
            </div>

            {/* Pensão Alimentícia */}
            <div>
              <label htmlFor="pensao" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Pensão Alimentícia Judicial (R$)
              </label>
              <input
                id="pensao"
                type="number"
                step="0.01"
                value={pensao}
                onChange={(e) => setPensao(e.target.value)}
                placeholder="Ex: 0.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          </div>

          {/* Vale-Transporte Checkbox */}
          <div className="pt-1">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={descontarVt}
                onChange={(e) => setDescontarVt(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0A2540] focus:ring-[#0A2540]"
              />
              <div>
                <span className="text-xs text-slate-800 font-medium block">
                  Optante pelo Vale-Transporte (Desconto legal de até 6%)
                </span>
                <span className="text-[11px] text-slate-500">
                  Desconta 6% do salário base conforme Lei 7.418/85
                </span>
              </div>
            </label>
          </div>

          {/* Outros Descontos */}
          <div>
            <label htmlFor="outrosDescontos" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Outros Descontos (Convênio, Coparticipação, Vales) (R$)
            </label>
            <input
              id="outrosDescontos"
              type="number"
              step="0.01"
              value={outrosDescontos}
              onChange={(e) => setOutrosDescontos(e.target.value)}
              placeholder="Ex: 80.00"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Nota Educativa da CLT */}
          <div className="bg-purple-50/70 border border-purple-200/80 rounded-xl p-3 text-xs text-purple-900 leading-relaxed flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-purple-700 flex-shrink-0 mt-0.5" />
            <span>
              <strong>Dica E-E-A-T:</strong> Desde a Reforma da Previdência, o INSS não é descontado em alíquota cheia, mas em <strong>faixas progressivas</strong>. Isso garante que você pague menos imposto nas primeiras faixas do salário.
            </span>
          </div>
        </div>
      </div>

      {/* ─── Coluna Direita: Mockup do Holerite / Contracheque (6 colunas) ─── */}
      <div className="lg:col-span-6">
        <ContrachequeMensalMockup resultado={resultado} />
      </div>
    </div>
  );
}
