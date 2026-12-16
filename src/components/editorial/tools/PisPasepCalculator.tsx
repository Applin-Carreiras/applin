"use client";

import { useMemo, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Copy,
  RotateCcw,
  XCircle,
} from "lucide-react";
import {
  PIS_PASEP_2027_CONFIG,
  avaliarPisPasep,
  type TipoEmpregadorPis,
} from "@/lib/editorial/pisPasep";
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

const CHIPS_MESES = [
  { meses: 0, label: "0 (menos de 30d)" },
  { meses: 3, label: "3 meses" },
  { meses: 6, label: "6 meses" },
  { meses: 9, label: "9 meses" },
  { meses: 12, label: "12 meses (integral)" },
] as const;

const CHIPS_SALARIO = [
  { valor: 1621, label: "Salário Mínimo (R$ 1.621)" },
  { valor: 2000, label: "R$ 2.000" },
  { valor: 2500, label: "R$ 2.500" },
  { valor: 3200, label: "Acima do teto (R$ 3.200)" },
] as const;

export default function PisPasepCalculator() {
  const [mesesTrabalhados, setMesesTrabalhados] = useState<number>(12);
  const [mediaSalarial, setMediaSalarial] = useState<number>(1621);
  const [mediaSalarialInput, setMediaSalarialInput] = useState<string>("1.621,00");
  const [tempoCadastro, setTempoCadastro] = useState<"sim" | "nao">("sim");
  const [tipoEmpregador, setTipoEmpregador] = useState<TipoEmpregadorPis>("privada");
  const [mesNascimento, setMesNascimento] = useState<number>(1);
  const [copiado, setCopiado] = useState<boolean>(false);

  const resultado = useMemo(
    () =>
      avaliarPisPasep({
        mesesTrabalhados,
        mediaSalarial,
        tempoCadastroCincoAnosOuMais: tempoCadastro === "sim",
        tipoEmpregador,
        mesNascimento,
      }),
    [mesesTrabalhados, mediaSalarial, tempoCadastro, tipoEmpregador, mesNascimento],
  );

  const markSimulationInteraction = useToolCompletionAfterInteraction(
    "calculadora-pis-pasep",
    "simulate",
    mediaSalarial > 0,
  );

  const handleSalarioChange = (raw: string) => {
    const parsed = parseMaskedDigits(raw);
    setMediaSalarial(parsed);
    setMediaSalarialInput(formatInputMask(parsed));
  };

  const handleChipSalario = (valor: number) => {
    markSimulationInteraction();
    setMediaSalarial(valor);
    setMediaSalarialInput(formatInputMask(valor));
  };

  const handleLimpar = () => {
    setMesesTrabalhados(12);
    setMediaSalarial(1621);
    setMediaSalarialInput("1.621,00");
    setTempoCadastro("sim");
    setTipoEmpregador("privada");
    setMesNascimento(1);
    setCopiado(false);
  };

  const handleCopiarResumo = async () => {
    const linhas = [
      "📅 *Simulação PIS/PASEP 2027 (Applin Carreiras)*",
      `• Status: ${resultado.elegivel ? "Elegível nos critérios básicos" : "Não elegível"}`,
      `• Meses trabalhados: ${resultado.mesesConsiderados}/12 | Média salarial: ${formatBRL(mediaSalarial)}`,
      `• Valor estimado: *${formatBRL(resultado.valorAbono)}*`,
      `• Liberação prevista (${resultado.calendario.nomeMes}): *${resultado.calendario.dataLiberacao}* (${resultado.programa} - ${resultado.banco})`,
      "",
      "Simule grátis sem CPF em: https://applin.com.br/ferramentas/calculadora-pis-pasep",
    ];
    try {
      await navigator.clipboard.writeText(linhas.join("\n"));
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback silencioso caso o navegador bloqueie clipboard
    }
  };

  return (
    <div className="space-y-7" onChangeCapture={markSimulationInteraction}>
      {/* Cabeçalho interno do simulador */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-slate-100">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0A2540] text-white shrink-0">
            <CalendarCheck2 className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-[#0A2540]">Simulação instantânea sem CPF</p>
            <p className="text-xs text-slate-600">
              100% gratuito • Ano-base {PIS_PASEP_2027_CONFIG.anoBase} • Base Salário Mínimo{" "}
              {formatBRL(PIS_PASEP_2027_CONFIG.salarioMinimoVigente)}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={handleLimpar}
          className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-[#0A2540] px-3 py-2 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Redefinir</span>
        </button>
      </div>

      {/* Formulário */}
      <div className="space-y-6">
        {/* 1. Meses trabalhados */}
        <div>
          <div className="flex items-center justify-between gap-2 mb-1">
            <label htmlFor="pis-meses-trabalhados" className="block text-sm font-bold text-[#0A2540]">
              1. Meses trabalhados com carteira assinada no ano-base ({PIS_PASEP_2027_CONFIG.anoBase})
            </label>
            <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#0A2540] text-white shrink-0">
              {mesesTrabalhados === 0
                ? "0 meses (< 30 dias)"
                : `${mesesTrabalhados} ${mesesTrabalhados === 1 ? "mês" : "meses"}`}
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-3">
            Cada mês com 15 dias ou mais trabalhados conta como 1 mês cheio na regra do abono.
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                markSimulationInteraction();
                setMesesTrabalhados((prev) => Math.max(0, prev - 1));
              }}
              aria-label="Diminuir 1 mês"
              className="h-11 w-11 rounded-xl border border-slate-300 bg-white font-bold text-[#0A2540] hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              −
            </button>
            <input
              id="pis-meses-trabalhados"
              type="range"
              min={0}
              max={12}
              step={1}
              value={mesesTrabalhados}
              onChange={(e) => setMesesTrabalhados(Number(e.target.value))}
              className="w-full accent-[#0A2540] cursor-pointer"
            />
            <button
              type="button"
              onClick={() => {
                markSimulationInteraction();
                setMesesTrabalhados((prev) => Math.min(12, prev + 1));
              }}
              aria-label="Aumentar 1 mês"
              className="h-11 w-11 rounded-xl border border-slate-300 bg-white font-bold text-[#0A2540] hover:bg-slate-100 shrink-0 cursor-pointer"
            >
              +
            </button>
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {CHIPS_MESES.map((chip) => {
              const ativo = mesesTrabalhados === chip.meses;
              return (
                <button
                  key={chip.meses}
                  type="button"
                  onClick={() => setMesesTrabalhados(chip.meses)}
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

        {/* 2. Média salarial */}
        <div>
          <label htmlFor="pis-media-salarial" className="block text-sm font-bold text-[#0A2540] mb-1">
            2. Média salarial mensal no ano-base (R$)
          </label>
          <p className="text-xs text-slate-600 mb-2.5">
            Soma dos salários brutos recebidos no ano-base dividida pelos meses trabalhados (teto de
            elegibilidade: {formatBRL(PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal)}).
          </p>
          <div className="relative">
            <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4 text-base font-bold text-slate-500">
              R$
            </span>
            <input
              id="pis-media-salarial"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={mediaSalarialInput}
              onChange={(e) => handleSalarioChange(e.target.value)}
              placeholder="0,00"
              className="w-full rounded-xl border border-slate-300 bg-white pl-12 pr-4 py-3 text-lg font-bold text-slate-900 placeholder:text-slate-400 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          <div className="mt-2.5 flex flex-wrap gap-2">
            {CHIPS_SALARIO.map((chip) => {
              const ativo = mediaSalarial === chip.valor;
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

        {/* 3, 4 e 5 */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="pis-tempo-cadastro" className="block text-sm font-bold text-[#0A2540] mb-1.5">
              3. Cadastro PIS/PASEP
            </label>
            <select
              id="pis-tempo-cadastro"
              value={tempoCadastro}
              onChange={(e) => setTempoCadastro(e.target.value as "sim" | "nao")}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="sim">5 anos ou mais</option>
              <option value="nao">Menos de 5 anos</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-600">Conta desde o 1º emprego registrado.</p>
          </div>

          <div>
            <label htmlFor="pis-tipo-empregador" className="block text-sm font-bold text-[#0A2540] mb-1.5">
              4. Tipo de empregador
            </label>
            <select
              id="pis-tipo-empregador"
              value={tipoEmpregador}
              onChange={(e) => setTipoEmpregador(e.target.value as TipoEmpregadorPis)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="privada">Empresa privada (CLT → PIS)</option>
              <option value="publico">Órgão público (Servidor → PASEP)</option>
              <option value="domestico_pf">Doméstico / Pessoa Física (CPF)</option>
            </select>
            <p className="mt-1 text-[11px] text-slate-600">Define Caixa (PIS) ou BB (PASEP).</p>
          </div>

          <div>
            <label htmlFor="pis-mes-nascimento" className="block text-sm font-bold text-[#0A2540] mb-1.5">
              5. Mês de nascimento
            </label>
            <select
              id="pis-mes-nascimento"
              value={mesNascimento}
              onChange={(e) => setMesNascimento(Number(e.target.value))}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-3 text-sm font-semibold text-slate-900 focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20"
            >
              {PIS_PASEP_2027_CONFIG.calendarioPorNascimento.map((item) => (
                <option key={item.mes} value={item.mes}>
                  {item.nomeMes}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-600">Define a data prevista de liberação 2027.</p>
          </div>
        </div>
      </div>

      {/* Card de Resultado ao Vivo */}
      <div
        aria-live="polite"
        className="rounded-2xl border border-slate-200 bg-slate-50 p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-200/80">
          {resultado.elegivel ? (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-emerald-100 text-emerald-900 px-3 py-1 text-xs font-bold">
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Elegível nos critérios básicos</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 self-start rounded-full bg-rose-100 text-[#BA2221] px-3 py-1 text-xs font-bold">
              <AlertTriangle className="w-4 h-4" aria-hidden="true" />
              <span>Não elegível — veja o motivo abaixo</span>
            </span>
          )}
          <span className="text-xs font-semibold text-slate-600">
            Modalidade: {resultado.programa} • Pagamento via {resultado.banco}
          </span>
        </div>

        {/* 3 Cards principais */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">Valor Estimado 2027</p>
            <p className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-tight text-[#0A2540]">
              {formatBRL(resultado.valorAbono)}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              {resultado.elegivel
                ? `${resultado.mesesConsiderados}/12 avos do salário mínimo`
                : "0/12 avos (requisito pendente)"}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">Quando recebe (previsto)</p>
            <p className="mt-1 text-lg font-bold text-emerald-800">
              {resultado.calendario.dataLiberacao}
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Saque até {PIS_PASEP_2027_CONFIG.prazoFinalSaque}
            </p>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-600">Onde saca</p>
            <p className="mt-1 text-base font-bold text-[#0A2540]">{resultado.banco}</p>
            <p className="mt-1 text-xs text-slate-600">{resultado.canal}</p>
          </div>
        </div>

        {/* Frase Direta */}
        <div
          className={`rounded-xl border p-4 text-sm text-slate-900 ${
            resultado.elegivel
              ? "bg-emerald-50/80 border-emerald-200"
              : "bg-rose-50/80 border-rose-200"
          }`}
        >
          <p className="font-bold">{resultado.fraseDireta}</p>
          <p className="mt-1 text-xs text-slate-700">
            Esta simulação usa as regras públicas do MTE/CODEFAT. Confirme seus dados enviados pelo
            empregador no aplicativo Carteira de Trabalho Digital.
          </p>
        </div>

        {/* Checklist dos 4 requisitos */}
        <div className="rounded-xl bg-white border border-slate-200 p-4 space-y-2.5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Checklist dos 4 requisitos oficiais (Lei nº 7.998/1990)
          </p>
          <ul className="space-y-2 text-xs sm:text-sm text-slate-700">
            {resultado.checklist.map((item) => (
              <li key={item.id} className="flex items-start gap-2">
                {item.ok ? (
                  <CheckCircle2
                    className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                ) : (
                  <XCircle className="w-4 h-4 text-[#BA2221] shrink-0 mt-0.5" aria-hidden="true" />
                )}
                <span className={item.ok ? "text-slate-700" : "font-semibold text-[#BA2221]"}>
                  {item.texto}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Botão Copiar Resumo */}
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleCopiarResumo}
            className="w-full sm:w-auto inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-5 py-3 text-sm font-bold text-white hover:bg-[#061526] transition-colors cursor-pointer"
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
        </div>
      </div>

      <ToolSharePrompt
        toolSlug="calculadora-pis-pasep"
        toolName="Calculadora de PIS/PASEP 2027"
        visible={true}
      />

      <ToolNextStepsCard toolSlug="calculadora-pis-pasep" />
    </div>
  );
}
