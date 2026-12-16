"use client";

import { useMemo, useState } from "react";
import {
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Info,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  DIVISORES_ORDER,
  JORNADAS_CLT,
  simularEscala6x1,
  type DivisorJornadaClt,
} from "@/lib/editorial/escala6x1";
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

const CHIPS_SALARIO = [
  { valor: 1621, label: "Salário Mínimo (R$ 1.621)" },
  { valor: 2000, label: "R$ 2.000" },
  { valor: 2500, label: "R$ 2.500" },
  { valor: 3500, label: "R$ 3.500" },
] as const;

export default function Escala6x1Simulator() {
  const [salarioBruto, setSalarioBruto] = useState<number>(1621);
  const [salarioInput, setSalarioInput] = useState<string>("1.621,00");
  const [divisorAtual, setDivisorAtual] = useState<DivisorJornadaClt>(220);
  const [divisorComparacao, setDivisorComparacao] = useState<DivisorJornadaClt>(200);

  const [mostrarAdicionais, setMostrarAdicionais] = useState<boolean>(false);
  const [he50, setHe50] = useState<number>(0);
  const [he100, setHe100] = useState<number>(0);
  const [horasNoturnas, setHorasNoturnas] = useState<number>(0);
  const [diasUteis, setDiasUteis] = useState<number>(25);
  const [domingosFeriados, setDomingosFeriados] = useState<number>(5);

  const [mostrarMemoria, setMostrarMemoria] = useState<boolean>(false);
  const [copiado, setCopiado] = useState<boolean>(false);

  const resultado = useMemo(
    () =>
      simularEscala6x1({
        salarioBruto,
        divisorAtual,
        divisorComparacao,
        horasExtras50: he50,
        horasExtras100: he100,
        horasNoturnas,
        diasUteis,
        domingosFeriados,
      }),
    [
      salarioBruto,
      divisorAtual,
      divisorComparacao,
      he50,
      he100,
      horasNoturnas,
      diasUteis,
      domingosFeriados,
    ],
  );

  const markSimulationInteraction = useToolCompletionAfterInteraction(
    "simulador-escala-6x1",
    "simulate",
    salarioBruto > 0,
  );

  const handleSalarioChange = (raw: string) => {
    const parsed = parseMaskedDigits(raw);
    setSalarioBruto(parsed);
    setSalarioInput(formatInputMask(parsed));
  };

  const handleChipSalario = (valor: number) => {
    markSimulationInteraction();
    setSalarioBruto(valor);
    setSalarioInput(formatInputMask(valor));
  };

  const handleLimpar = () => {
    setSalarioBruto(0);
    setSalarioInput("");
    setDivisorAtual(220);
    setDivisorComparacao(200);
    setHe50(0);
    setHe100(0);
    setHorasNoturnas(0);
    setDiasUteis(25);
    setDomingosFeriados(5);
    setCopiado(false);
  };

  const handleCopiarResumo = async () => {
    if (salarioBruto <= 0) return;

    const linhas = [
      "📊 *Simulação Escala 6x1 e Valor da Hora (Applin Carreiras)*",
      `• Salário bruto base: ${formatBRL(salarioBruto)}`,
      `• Jornada atual: ${resultado.jornadaAtual.labelCurto}`,
      `• Valor da hora normal: *${formatBRL(resultado.horaNormal)}*`,
      `• Hora extra 50%: *${formatBRL(resultado.horaExtra50)}*`,
      `• Hora extra 100%: *${formatBRL(resultado.horaExtra100)}*`,
    ];

    if (divisorAtual !== divisorComparacao) {
      const sinal = resultado.ganhoPercentual >= 0 ? "+" : "";
      linhas.push(
        `• Comparativo (${resultado.jornadaComparacao.labelCurto}): ${formatBRL(resultado.horaComparacao)}/h (${sinal}${resultado.ganhoPercentual.toFixed(1).replace(".", ",")}%)`,
      );
    }

    if (resultado.totalAdicionais > 0) {
      linhas.push(`• Extras + Adic. Noturno + DSR estimado: +${formatBRL(resultado.totalAdicionais)}`);
      linhas.push(`• Total bruto estimado no mês: *${formatBRL(resultado.totalBruto)}*`);
    }

    linhas.push("", "Simule grátis em: https://applin.com.br/ferramentas/simulador-escala-6x1");

    try {
      await navigator.clipboard.writeText(linhas.join("\n"));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback silencioso
    }
  };

  const sinalGanho = resultado.ganhoPercentual >= 0 ? "+" : "";

  return (
    <div className="space-y-7" onChangeCapture={markSimulationInteraction}>
      {/* Cabeçalho interno */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2540] text-white shrink-0">
            <Clock className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0A2540]">Cálculo instantâneo CLT</p>
            <p className="text-xs text-slate-600">
              100% gratuito • Sem cadastro • Direto no navegador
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

      {/* Entradas */}
      <div className="space-y-6">
        {/* 1. Salário bruto */}
        <div>
          <label htmlFor="escala-salario-input" className="block text-sm font-bold text-[#0A2540] mb-1">
            1. Qual é o seu salário bruto mensal?
          </label>
          <p className="text-xs text-slate-600 mb-2.5">
            Informe o valor registrado em carteira (antes dos descontos de INSS/VT).
          </p>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-base font-bold text-slate-500">
              R$
            </span>
            <input
              id="escala-salario-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={salarioInput}
              onChange={(e) => handleSalarioChange(e.target.value)}
              placeholder="0,00"
              className="w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 py-3.5 text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {CHIPS_SALARIO.map((chip) => {
              const ativo = salarioBruto === chip.valor;
              return (
                <button
                  key={chip.valor}
                  type="button"
                  onClick={() => handleChipSalario(chip.valor)}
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

        {/* 2. Jornadas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="escala-divisor-atual" className="block text-sm font-bold text-[#0A2540] mb-1.5">
              2. Sua jornada atual
            </label>
            <select
              id="escala-divisor-atual"
              value={divisorAtual}
              onChange={(e) => setDivisorAtual(Number(e.target.value) as DivisorJornadaClt)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              {DIVISORES_ORDER.map((div) => (
                <option key={div} value={div}>
                  {JORNADAS_CLT[div].labelSelect}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-600">{resultado.jornadaAtual.descricao}</p>
          </div>

          <div>
            <label
              htmlFor="escala-divisor-comparacao"
              className="block text-sm font-bold text-[#0A2540] mb-1.5"
            >
              3. Comparar com cenário
            </label>
            <select
              id="escala-divisor-comparacao"
              value={divisorComparacao}
              onChange={(e) => setDivisorComparacao(Number(e.target.value) as DivisorJornadaClt)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              {DIVISORES_ORDER.map((div) => (
                <option key={div} value={div}>
                  {JORNADAS_CLT[div].labelSelect}
                </option>
              ))}
            </select>
            <p className="mt-1 text-xs text-slate-600">
              Veja quanto passa a valer sua hora mantendo o mesmo salário.
            </p>
          </div>
        </div>

        {/* 3. Adicionais opcionais */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/70">
          <button
            type="button"
            onClick={() => setMostrarAdicionais((prev) => !prev)}
            aria-expanded={mostrarAdicionais}
            className="w-full min-h-[48px] flex items-center justify-between px-4 py-3 text-left cursor-pointer"
          >
            <span className="inline-flex items-center gap-2 text-sm font-bold text-[#0A2540]">
              <Clock className="w-4 h-4 text-[#BA2221]" aria-hidden="true" />
              <span>Simular horas extras, adicional noturno e DSR</span>
              <span className="text-xs font-medium text-slate-500">(opcional)</span>
            </span>
            {mostrarAdicionais ? (
              <ChevronUp className="w-4 h-4 text-slate-600" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-600" aria-hidden="true" />
            )}
          </button>

          {mostrarAdicionais ? (
            <div className="px-4 pb-4 pt-3 border-t border-slate-200/80 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="escala-he-50" className="block text-xs font-bold text-slate-800 mb-1">
                    Horas Extras 50% (mês)
                  </label>
                  <input
                    id="escala-he-50"
                    type="number"
                    min={0}
                    max={120}
                    step={0.5}
                    value={he50}
                    onChange={(e) => setHe50(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Dias úteis e sábados
                  </span>
                </div>

                <div>
                  <label htmlFor="escala-he-100" className="block text-xs font-bold text-slate-800 mb-1">
                    Horas Extras 100% (mês)
                  </label>
                  <input
                    id="escala-he-100"
                    type="number"
                    min={0}
                    max={120}
                    step={0.5}
                    value={he100}
                    onChange={(e) => setHe100(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Domingos e feriados sem folga
                  </span>
                </div>

                <div>
                  <label htmlFor="escala-noturno" className="block text-xs font-bold text-slate-800 mb-1">
                    Horas Noturnas (22h–5h)
                  </label>
                  <input
                    id="escala-noturno"
                    type="number"
                    min={0}
                    max={220}
                    step={0.5}
                    value={horasNoturnas}
                    onChange={(e) => setHorasNoturnas(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                  <span className="block mt-1 text-[11px] text-slate-600">
                    Adicional 20% + hora reduzida (52m30s)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2 border-t border-slate-200/70">
                <div>
                  <label htmlFor="escala-dias-uteis" className="block text-xs font-bold text-slate-800 mb-1">
                    Dias úteis no mês (DSR)
                  </label>
                  <input
                    id="escala-dias-uteis"
                    type="number"
                    min={1}
                    max={31}
                    value={diasUteis}
                    onChange={(e) => setDiasUteis(Math.max(1, Number(e.target.value) || 25))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="escala-domingos" className="block text-xs font-bold text-slate-800 mb-1">
                    Domingos e feriados (DSR)
                  </label>
                  <input
                    id="escala-domingos"
                    type="number"
                    min={0}
                    max={15}
                    value={domingosFeriados}
                    onChange={(e) => setDomingosFeriados(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-[#0A2540] focus:outline-none"
                  />
                </div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Card de Resultado ao Vivo */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">
              Valor da sua Hora Normal ({resultado.jornadaAtual.labelCurto})
            </p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A2540]">
              {formatBRL(resultado.horaNormal)}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Divisor {divisorAtual}h aplicado sobre o salário bruto
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">Valor da Hora Extra (50%)</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-emerald-700">
              {formatBRL(resultado.horaExtra50)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Hora Extra 100% (dom/feriado):{" "}
              <strong className="font-bold text-[#0A2540]">
                {formatBRL(resultado.horaExtra100)}
              </strong>
            </p>
          </div>
        </div>

        {/* Comparativo Direto */}
        {salarioBruto > 0 && divisorAtual !== divisorComparacao ? (
          <div className="rounded-xl bg-emerald-50/80 border border-emerald-200 p-4">
            <p className="text-sm font-bold text-[#0A2540] inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-emerald-700" aria-hidden="true" />
              <span>
                Se a jornada mudar de {resultado.jornadaAtual.horasSemanais}h para{" "}
                {resultado.jornadaComparacao.horasSemanais}h:
              </span>
            </p>
            <p className="mt-1.5 text-sm text-slate-700 flex flex-wrap items-center gap-1.5">
              <span>Sua hora passa de</span>
              <strong className="font-bold text-[#0A2540]">
                {formatBRL(resultado.horaNormal)}
              </strong>
              <span>→</span>
              <strong className="font-extrabold text-emerald-800">
                {formatBRL(resultado.horaComparacao)}
              </strong>
              <span className="inline-flex items-center rounded-full bg-emerald-700 text-white text-xs font-bold px-2.5 py-0.5">
                {sinalGanho}
                {resultado.ganhoPercentual.toFixed(1).replace(".", ",")}% por hora
              </span>
            </p>
          </div>
        ) : null}

        {/* Resumo de Adicionais */}
        {resultado.totalAdicionais > 0 ? (
          <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Salário base mensal</span>
              <span className="font-semibold text-[#0A2540]">{formatBRL(salarioBruto)}</span>
            </div>
            {resultado.totalHe50 > 0 ? (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Horas extras 50% ({he50}h)</span>
                <span className="font-semibold text-emerald-700">
                  +{formatBRL(resultado.totalHe50)}
                </span>
              </div>
            ) : null}
            {resultado.totalHe100 > 0 ? (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">Horas extras 100% ({he100}h)</span>
                <span className="font-semibold text-emerald-700">
                  +{formatBRL(resultado.totalHe100)}
                </span>
              </div>
            ) : null}
            {resultado.totalNoturno > 0 ? (
              <div className="flex items-center justify-between">
                <span className="text-slate-600">
                  Adicional noturno + hora reduzida ({horasNoturnas}h)
                </span>
                <span className="font-semibold text-emerald-700">
                  +{formatBRL(resultado.totalNoturno)}
                </span>
              </div>
            ) : null}
            {resultado.dsr > 0 ? (
              <div className="pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-slate-700 font-semibold">
                    Reflexo estimado no DSR ({resultado.domingosFeriados} repousos /{" "}
                    {resultado.diasUteis} úteis)
                  </span>
                  <span className="font-semibold text-emerald-700">
                    +{formatBRL(resultado.dsr)}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-0.5">
                  Horas extras feitas na semana também aumentam o valor pago pelo seu dia de folga
                  (DSR).
                </p>
              </div>
            ) : null}
            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between">
              <span className="font-bold text-[#0A2540]">Total bruto estimado no mês</span>
              <span className="text-lg font-extrabold text-[#0A2540]">
                {formatBRL(resultado.totalBruto)}
              </span>
            </div>
          </div>
        ) : null}

        {/* Ações */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
          <button
            type="button"
            disabled={salarioBruto <= 0}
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
                : "Ver memória de cálculo (holerite)"}
            </span>
          </button>
        </div>

        {/* Memória de cálculo */}
        {mostrarMemoria ? (
          <div className="rounded-xl bg-white border border-slate-200 p-4 text-xs text-slate-700 space-y-2 leading-relaxed">
            <p className="font-bold text-[#0A2540]">Como conferimos cada valor no holerite:</p>
            <ul className="list-disc pl-4 space-y-1.5">
              <li>
                <strong>Hora normal:</strong> {formatBRL(salarioBruto)} ÷ {divisorAtual} ={" "}
                <strong>{formatBRL(resultado.horaNormal)}</strong>.
              </li>
              <li>
                <strong>Hora extra 50%:</strong> {formatBRL(resultado.horaNormal)} × 1,5 ={" "}
                <strong>{formatBRL(resultado.horaExtra50)}</strong>.
              </li>
              <li>
                <strong>Hora extra 100%:</strong> {formatBRL(resultado.horaNormal)} × 2,0 ={" "}
                <strong>{formatBRL(resultado.horaExtra100)}</strong>.
              </li>
              <li>
                <strong>Hora noturna (22h às 5h):</strong> {formatBRL(resultado.horaNormal)} × 1,20
                × (60 ÷ 52,5) = <strong>{formatBRL(resultado.horaNoturnaTotal)}</strong>/h
                (acréscimo líquido de {formatBRL(resultado.adicionalNoturnoUnitario)}/h).
              </li>
              <li>
                <strong>Estimativa de DSR:</strong> soma dos adicionais ÷ {resultado.diasUteis} dias
                úteis × {resultado.domingosFeriados} domingos/feriados.
              </li>
            </ul>
          </div>
        ) : null}
      </div>

      <ToolSharePrompt
        toolSlug="simulador-escala-6x1"
        toolName="Simulador de Escala 6x1 e Valor da Hora Extra"
        visible={true}
      />

      <ToolNextStepsCard toolSlug="simulador-escala-6x1" />
    </div>
  );
}
