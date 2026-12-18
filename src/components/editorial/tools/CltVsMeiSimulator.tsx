"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Info,
  RotateCcw,
  Scale,
  SlidersHorizontal,
} from "lucide-react";
import {
  CLT_VS_MEI_CONFIG,
  DAS_POR_ATIVIDADE,
  simularCltVsMei,
  type AtividadeMei,
} from "@/lib/editorial/cltVsMei";
import ToolNextStepsCard from "./ToolNextStepsCard";
import { useToolCompletionAfterInteraction } from "./useToolCompletionAfterInteraction";
import ToolSharePrompt from "./ToolSharePrompt";

function formatBRL(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(valor) ? valor : 0);
}

function formatInputMask(valor: number): string {
  if (!valor || valor <= 0) return "";
  return valor.toLocaleString("pt-BR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function parseMaskedDigits(raw: string): number {
  const digits = raw.replace(/\D/g, "");
  return digits ? Number(digits) / 100 : 0;
}

const CHIPS_CLT = [
  { valor: 1621, label: "Salário Mínimo (R$ 1.621)" },
  { valor: 2000, label: "R$ 2.000" },
  { valor: 3000, label: "R$ 3.000" },
  { valor: 5000, label: "R$ 5.000" },
] as const;

export default function CltVsMeiSimulator() {
  const [salarioClt, setSalarioClt] = useState<number>(3000);
  const [salarioCltInput, setSalarioCltInput] = useState<string>("3.000,00");
  const [mesmoValorMei, setMesmoValorMei] = useState<boolean>(true);
  const [propostaMeiCustom, setPropostaMeiCustom] = useState<number>(3000);
  const [propostaMeiInput, setPropostaMeiInput] = useState<string>("3.000,00");
  const [atividadeMei, setAtividadeMei] = useState<AtividadeMei>("servicos");

  const [mostrarOpcoes, setMostrarOpcoes] = useState<boolean>(false);
  const [vaVrClt, setVaVrClt] = useState<number>(0);
  const [vaVrInput, setVaVrInput] = useState<string>("0,00");
  const [outrosBeneficiosClt, setOutrosBeneficiosClt] = useState<number>(0);
  const [outrosBeneficiosInput, setOutrosBeneficiosInput] = useState<string>("0,00");
  const [custosMei, setCustosMei] = useState<number>(0);
  const [custosMeiInput, setCustosMeiInput] = useState<string>("0,00");
  const [considerarFgts, setConsiderarFgts] = useState<boolean>(true);

  const [mostrarMemoria, setMostrarMemoria] = useState<boolean>(false);
  const [copiado, setCopiado] = useState<boolean>(false);

  const propostaMeiEfetiva = mesmoValorMei ? salarioClt : propostaMeiCustom;

  const resultado = useMemo(
    () =>
      simularCltVsMei({
        salarioClt,
        propostaMei: propostaMeiEfetiva,
        atividadeMei,
        vaVrClt,
        outrosBeneficiosClt,
        custosMei,
        considerarFgts,
      }),
    [
      salarioClt,
      propostaMeiEfetiva,
      atividadeMei,
      vaVrClt,
      outrosBeneficiosClt,
      custosMei,
      considerarFgts,
    ],
  );

  const markSimulationInteraction = useToolCompletionAfterInteraction(
    "simulador-clt-x-mei",
    "simulate",
    salarioClt > 0 && propostaMeiEfetiva > 0,
  );

  const handleSalarioCltChange = (raw: string) => {
    const parsed = parseMaskedDigits(raw);
    setSalarioClt(parsed);
    setSalarioCltInput(formatInputMask(parsed));
    if (mesmoValorMei) {
      setPropostaMeiCustom(parsed);
      setPropostaMeiInput(formatInputMask(parsed));
    }
  };

  const handleChipClt = (valor: number) => {
    markSimulationInteraction();
    setSalarioClt(valor);
    setSalarioCltInput(formatInputMask(valor));
    if (mesmoValorMei) {
      setPropostaMeiCustom(valor);
      setPropostaMeiInput(formatInputMask(valor));
    }
  };

  const handlePropostaMeiChange = (raw: string) => {
    const parsed = parseMaskedDigits(raw);
    setPropostaMeiCustom(parsed);
    setPropostaMeiInput(formatInputMask(parsed));
  };

  const handleLimpar = () => {
    setSalarioClt(0);
    setSalarioCltInput("");
    setMesmoValorMei(true);
    setPropostaMeiCustom(0);
    setPropostaMeiInput("");
    setAtividadeMei("servicos");
    setVaVrClt(0);
    setVaVrInput("0,00");
    setOutrosBeneficiosClt(0);
    setOutrosBeneficiosInput("0,00");
    setCustosMei(0);
    setCustosMeiInput("0,00");
    setConsiderarFgts(true);
    setCopiado(false);
  };

  const vereditoFrase = useMemo(() => {
    if (salarioClt <= 0 && propostaMeiEfetiva <= 0) {
      return "Informe um salário CLT ou proposta MEI acima para ver o comparativo.";
    }
    const parteMes =
      resultado.diffMensal >= 0
        ? `No mês, sobra ${formatBRL(resultado.diffMensal)} a mais no MEI`
        : `No mês, a CLT já entrega ${formatBRL(Math.abs(resultado.diffMensal))} a mais`;
    const parteAno =
      resultado.diffAnual >= 0
        ? `no ano todo, a CLT entrega ${formatBRL(resultado.diffAnual)} a mais.`
        : `no ano todo, o MEI acumula ${formatBRL(Math.abs(resultado.diffAnual))} a mais.`;
    return `${parteMes}; ${parteAno}`;
  }, [salarioClt, propostaMeiEfetiva, resultado.diffMensal, resultado.diffAnual]);

  const handleCopiarResumo = async () => {
    if (salarioClt <= 0 && propostaMeiEfetiva <= 0) return;
    const linhas = [
      "📊 *Comparativo CLT x MEI 2027 (Applin Carreiras)*",
      `• Salário Bruto CLT: ${formatBRL(salarioClt)} | Proposta MEI: ${formatBRL(propostaMeiEfetiva)}`,
      `• No Mês: CLT líquido ${formatBRL(resultado.liquidoMensalClt)} vs. MEI líquido ${formatBRL(resultado.liquidoMensalMei)}`,
      `• No Ano (12m): Pacote CLT ${formatBRL(resultado.pacoteAnualClt)} vs. MEI ${formatBRL(resultado.acumuladoAnualMei)}`,
      `• Mínimo para empatar como MEI: *${formatBRL(resultado.equilibrio12m)}/mês*`,
      "",
      "Simule grátis em: https://applin.com.br/ferramentas/simulador-clt-x-mei",
    ];
    try {
      await navigator.clipboard.writeText(linhas.join("\n"));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback silencioso
    }
  };

  const semValores = salarioClt <= 0 && propostaMeiEfetiva <= 0;

  return (
    <div className="space-y-7" onChangeCapture={markSimulationInteraction}>
      {/* Cabeçalho interno */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2540] text-white shrink-0">
            <Scale className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0A2540]">Comparativo ao vivo sem cadastro</p>
            <p className="text-xs text-slate-600">
              Parâmetros vigentes de 2026 (DAS 2026 e teto MEI de R$ 81 mil) até validação das tabelas de 2027 (LC 238/2026 condiciona R$ 110 mil à LOA) • INSS 2026 + Isenção IRPF até R$ 5.000 (Lei nº 15.270/2025)
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLimpar}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0A2540] px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Limpar</span>
        </button>
      </div>

      {/* Formulário */}
      <div className="space-y-6">
        {/* 1. Salário Bruto CLT */}
        <div>
          <label htmlFor="clt-mei-salario-clt" className="block text-sm font-bold text-[#0A2540] mb-1">
            1. Salário Bruto CLT (R$)
          </label>
          <p className="text-xs text-slate-600 mb-2.5">
            Valor registrado em carteira antes dos descontos.
          </p>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-base font-bold text-slate-500">
              R$
            </span>
            <input
              id="clt-mei-salario-clt"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={salarioCltInput}
              onChange={(e) => handleSalarioCltChange(e.target.value)}
              placeholder="0,00"
              className="w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 py-3.5 text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {CHIPS_CLT.map((chip) => {
              const ativo = salarioClt === chip.valor;
              return (
                <button
                  key={chip.valor}
                  type="button"
                  onClick={() => handleChipClt(chip.valor)}
                  className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                    ativo
                      ? "bg-[#0A2540] text-white border-[#0A2540]"
                      : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 2. Proposta MEI e Atividade */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <label htmlFor="clt-mei-proposta" className="block text-sm font-bold text-[#0A2540]">
                2. Proposta mensal como MEI
              </label>
              <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={mesmoValorMei}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setMesmoValorMei(checked);
                    if (checked) {
                      setPropostaMeiCustom(salarioClt);
                      setPropostaMeiInput(formatInputMask(salarioClt));
                    }
                  }}
                  className="rounded border-slate-300 accent-[#0A2540]"
                />
                <span>Mesmo valor CLT</span>
              </label>
            </div>
            <div className="relative">
              <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-sm font-bold text-slate-500">
                R$
              </span>
              <input
                id="clt-mei-proposta"
                type="text"
                inputMode="numeric"
                autoComplete="off"
                value={mesmoValorMei ? formatInputMask(salarioClt) : propostaMeiInput}
                disabled={mesmoValorMei}
                onChange={(e) => handlePropostaMeiChange(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl border border-slate-300 bg-white disabled:bg-slate-50 disabled:text-slate-600 pl-10 pr-3.5 py-3 text-base font-bold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
            <p className="mt-1 text-xs text-slate-600">
              Desmarque acima se a proposta MEI tiver valor maior.
            </p>
          </div>

          <div>
            <label htmlFor="clt-mei-atividade" className="block text-sm font-bold text-[#0A2540] mb-1.5">
              3. Atividade do MEI (DAS mensal)
            </label>
            <select
              id="clt-mei-atividade"
              value={atividadeMei}
              onChange={(e) => setAtividadeMei(e.target.value as AtividadeMei)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="servicos">
                Serviços (DAS {formatBRL(DAS_POR_ATIVIDADE.servicos.total)}/mês)
              </option>
              <option value="comercio">
                Comércio ou Indústria (DAS {formatBRL(DAS_POR_ATIVIDADE.comercio.total)}/mês)
              </option>
              <option value="ambos">
                Comércio e Serviços (DAS {formatBRL(DAS_POR_ATIVIDADE.ambos.total)}/mês)
              </option>
            </select>
            <p className="mt-1 text-xs text-slate-600">
              5% do Salário Mínimo (R$ 81,05 INSS) + ISS/ICMS.
            </p>
          </div>
        </div>

        {/* 4. Bloco recolhível opcional */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70">
          <button
            type="button"
            onClick={() => setMostrarOpcoes((prev) => !prev)}
            aria-expanded={mostrarOpcoes}
            className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0A2540]">
              <SlidersHorizontal className="w-4 h-4 text-[#BA2221]" aria-hidden="true" />
              <span>Ajustar VA/VR, custos mensais e FGTS</span>
              <span className="text-xs font-medium text-slate-500">(opcional)</span>
            </span>
            {mostrarOpcoes ? (
              <ChevronUp className="w-4 h-4 text-slate-600" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-600" aria-hidden="true" />
            )}
          </button>

          {mostrarOpcoes ? (
            <div className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="clt-mei-vavr" className="block text-xs font-bold text-slate-800 mb-1">
                    VA / VR líquido na CLT (R$/mês)
                  </label>
                  <input
                    id="clt-mei-vavr"
                    type="text"
                    inputMode="numeric"
                    value={vaVrInput}
                    onChange={(e) => {
                      const val = parseMaskedDigits(e.target.value);
                      setVaVrClt(val);
                      setVaVrInput(formatInputMask(val) || "0,00");
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Vale-alimentação/refeição
                  </span>
                </div>

                <div>
                  <label htmlFor="clt-mei-outros" className="block text-xs font-bold text-slate-800 mb-1">
                    Outros benefícios CLT (R$/mês)
                  </label>
                  <input
                    id="clt-mei-outros"
                    type="text"
                    inputMode="numeric"
                    value={outrosBeneficiosInput}
                    onChange={(e) => {
                      const val = parseMaskedDigits(e.target.value);
                      setOutrosBeneficiosClt(val);
                      setOutrosBeneficiosInput(formatInputMask(val) || "0,00");
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Ex.: plano de saúde pago
                  </span>
                </div>

                <div>
                  <label htmlFor="clt-mei-custos" className="block text-xs font-bold text-slate-800 mb-1">
                    Custos extras no MEI (R$/mês)
                  </label>
                  <input
                    id="clt-mei-custos"
                    type="text"
                    inputMode="numeric"
                    value={custosMeiInput}
                    onChange={(e) => {
                      const val = parseMaskedDigits(e.target.value);
                      setCustosMei(val);
                      setCustosMeiInput(formatInputMask(val) || "0,00");
                    }}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Ex.: contador, transporte, nota
                  </span>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200/70">
                <label className="inline-flex items-start gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={considerarFgts}
                    onChange={(e) => setConsiderarFgts(e.target.checked)}
                    className="mt-0.5 rounded border-slate-300 accent-[#0A2540]"
                  />
                  <span className="text-xs text-slate-700">
                    <strong>Incluir FGTS (8%/mês + 8% no 13º) no pacote anual da CLT</strong>
                    <span className="block text-slate-500">
                      Desmarque se quiser comparar apenas o dinheiro que cai livre na conta corrente.
                    </span>
                  </span>
                </label>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Alerta Teto MEI */}
      {resultado.excedeTetoMei ? (
        <div
          role="alert"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 flex items-start gap-2.5"
        >
          <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            <strong>Atenção ao limite do MEI:</strong> O faturamento anual simulado (
            <strong>{formatBRL(resultado.faturamentoAnualMei)}</strong>) ultrapassa o teto
            tradicional de <strong>{formatBRL(CLT_VS_MEI_CONFIG.tetoAnualMei)}/ano</strong> (média
            de R$ 6.750,00/mês), podendo exigir migração para Microempresa (ME / Simples Nacional).
          </p>
        </div>
      ) : null}

      {/* Card de Resultado ao Vivo */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-5"
      >
        {/* 1. Veredito */}
        <div className="rounded-xl bg-white border border-slate-200 p-4">
          <p className="text-xs font-bold uppercase tracking-wide text-[#BA2221]">Veredito direto</p>
          <p className="mt-1 text-base sm:text-lg font-bold text-[#0A2540] leading-snug">
            {vereditoFrase}
          </p>
          <p className="mt-1.5 text-xs text-slate-600">
            No mês isolado, o MEI parece maior porque não tem descontos de CLT — mas também não
            guarda 13º nem FGTS.
          </p>
        </div>

        {/* 2. Visão Mês vs Ano */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Visão 1 • No Mês Isolado
              </span>
              <p className="text-xs text-slate-600 mt-0.5">Dinheiro líquido que cai por mês</p>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">CLT líquido/mês:</span>
                  <strong className="text-[#0A2540] font-bold">
                    {formatBRL(resultado.liquidoMensalClt)}
                  </strong>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">MEI líquido/mês:</span>
                  <strong className="text-[#0A2540] font-bold">
                    {formatBRL(resultado.liquidoMensalMei)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Diferença mensal:</span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  resultado.diffMensal >= 0
                    ? "bg-sky-100 text-sky-900"
                    : "bg-emerald-100 text-emerald-900"
                }`}
              >
                {resultado.diffMensal >= 0
                  ? `+${formatBRL(resultado.diffMensal)} no MEI`
                  : `+${formatBRL(Math.abs(resultado.diffMensal))} na CLT`}
              </span>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4 flex flex-col justify-between">
            <div>
              <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                Visão 2 • No Ano Todo (12 meses)
              </span>
              <p className="text-xs text-slate-600 mt-0.5">
                {considerarFgts
                  ? "Inclui 13º, 1/3 férias e FGTS (8%)"
                  : "Inclui 13º e 1/3 férias (sem FGTS)"}
              </p>

              <div className="mt-3 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Pacote anual CLT:</span>
                  <strong className="text-[#0A2540] font-bold">
                    {formatBRL(resultado.pacoteAnualClt)}
                  </strong>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-600">Acumulado anual MEI:</span>
                  <strong className="text-[#0A2540] font-bold">
                    {formatBRL(resultado.acumuladoAnualMei)}
                  </strong>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">Saldo anual:</span>
              <span
                className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                  resultado.diffAnual >= 0
                    ? "bg-emerald-100 text-emerald-900"
                    : "bg-sky-100 text-sky-900"
                }`}
              >
                {resultado.diffAnual >= 0
                  ? `+${formatBRL(resultado.diffAnual)} na CLT`
                  : `+${formatBRL(Math.abs(resultado.diffAnual))} no MEI`}
              </span>
            </div>
          </div>
        </div>

        {/* 3. Ponto de Equilíbrio */}
        <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4 space-y-1.5">
          <p className="text-sm font-bold text-[#0A2540]">
            Ponto de equilíbrio: quanto cobrar como MEI para empatar?
          </p>
          <p className="text-sm text-slate-800">
            Para igualar o pacote anual desta vaga CLT, você precisaria faturar pelo menos{" "}
            <strong className="text-emerald-900 font-extrabold">
              {formatBRL(resultado.equilibrio12m)}/mês
            </strong>{" "}
            trabalhando os 12 meses (ou{" "}
            <strong className="text-emerald-900 font-bold">
              {formatBRL(resultado.equilibrio11m)}/mês
            </strong>{" "}
            se tirar 1 mês de descanso sem faturar).
          </p>
          <p className="text-xs text-slate-600">
            O DAS básico (5%) garante aposentadoria por idade de 1 salário mínimo no INSS, sem
            cobertura de Seguro-Desemprego.
          </p>
        </div>

        {/* Ações */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={semValores}
            onClick={handleCopiarResumo}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-4 py-3 text-sm font-bold text-white hover:bg-[#061526] disabled:opacity-40 transition-colors cursor-pointer"
          >
            {copiado ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Resumo copiado!</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copiar resumo (WhatsApp)</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => setMostrarMemoria((prev) => !prev)}
            aria-expanded={mostrarMemoria}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-[#0A2540] hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <Info className="w-4 h-4" aria-hidden="true" />
            <span>
              {mostrarMemoria
                ? "Ocultar memória de cálculo"
                : "Ver memória de cálculo (linha a linha)"}
            </span>
          </button>
        </div>

        {/* Memória de cálculo expansível */}
        {mostrarMemoria ? (
          <div className="rounded-xl bg-white border border-slate-200 p-4 text-xs text-slate-700 leading-relaxed">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-bold text-[#0A2540] mb-1.5">Detalhamento CLT</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    Salário bruto: <strong>{formatBRL(salarioClt)}</strong>
                  </li>
                  <li>
                    Desconto INSS (tabela 2026): <strong>-{formatBRL(resultado.inssMensal)}</strong>
                  </li>
                  <li>
                    Desconto IRPF (isento até R$ 5 mil):{" "}
                    <strong>-{formatBRL(resultado.irpfMensal)}</strong>
                  </li>
                  <li>
                    VA/VR + benefícios informados:{" "}
                    <strong>+{formatBRL(vaVrClt + outrosBeneficiosClt)}</strong>
                  </li>
                  <li>
                    Líquido mensal CLT: <strong>{formatBRL(resultado.liquidoMensalClt)}</strong>
                  </li>
                  <li>
                    13º líquido + 1/3 férias líquido:{" "}
                    <strong>
                      +{formatBRL(resultado.decimoTerceiroLiquido + resultado.tercoFeriasLiquido)}
                    </strong>
                  </li>
                  <li>
                    FGTS anual (8% × 13):{" "}
                    <strong>
                      {considerarFgts ? `+${formatBRL(resultado.fgtsAnual)}` : "Desconsiderado"}
                    </strong>
                  </li>
                </ul>
              </div>
              <div>
                <p className="font-bold text-[#0A2540] mb-1.5">Detalhamento MEI</p>
                <ul className="list-disc pl-4 space-y-1">
                  <li>
                    Faturamento mensal MEI: <strong>{formatBRL(propostaMeiEfetiva)}</strong>
                  </li>
                  <li>
                    DAS-MEI ({resultado.dasInfo.label}):{" "}
                    <strong>-{formatBRL(resultado.dasMensal)}</strong> (R$ 81,05 INSS +{" "}
                    {formatBRL(resultado.dasInfo.tributo)} tributo)
                  </li>
                  <li>
                    Custos mensais informados: <strong>-{formatBRL(custosMei)}</strong>
                  </li>
                  <li>
                    Líquido mensal MEI: <strong>{formatBRL(resultado.liquidoMensalMei)}</strong>
                  </li>
                  <li>
                    13º, férias remuneradas e FGTS: <strong>R$ 0,00</strong>
                  </li>
                  <li>
                    Acumulado em 12 meses:{" "}
                    <strong>{formatBRL(resultado.acumuladoAnualMei)}</strong>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        ) : null}
      </div>

      <ToolSharePrompt
        toolSlug="simulador-clt-x-mei"
        toolName="Simulador CLT x MEI 2027"
        visible={true}
      />

      <ToolNextStepsCard toolSlug="simulador-clt-x-mei" />
    </div>
  );
}
