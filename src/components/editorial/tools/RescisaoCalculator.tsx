"use client";

import { trackToolCompleted } from "@/lib/analytics/posthog";

import React, { useState, useRef } from "react";
import { Calculator, Copy, Check, Printer, RotateCcw, ShieldCheck } from "lucide-react";
import { parseBrlCurrency } from "@/lib/editorial/currencyInput";
import ToolSharePrompt from "./ToolSharePrompt";
import ToolNextStepsCard from "./ToolNextStepsCard";

export type MotivoRescisao =
  | "sem_justa_causa"
  | "pedido_demissao"
  | "com_justa_causa"
  | "acordo_comum"
  | "termino_experiencia";

export type AvisoPrevioTipo = "indenizado" | "trabalhado" | "dispensado";

interface RescisaoResultado {
  saldoSalario: number;
  decimoTerceiro: number;
  ferias: number;
  tercoFerias: number;
  avisoPrevio: number;
  totalBruto: number;
  inss: number;
  irrf: number;
  totalDescontos: number;
  totalLiquido: number;
  multaFgts: number;
}

export default function RescisaoCalculator() {
  const [salario, setSalario] = useState<string>("2.000,00");
  const [dataAdmissao, setDataAdmissao] = useState<string>("2024-01-10");
  const [dataDemissao, setDataDemissao] = useState<string>("2026-11-20");
  const [motivo, setMotivo] = useState<MotivoRescisao>("sem_justa_causa");
  const [avisoTipo, setAvisoTipo] = useState<AvisoPrevioTipo>("indenizado");
  const [feriasVencidas, setFeriasVencidas] = useState<boolean>(false);
  const [saldoFgts, setSaldoFgts] = useState<string>("3.500,00");

  const [resultado, setResultado] = useState<RescisaoResultado | null>(null);
  const [lastParsedSalario, setLastParsedSalario] = useState<number>(2000);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copiado, setCopiado] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const formatCurrency = (val: number) =>
    val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  const clearFieldError = (field: string) => {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  const calcularRescisao = (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const nextErrors: Record<string, string> = {};
    const parsedSal = parseBrlCurrency(salario, { allowZero: false });
    if (!parsedSal.ok) {
      nextErrors.salario =
        parsedSal.reason === "empty"
          ? "Informe o último salário bruto (ex.: 2.400,50)."
          : "Digite um salário bruto válido maior que zero (ex.: 2.400,50 ou 2400,50).";
    }

    const parsedFgts = saldoFgts.trim() === ""
      ? ({ ok: true, value: 0 } as const)
      : parseBrlCurrency(saldoFgts, { allowZero: true });
    if (!parsedFgts.ok) {
      nextErrors.saldoFgts = "Digite um saldo do FGTS válido (ex.: 3.500,00 ou 0).";
    }

    const adm = new Date(dataAdmissao);
    const dem = new Date(dataDemissao);
    if (!dataAdmissao || Number.isNaN(adm.getTime())) {
      nextErrors.admissao = "Informe uma data de admissão válida.";
    }
    if (!dataDemissao || Number.isNaN(dem.getTime())) {
      nextErrors.demissao = "Informe uma data de saída válida.";
    } else if (!Number.isNaN(adm.getTime()) && dem < adm) {
      nextErrors.demissao = "O último dia trabalhado não pode ser anterior à data de admissão.";
    }

    if (Object.keys(nextErrors).length > 0 || !parsedSal.ok || !parsedFgts.ok) {
      setErrors(nextErrors);
      setResultado(null);
      setTimeout(() => {
        errorSummaryRef.current?.focus();
        errorSummaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 20);
      return;
    }

    setErrors({});
    const sal = parsedSal.value;
    const fgts = parsedFgts.value;
    setLastParsedSalario(sal);

    // 1. Saldo de Salário
    const diaDemissao = dem.getDate();
    const valorDia = sal / 30;
    const diasTrabalhadosMes = Math.min(30, diaDemissao);
    const saldoSalario = Math.round(valorDia * diasTrabalhadosMes * 100) / 100;

    // 2. Anos completos para cálculo da Lei do Aviso Prévio (Lei 12.506/2011)
    let anosCompletos = dem.getFullYear() - adm.getFullYear();
    const mDiff = dem.getMonth() - adm.getMonth();
    if (mDiff < 0 || (mDiff === 0 && dem.getDate() < adm.getDate())) {
      anosCompletos--;
    }
    anosCompletos = Math.max(0, anosCompletos);
    const diasAviso = Math.min(90, 30 + anosCompletos * 3);

    // 3. 13º Salário Proporcional (projeta aviso prévio indenizado conforme CLT art. 487 / Súmula 371 TST)
    const projetaAviso13 =
      avisoTipo === "indenizado" &&
      (motivo === "sem_justa_causa" || motivo === "acordo_comum");
    const dem13 = projetaAviso13
      ? new Date(dem.getFullYear(), dem.getMonth(), dem.getDate() + diasAviso)
      : dem;
    let meses13 = dem13.getMonth();
    if (dem13.getFullYear() === adm.getFullYear()) {
      meses13 = dem13.getMonth() - adm.getMonth();
      if (adm.getDate() > 15) meses13 = Math.max(0, meses13 - 1);
    }
    if (dem13.getDate() >= 15) {
      meses13 += 1;
    }
    meses13 = Math.max(0, Math.min(12, meses13));

    // 4. Férias Proporcionais
    let mesesFerias = (dem.getMonth() - adm.getMonth() + 12) % 12;
    if (dem.getDate() >= 15) mesesFerias += 1;
    mesesFerias = Math.max(0, Math.min(12, mesesFerias));

    const decimoTerceiro = Math.round(((sal / 12) * meses13) * 100) / 100;
    const feriasProporcionais = Math.round(((sal / 12) * mesesFerias) * 100) / 100;
    const tercoFeriasProporcionais = Math.round((feriasProporcionais / 3) * 100) / 100;

    const feriasVencidasValor = feriasVencidas ? sal : 0;
    const tercoFeriasVencidas = feriasVencidas ? Math.round((sal / 3) * 100) / 100 : 0;

    let avisoPrevioValor = 0;
    if (avisoTipo === "indenizado") {
      if (motivo === "sem_justa_causa") {
        avisoPrevioValor = Math.round(((sal / 30) * diasAviso) * 100) / 100;
      } else if (motivo === "acordo_comum") {
        avisoPrevioValor = Math.round((((sal / 30) * diasAviso) / 2) * 100) / 100;
      }
    }

    let multaFgtsValor = 0;
    if (motivo === "sem_justa_causa") {
      multaFgtsValor = Math.round((fgts * 0.4) * 100) / 100;
    } else if (motivo === "acordo_comum") {
      multaFgtsValor = Math.round((fgts * 0.2) * 100) / 100;
    }

    let decimoTerceiroFinal = decimoTerceiro;
    let totalFerias = feriasProporcionais + feriasVencidasValor;
    let totalTerco = tercoFeriasProporcionais + tercoFeriasVencidas;

    if (motivo === "com_justa_causa") {
      decimoTerceiroFinal = 0;
      totalFerias = feriasVencidasValor;
      totalTerco = tercoFeriasVencidas;
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    } else if (motivo === "pedido_demissao") {
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    }

    const totalBruto =
      Math.round((saldoSalario + decimoTerceiroFinal + totalFerias + totalTerco + avisoPrevioValor) * 100) / 100;

    // Cálculo progressivo oficial do INSS 2026 (em separado sobre saldo de salário e 13º;
    // aviso prévio indenizado e férias indenizadas são isentos).
    const calcularInssProgressivo2026 = (base: number) => {
      if (base <= 0) return 0;
      let total = Math.min(base, 1621.0) * 0.075;
      if (base > 1621.0) total += (Math.min(base, 2902.84) - 1621.0) * 0.09;
      if (base > 2902.84) total += (Math.min(base, 4354.27) - 2902.84) * 0.12;
      if (base > 4354.27) total += (Math.min(base, 8475.55) - 4354.27) * 0.14;
      return Math.round(Math.min(total, 988.09) * 100) / 100;
    };

    const inss =
      Math.round(
        (calcularInssProgressivo2026(saldoSalario) + calcularInssProgressivo2026(decimoTerceiroFinal)) * 100
      ) / 100;
    const totalDescontos = inss;
    const totalLiquido = Math.max(0, Math.round((totalBruto - totalDescontos + multaFgtsValor) * 100) / 100);

    setResultado({
      saldoSalario,
      decimoTerceiro: decimoTerceiroFinal,
      ferias: totalFerias,
      tercoFerias: totalTerco,
      avisoPrevio: avisoPrevioValor,
      totalBruto,
      inss,
      irrf: 0,
      totalDescontos,
      totalLiquido,
      multaFgts: multaFgtsValor,
    });
    trackToolCompleted("calculadora-rescisao-clt", "calculate");

    // Rolar suavemente até o resultado após breve delay para renderização
    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleLimpar = () => {
    setSalario("");
    setSaldoFgts("");
    setFeriasVencidas(false);
    setResultado(null);
    setErrors({});
  };

  const handleCopiar = async () => {
    if (!resultado) return;
    const text = [
      `--- Simulação de Rescisão Trabalhista CLT (Applin Carreiras) ---`,
      `Salário Base: ${formatCurrency(lastParsedSalario)}`,
      `Saldo de Salário: ${formatCurrency(resultado.saldoSalario)}`,
      `13º Salário Proporcional: ${formatCurrency(resultado.decimoTerceiro)}`,
      `Férias + 1/3 Constitucional: ${formatCurrency(resultado.ferias + resultado.tercoFerias)}`,
      resultado.avisoPrevio > 0 ? `Aviso Prévio Indenizado: ${formatCurrency(resultado.avisoPrevio)}` : null,
      `Total Bruto: ${formatCurrency(resultado.totalBruto)}`,
      `Deduções Estimadas (INSS): -${formatCurrency(resultado.totalDescontos)}`,
      resultado.multaFgts > 0 ? `Multa Rescisória de FGTS: ${formatCurrency(resultado.multaFgts)}` : null,
      `TOTAL LÍQUIDO A RECEBER: ${formatCurrency(resultado.totalLiquido)}`,
      `Simulado gratuitamente em: https://applin.com.br/ferramentas/calculadora-rescisao-clt`,
    ]
      .filter(Boolean)
      .join("\n");

    try {
      await navigator.clipboard.writeText(text);
      setCopiado(true);
      trackToolCompleted("calculadora-rescisao-clt", "copy_summary");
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

  const errorEntries = Object.entries(errors);
  const fieldIdByKey: Record<string, string> = {
    salario: "salario",
    saldoFgts: "saldoFgts",
    admissao: "admissao",
    demissao: "demissao",
  };

  return (
    <div className="space-y-8">
      {errorEntries.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="rescisao-error-summary-title"
          className="rounded-xl border-2 border-[#BA2221] bg-red-50 p-4 sm:p-5 text-red-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA2221]"
        >
          <h2 id="rescisao-error-summary-title" className="text-base sm:text-lg font-bold text-[#BA2221]">
            Corrija os dados abaixo antes de calcular
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {errorEntries.map(([key, message]) => (
              <li key={key}>
                <a
                  href={`#${fieldIdByKey[key] ?? "salario"}`}
                  className="font-semibold underline underline-offset-2 hover:text-[#BA2221]"
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* ─── 1. Formulário em Grade de 2 Colunas (Padrão InfoMoney / IHC) ─── */}
      <form onSubmit={calcularRescisao} noValidate className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Motivo da Rescisão */}
          <div className="md:col-span-2">
            <label
              htmlFor="motivo"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Tipo de rescisão ou demissão
            </label>
            <select
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value as MotivoRescisao)}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            >
              <option value="sem_justa_causa">Demissão sem justa causa (pelo empregador)</option>
              <option value="pedido_demissao">Pedido de demissão (pelo funcionário)</option>
              <option value="com_justa_causa">Demissão por justa causa (falta grave)</option>
              <option value="acordo_comum">Acordo consensual (Reforma Trabalhista - Art. 484-A)</option>
              <option value="termino_experiencia">Término de contrato de experiência</option>
            </select>
            <p className="mt-1 text-xs text-slate-600">
              Define quais verbas você tem direito a receber, como multa do FGTS e aviso prévio.
            </p>
          </div>

          {/* Salário Bruto */}
          <div>
            <label
              htmlFor="salario"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Último salário bruto (R$)
            </label>
            <input
              id="salario"
              type="text"
              inputMode="decimal"
              value={salario}
              onChange={(e) => {
                setSalario(e.target.value);
                clearFieldError("salario");
              }}
              placeholder="Ex.: 2.400,50"
              aria-invalid={Boolean(errors.salario)}
              aria-describedby={errors.salario ? "rescisao-salario-erro rescisao-salario-ajuda" : "rescisao-salario-ajuda"}
              className={`w-full h-12 rounded-xl border bg-white px-4 text-base text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all ${
                errors.salario ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
              }`}
            />
            {errors.salario && (
              <p id="rescisao-salario-erro" className="mt-1 text-sm font-semibold text-[#BA2221]">
                {errors.salario}
              </p>
            )}
            <p id="rescisao-salario-ajuda" className="mt-1 text-xs text-slate-600">
              Valor na carteira ou holerite antes dos descontos (aceita 2.400,50 ou 2400,50).
            </p>
          </div>

          {/* Saldo FGTS */}
          <div>
            <label
              htmlFor="saldoFgts"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Base do FGTS para fins rescisórios deste vínculo (R$)
            </label>
            <input
              id="saldoFgts"
              type="text"
              inputMode="decimal"
              value={saldoFgts}
              onChange={(e) => {
                setSaldoFgts(e.target.value);
                clearFieldError("saldoFgts");
              }}
              placeholder="Ex.: 3.500,00"
              aria-invalid={Boolean(errors.saldoFgts)}
              aria-describedby={errors.saldoFgts ? "rescisao-fgts-erro rescisao-fgts-ajuda" : "rescisao-fgts-ajuda"}
              className={`w-full h-12 rounded-xl border bg-white px-4 text-base text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all ${
                errors.saldoFgts ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
              }`}
            />
            {errors.saldoFgts && (
              <p id="rescisao-fgts-erro" className="mt-1 text-sm font-semibold text-[#BA2221]">
                {errors.saldoFgts}
              </p>
            )}
            <p id="rescisao-fgts-ajuda" className="mt-1 text-xs text-slate-600">
              Saldo acumulado da conta FGTS para calcular a multa de 40% ou 20% (opcional).
            </p>
          </div>

          {/* Data Admissão */}
          <div>
            <label
              htmlFor="admissao"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Data de admissão
            </label>
            <input
              id="admissao"
              type="date"
              value={dataAdmissao}
              onChange={(e) => {
                setDataAdmissao(e.target.value);
                clearFieldError("admissao");
                clearFieldError("demissao");
              }}
              aria-invalid={Boolean(errors.admissao)}
              aria-describedby={errors.admissao ? "rescisao-admissao-erro" : undefined}
              className={`w-full h-12 rounded-xl border bg-white px-4 text-base text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all ${
                errors.admissao ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
              }`}
            />
            {errors.admissao && (
              <p id="rescisao-admissao-erro" className="mt-1 text-sm font-semibold text-[#BA2221]">
                {errors.admissao}
              </p>
            )}
          </div>

          {/* Data Demissão */}
          <div>
            <label
              htmlFor="demissao"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Último dia trabalhado
            </label>
            <input
              id="demissao"
              type="date"
              value={dataDemissao}
              onChange={(e) => {
                setDataDemissao(e.target.value);
                clearFieldError("demissao");
              }}
              aria-invalid={Boolean(errors.demissao)}
              aria-describedby={errors.demissao ? "rescisao-demissao-erro" : undefined}
              className={`w-full h-12 rounded-xl border bg-white px-4 text-base text-slate-900 shadow-2xs focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all ${
                errors.demissao ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
              }`}
            />
            {errors.demissao && (
              <p id="rescisao-demissao-erro" className="mt-1 text-sm font-semibold text-[#BA2221]">
                {errors.demissao}
              </p>
            )}
          </div>

          {/* Tipo de Aviso Prévio */}
          <div className="md:col-span-2">
            <label
              htmlFor="avisoTipo"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-1.5"
            >
              Aviso prévio
            </label>
            <select
              id="avisoTipo"
              value={avisoTipo}
              onChange={(e) => setAvisoTipo(e.target.value as AvisoPrevioTipo)}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            >
              <option value="indenizado">Indenizado (Recebe no acerto sem trabalhar os dias)</option>
              <option value="trabalhado">Trabalhado (Cumpriu os dias de aviso antes de sair)</option>
              <option value="dispensado">Dispensado do cumprimento pelo empregador</option>
            </select>
            <p className="mt-1 text-xs text-slate-600">
              Indenizado: pago no acerto sem trabalhar. Trabalhado: cumprido antes da saída.
            </p>
          </div>

          {/* Férias Vencidas Checkbox */}
          <div className="md:col-span-2 pt-1">
            <label className="flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-slate-50 cursor-pointer transition-colors">
              <input
                type="checkbox"
                checked={feriasVencidas}
                onChange={(e) => setFeriasVencidas(e.target.checked)}
                className="h-5 w-5 rounded border-slate-300 text-[#0A2540] focus:ring-[#0A2540]"
              />
              <span className="text-sm sm:text-base text-slate-800 font-medium">
                Possuo 1 período de férias vencidas pendente de descanso ou pagamento
              </span>
            </label>
          </div>
        </div>

        {/* ─── Barra de Ações (Limpar à esquerda + Botão Primário à direita) ─── */}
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
            <span>Calcular rescisão</span>
          </button>
        </div>
      </form>

      {/* ─── 2. Bloco de Resultados (Aparece abaixo do formulário após o cálculo) ─── */}
      {resultado && (
        <div
          id="resultado-rescisao"
          ref={resultRef}
          className="pt-8 border-t-2 border-slate-200 space-y-6 animate-in fade-in duration-300"
        >
          <div className="flex items-center justify-between pb-2">
            <h2 className="font-heading text-2xl font-bold text-slate-950">
              Resultados da Simulação
            </h2>
            <span className="text-xs text-slate-500 font-medium">
              Conforme regras vigentes da CLT
            </span>
          </div>

          {/* Hero Card do Resultado Principal */}
          <div className="bg-[#0A2540] text-white rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-300 font-bold">
                Total Líquido Estimado a Receber
              </p>
              <p className="text-3xl sm:text-4xl font-heading font-bold text-emerald-400 mt-1">
                {formatCurrency(resultado.totalLiquido)}
              </p>
              <p className="text-xs text-slate-300 mt-2">
                Prazo legal para pagamento: <strong>até 10 dias corridos</strong> após a rescisão (Art. 477 da CLT).
              </p>
            </div>

            <div className="flex flex-col gap-1 border-t sm:border-t-0 sm:border-l border-white/15 pt-3 sm:pt-0 sm:pl-6 text-sm text-slate-300">
              <div>
                <span>Total de Proventos: </span>
                <strong className="text-white">{formatCurrency(resultado.totalBruto)}</strong>
              </div>
              <div>
                <span>Deduções Estimadas: </span>
                <strong className="text-rose-300">-{formatCurrency(resultado.totalDescontos)}</strong>
              </div>
              {resultado.multaFgts > 0 && (
                <div>
                  <span>Multa FGTS (depósito): </span>
                  <strong className="text-amber-300">{formatCurrency(resultado.multaFgts)}</strong>
                </div>
              )}
            </div>
          </div>

          {/* Tabela Detalhada de Proventos e Descontos */}
          <div className="border border-slate-200 rounded-2xl overflow-hidden shadow-2xs divide-y divide-slate-100 text-sm">
            <div className="bg-slate-50/80 px-4 py-3 font-bold text-slate-700 flex justify-between">
              <span>Rubrica de Verbas Rescisórias</span>
              <span>Valor Estimado</span>
            </div>

            <div className="px-4 py-3 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-700">Saldo de Salário</span>
              <span className="font-semibold text-slate-900">{formatCurrency(resultado.saldoSalario)}</span>
            </div>

            <div className="px-4 py-3 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-700">13º Salário Proporcional</span>
              <span className="font-semibold text-slate-900">{formatCurrency(resultado.decimoTerceiro)}</span>
            </div>

            <div className="px-4 py-3 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-700">Férias Vencidas / Proporcionais</span>
              <span className="font-semibold text-slate-900">{formatCurrency(resultado.ferias)}</span>
            </div>

            <div className="px-4 py-3 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-700">1/3 Constitucional de Férias</span>
              <span className="font-semibold text-slate-900">{formatCurrency(resultado.tercoFerias)}</span>
            </div>

            {resultado.avisoPrevio > 0 && (
              <div className="px-4 py-3 flex justify-between bg-emerald-50/40">
                <span className="text-emerald-900 font-medium">Aviso Prévio Indenizado</span>
                <span className="font-bold text-emerald-900">{formatCurrency(resultado.avisoPrevio)}</span>
              </div>
            )}

            {resultado.totalDescontos > 0 && (
              <div className="px-4 py-3 flex justify-between bg-rose-50/30 text-rose-700 font-medium">
                <span>Deduções Estimadas (INSS sobre saldo e 13º)</span>
                <span>- {formatCurrency(resultado.totalDescontos)}</span>
              </div>
            )}

            {resultado.multaFgts > 0 && (
              <div className="px-4 py-3 flex justify-between bg-amber-50/50 text-amber-950 font-semibold">
                <div>
                  <span>Multa Rescisória de FGTS (paga via guia GRRF)</span>
                  <span className="block text-xs font-normal text-amber-800">
                    Depositada diretamente na conta vinculada da Caixa Econômica
                  </span>
                </div>
                <span className="text-base text-amber-900">{formatCurrency(resultado.multaFgts)}</span>
              </div>
            )}
          </div>

          {/* Botões Grandes de Ação na Base (Padrão de Conclusão) */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleCopiar}
              className={`w-full sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl font-bold text-sm transition-all flex items-center justify-center gap-2 shadow-sm cursor-pointer ${
                copiado
                  ? "bg-emerald-700 text-white"
                  : "bg-slate-900 hover:bg-slate-800 text-white"
              }`}
            >
              {copiado ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  Demonstrativo Copiado!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copiar Demonstrativo
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleImprimir}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-semibold text-sm transition-all flex items-center justify-center gap-2 shadow-2xs cursor-pointer"
            >
              <Printer className="w-4 h-4 text-slate-600" />
              <span>Imprimir / Salvar PDF</span>
            </button>
          </div>

          {/* Aviso de Transparência E-E-A-T */}
          <div className="flex items-start gap-2.5 pt-2 text-xs text-slate-500 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
            <p>
              Simulação informativa baseada na legislação trabalhista brasileira (CLT). Não substitui a homologação oficial do sindicato da categoria nem o extrato oficial de rescisão gerado pelo departamento pessoal do empregador.
            </p>
          </div>

          <ToolNextStepsCard toolSlug="calculadora-rescisao-clt" />

          <ToolSharePrompt
            toolSlug="calculadora-rescisao-clt"
            toolName="Calculadora de Rescisão Trabalhista CLT"
            visible={true}
            headline="Simulação pronta! Compartilhe com quem precisa conferir a rescisão"
            description="Ajude um colega a calcular aviso prévio, férias, 13º e multa do FGTS gratuitamente."
          />
        </div>
      )}
    </div>
  );
}
