"use client";

import { trackToolCompleted } from "@/lib/analytics/posthog";

import React, { useState, useRef } from "react";
import { Calculator, Copy, Check, Printer, RotateCcw, HelpCircle, ShieldCheck } from "lucide-react";
import ToolSharePrompt from "./ToolSharePrompt";
import ToolNextStepsCard from "./ToolNextStepsCard";

export interface SalarioLiquidoResult {
  salarioBruto: number;
  inss: number;
  aliquotaEfetivaInss: number;
  irrf: number;
  aliquotaEfetivaIrrf: number;
  valeTransporte: number;
  outrosDescontos: number;
  pensaoAlimenticia: number;
  totalDescontos: number;
  salarioLiquido: number;
  depositoFgts: number;
  dependentes: number;
  tipoDeducaoIrrf: "simplificado" | "legal" | "isento";
}

export default function SalarioLiquidoCalculator() {
  const [salarioBruto, setSalarioBruto] = useState<string>("3000");
  const [dependentes, setDependentes] = useState<number>(0);
  const [descontarVt, setDescontarVt] = useState<boolean>(false);
  const [pensao, setPensao] = useState<string>("0");
  const [outrosDescontos, setOutrosDescontos] = useState<string>("0");

  const [resultado, setResultado] = useState<SalarioLiquidoResult | null>(null);
  const [copiado, setCopiado] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const calcularSalario = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const bruto = parseFloat(salarioBruto.replace(",", ".")) || 0;
    const pensaoNum = parseFloat(pensao.replace(",", ".")) || 0;
    const outrosNum = parseFloat(outrosDescontos.replace(",", ".")) || 0;

    if (bruto <= 0) return;

    // ─── 1. Cálculo Progressivo do INSS 2026 (Portaria MPS/MF nº 13/2026) ───
    let inssTotal = 0;

    // Faixa 1: até R$ 1.621,00 -> 7,5%
    const faixa1 = Math.min(bruto, 1621.0);
    inssTotal += faixa1 * 0.075;

    // Faixa 2: de R$ 1.621,01 até R$ 2.902,84 -> 9%
    if (bruto > 1621.0) {
      const faixa2 = Math.min(bruto, 2902.84) - 1621.0;
      inssTotal += faixa2 * 0.09;
    }

    // Faixa 3: de R$ 2.902,85 até R$ 4.354,27 -> 12%
    if (bruto > 2902.84) {
      const faixa3 = Math.min(bruto, 4354.27) - 2902.84;
      inssTotal += faixa3 * 0.12;
    }

    // Faixa 4: de R$ 4.354,28 até R$ 8.475,55 -> 14%
    if (bruto > 4354.27) {
      const faixa4 = Math.min(bruto, 8475.55) - 4354.27;
      inssTotal += faixa4 * 0.14;
    }

    // Teto oficial do INSS 2026: R$ 988,09
    inssTotal = Math.min(inssTotal, 988.09);
    inssTotal = Math.round(inssTotal * 100) / 100;
    const aliquotaEfetivaInss = (inssTotal / bruto) * 100;

    // ─── 2. Cálculo do IRRF 2026 (Tabela Progressiva + Lei nº 15.270/2025) ───
    const deducaoDependentes = dependentes * 189.59;
    const baseTradicional = Math.max(0, bruto - inssTotal - deducaoDependentes - pensaoNum);
    const baseSimplificada = Math.max(0, bruto - 607.2);

    const calcularTabelaIrrf = (base: number) => {
      if (base <= 2428.8) return 0;
      if (base <= 2826.65) return base * 0.075 - 182.16;
      if (base <= 3751.05) return base * 0.15 - 394.16;
      if (base <= 4664.68) return base * 0.225 - 675.49;
      return base * 0.275 - 908.73;
    };

    const irrfTradicional = Math.max(0, Math.round(calcularTabelaIrrf(baseTradicional) * 100) / 100);
    const irrfSimplificado = Math.max(0, Math.round(calcularTabelaIrrf(baseSimplificada) * 100) / 100);

    let irrfBase = 0;
    let tipoDeducao: "isento" | "simplificado" | "legal" = "isento";

    if (irrfTradicional === 0 && irrfSimplificado === 0) {
      irrfBase = 0;
      tipoDeducao = "isento";
    } else if (irrfSimplificado <= irrfTradicional) {
      irrfBase = irrfSimplificado;
      tipoDeducao = "simplificado";
    } else {
      irrfBase = irrfTradicional;
      tipoDeducao = "legal";
    }

    // Redutor da Lei nº 15.270/2025: isenção até R$ 5.000,00 e redução gradual até R$ 7.350,00
    let irrfFinal = irrfBase;
    if (bruto <= 5000.0) {
      irrfFinal = Math.max(0, Math.round((irrfBase - 312.89) * 100) / 100);
    } else if (bruto <= 7350.0) {
      const redutor = Math.max(0, 978.62 - 0.133145 * bruto);
      irrfFinal = Math.max(0, Math.round((irrfBase - redutor) * 100) / 100);
    }

    if (irrfFinal === 0) {
      tipoDeducao = "isento";
    }

    const aliquotaEfetivaIrrf = bruto > 0 ? (irrfFinal / bruto) * 100 : 0;

    // ─── 3. Descontos Opcionais ───
    const valeTransporte = descontarVt ? Math.round(bruto * 0.06 * 100) / 100 : 0;
    const totalDescontos =
      Math.round((inssTotal + irrfFinal + valeTransporte + pensaoNum + outrosNum) * 100) / 100;
    const salarioLiquido = Math.max(0, Math.round((bruto - totalDescontos) * 100) / 100);
    const depositoFgts = Math.round(bruto * 0.08 * 100) / 100;

    const res: SalarioLiquidoResult = {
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

    setResultado(res);
    trackToolCompleted("calculadora-salario-liquido-clt", "calculate");

    // Scroll suave até o resultado
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleLimpar = () => {
    setSalarioBruto("3000");
    setDependentes(0);
    setDescontarVt(false);
    setPensao("0");
    setOutrosDescontos("0");
    setResultado(null);
  };

  const handleCopiar = async () => {
    if (!resultado) return;

    const texto = [
      `--- Demonstrativo de Salário Líquido CLT (Applin Carreiras) ---`,
      `Salário Bruto Contratual: ${formatCurrency(resultado.salarioBruto)}`,
      `Desconto INSS (Previdência): -${formatCurrency(resultado.inss)} (Alíquota efetiva: ${resultado.aliquotaEfetivaInss.toFixed(1)}%)`,
      resultado.irrf > 0 ? `Desconto IRRF (Imposto de Renda): -${formatCurrency(resultado.irrf)}` : `IRRF: Isento`,
      resultado.valeTransporte > 0 ? `Vale-Transporte (6%): -${formatCurrency(resultado.valeTransporte)}` : null,
      resultado.pensaoAlimenticia > 0 ? `Pensão Alimentícia: -${formatCurrency(resultado.pensaoAlimenticia)}` : null,
      resultado.outrosDescontos > 0 ? `Outros Descontos: -${formatCurrency(resultado.outrosDescontos)}` : null,
      `Total de Descontos Legais: -${formatCurrency(resultado.totalDescontos)}`,
      `SALÁRIO LÍQUIDO NO 5º DIA ÚTIL: ${formatCurrency(resultado.salarioLiquido)}`,
      `FGTS depositado pela empresa (sem desconto): ${formatCurrency(resultado.depositoFgts)}`,
      `Simulado gratuitamente em: https://applin.com.br/ferramentas/calculadora-salario-liquido-clt`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handleImprimir = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  return (
    <div className="space-y-8">
      {/* ─── 1. Formulário em Grade de 2 Colunas (Padrão InfoMoney / IHC) ─── */}
      <form onSubmit={calcularSalario} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Salário Bruto */}
          <div>
            <label
              htmlFor="salarioBruto"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Salário bruto contratual (R$)</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Valor registrado na sua carteira de trabalho ou holerite antes de qualquer desconto"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <input
              id="salarioBruto"
              type="number"
              step="0.01"
              value={salarioBruto}
              onChange={(e) => setSalarioBruto(e.target.value)}
              placeholder="Ex: 3000.00"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Número de Dependentes */}
          <div>
            <label
              htmlFor="dependentes"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Número de dependentes</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Filhos menores de 21 anos ou cônjuge. Garante dedução de R$ 189,59 por pessoa na base do IRRF"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <input
              id="dependentes"
              type="number"
              min="0"
              max="10"
              value={dependentes}
              onChange={(e) => setDependentes(Math.max(0, parseInt(e.target.value, 10) || 0))}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Pensão Alimentícia Judicial */}
          <div>
            <label
              htmlFor="pensao"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Pensão alimentícia judicial (R$)</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Valor de pensão fixado por ordem judicial e descontado diretamente em folha"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <input
              id="pensao"
              type="number"
              step="0.01"
              value={pensao}
              onChange={(e) => setPensao(e.target.value)}
              placeholder="Ex: 0.00"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Outros Descontos */}
          <div>
            <label
              htmlFor="outrosDescontos"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Outros descontos mensais (R$)</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Soma de convênio médico, odontológico, seguro de vida ou vales descontados em folha"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <input
              id="outrosDescontos"
              type="number"
              step="0.01"
              value={outrosDescontos}
              onChange={(e) => setOutrosDescontos(e.target.value)}
              placeholder="Ex: 80.00"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Vale-Transporte Checkbox */}
          <div className="md:col-span-2 pt-1">
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={descontarVt}
                onChange={(e) => setDescontarVt(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-[#0A2540] focus:ring-[#0A2540]"
              />
              <div>
                <span className="text-sm sm:text-base text-slate-800 font-medium block">
                  Optante pelo Vale-Transporte (Teto estimado de 6% do salário base)
                </span>
                <span className="text-xs sm:text-sm text-slate-500">
                  Teto estimado de 6% (Decreto 10.854/2021): na folha real, o desconto é limitado ao menor valor entre 6% do salário base e o custo mensal das passagens.
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Barra de Ações: Limpar + Botão de Ação Primária */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors py-2 px-3 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Limpar valores</span>
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385e] text-white text-base font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            <Calculator className="w-5 h-5 text-sky-400" />
            <span>Calcular salário líquido</span>
          </button>
        </div>
      </form>

      {/* ─── 2. Resultados Revelados Abaixo do Formulário (IHC Revelação Progressiva) ─── */}
      {resultado && (
        <div
          ref={resultRef}
          className="pt-8 border-t border-slate-200 space-y-6 animate-in fade-in duration-300"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-slate-950">
              Demonstrativo de Pagamento (Holerite Mensal)
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200">
              Exercício CLT 2026
            </span>
          </div>

          {/* Card Hero: Salário Líquido no Bolso */}
          <div className="bg-[#0A2540] text-white rounded-2xl p-6 sm:p-8 shadow-md relative overflow-hidden">
            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-300 font-semibold mb-1">
                  Salário Líquido no 5º Dia Útil
                </p>
                <p className="text-xs sm:text-sm text-slate-300 max-w-md">
                  Valor final a ser depositado na sua conta bancária após todos os descontos obrigatórios e legais.
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className="font-heading text-3xl sm:text-4xl md:text-5xl font-bold text-emerald-400">
                  {formatCurrency(resultado.salarioLiquido)}
                </span>
              </div>
            </div>

            {/* Sub-métricas no Card Hero */}
            <div className="mt-6 pt-5 border-t border-slate-700/60 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <span className="text-slate-400 block">Salário Bruto</span>
                <span className="text-white font-semibold text-sm">
                  {formatCurrency(resultado.salarioBruto)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">Total de Descontos</span>
                <span className="text-rose-300 font-semibold text-sm">
                  - {formatCurrency(resultado.totalDescontos)}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block">FGTS Depositado (8%)</span>
                <span className="text-emerald-300 font-semibold text-sm">
                  {formatCurrency(resultado.depositoFgts)}
                </span>
              </div>
            </div>
          </div>

          {/* Tabela de Detalhamento das Rubricas */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 bg-white shadow-2xs">
            <div className="bg-slate-50 px-5 py-3.5 font-semibold text-xs sm:text-sm text-slate-700 grid grid-cols-12 gap-2">
              <span className="col-span-6 sm:col-span-7">Descrição da Rubrica</span>
              <span className="col-span-3 sm:col-span-3 text-right">Proventos</span>
              <span className="col-span-3 sm:col-span-2 text-right">Descontos</span>
            </div>

            {/* Salário Base */}
            <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 text-sm">
              <div className="col-span-6 sm:col-span-7 font-medium text-slate-900">
                001 — Salário Base Contratual
              </div>
              <div className="col-span-3 sm:col-span-3 text-right font-medium text-slate-900">
                {formatCurrency(resultado.salarioBruto)}
              </div>
              <div className="col-span-3 sm:col-span-2 text-right text-slate-400">-</div>
            </div>

            {/* INSS Progressivo */}
            <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 bg-rose-50/20 text-sm">
              <div className="col-span-6 sm:col-span-7">
                <span className="font-medium text-slate-900 block">
                  101 — INSS (Previdência Social)
                </span>
                <span className="text-xs text-slate-500">
                  Alíquota efetiva progressiva: {resultado.aliquotaEfetivaInss.toFixed(1)}% (Faixas da Reforma da Previdência)
                </span>
              </div>
              <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
              <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                - {formatCurrency(resultado.inss)}
              </div>
            </div>

            {/* IRRF */}
            <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 text-sm">
              <div className="col-span-6 sm:col-span-7">
                <span className="font-medium text-slate-900 block">
                  102 — IRRF (Imposto de Renda Retido na Fonte)
                </span>
                <span className="text-xs text-slate-500">
                  {resultado.tipoDeducaoIrrf === "isento"
                    ? "Faixa de Isenção Legal (R$ 0,00)"
                    : resultado.tipoDeducaoIrrf === "simplificado"
                    ? "Dedução Simplificada da Receita aplicada automaticamente"
                    : `Deduções Legais por dependentes (${resultado.dependentes} dependentes)`}
                </span>
              </div>
              <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
              <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                {resultado.irrf > 0 ? `- ${formatCurrency(resultado.irrf)}` : "R$ 0,00"}
              </div>
            </div>

            {/* Vale-Transporte */}
            {resultado.valeTransporte > 0 && (
              <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 text-sm">
                <div className="col-span-6 sm:col-span-7 font-medium text-slate-900">
                  103 — Vale-Transporte (Teto estimado de 6% do salário base)
                </div>
                <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
                <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                  - {formatCurrency(resultado.valeTransporte)}
                </div>
              </div>
            )}

            {/* Pensão Alimentícia */}
            {resultado.pensaoAlimenticia > 0 && (
              <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 text-sm">
                <div className="col-span-6 sm:col-span-7 font-medium text-slate-900">
                  104 — Pensão Alimentícia Judicial
                </div>
                <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
                <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                  - {formatCurrency(resultado.pensaoAlimenticia)}
                </div>
              </div>
            )}

            {/* Outros Descontos */}
            {resultado.outrosDescontos > 0 && (
              <div className="px-5 py-3.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 text-sm">
                <div className="col-span-6 sm:col-span-7 font-medium text-slate-900">
                  105 — Outros Descontos (Convênios e Benefícios)
                </div>
                <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
                <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                  - {formatCurrency(resultado.outrosDescontos)}
                </div>
              </div>
            )}

            {/* Totais */}
            <div className="px-5 py-3.5 grid grid-cols-12 gap-2 bg-slate-50 font-bold text-slate-900 text-sm">
              <span className="col-span-6 sm:col-span-7">Totais da Folha</span>
              <span className="col-span-3 sm:col-span-3 text-right">
                {formatCurrency(resultado.salarioBruto)}
              </span>
              <span className="col-span-3 sm:col-span-2 text-right text-rose-700">
                - {formatCurrency(resultado.totalDescontos)}
              </span>
            </div>
          </div>

          {/* Destaque FGTS da Empresa */}
          <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm">
            <div>
              <p className="font-semibold text-emerald-950">
                FGTS do Mês — Depósito Patronal (8%): {formatCurrency(resultado.depositoFgts)}
              </p>
              <p className="text-xs text-emerald-800">
                O FGTS é custeado integralmente pelo empregador na Caixa Econômica Federal e não é descontado do seu salário.
              </p>
            </div>
          </div>

          {/* Nota Educativa Legal */}
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <p>
              Simulação em conformidade com as tabelas de incidência progressiva do <strong>INSS</strong> e Instrução Normativa da <strong>Receita Federal do Brasil</strong> para o ano-calendário 2026. Convenções sindicais podem determinar descontos adicionais específicos da categoria.
            </p>
          </div>

          {/* Botões Grandes na Base (IHC Recomendação #4) */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleCopiar}
              className="w-full sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385e] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {copiado ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
              <span>{copiado ? "Demonstrativo Copiado!" : "Copiar Demonstrativo"}</span>
            </button>

            <button
              type="button"
              onClick={handleImprimir}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-2xs transition-all cursor-pointer"
            >
              <Printer className="w-5 h-5 text-slate-600" />
              <span>Imprimir / Salvar PDF</span>
            </button>
          </div>

          <ToolNextStepsCard toolSlug="calculadora-salario-liquido-clt" />

          <ToolSharePrompt
            toolSlug="calculadora-salario-liquido-clt"
            toolName="Calculadora de Salário Líquido CLT"
            visible={true}
            headline="Cálculo conferido! Ajude um colega a conferir o holerite"
            description="Envie esta calculadora gratuita de INSS e IRRF 2026 para colegas de trabalho no WhatsApp."
          />
        </div>
      )}
    </div>
  );
}
