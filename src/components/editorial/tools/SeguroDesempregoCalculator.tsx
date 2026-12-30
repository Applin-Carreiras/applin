"use client";

import { trackToolCompleted } from "@/lib/analytics/posthog";

import { useState, useRef } from "react";
import { Calculator, CheckCircle2, AlertTriangle, ShieldCheck, RotateCcw } from "lucide-react";
import { parseBrlCurrency } from "@/lib/editorial/currencyInput";
import {
  SEGURO_DESEMPREGO_TABLE,
  calcularSeguroDesemprego,
  getRegraElegibilidade,
  type SeguroDesempregoResult,
  type SolicitacaoNumero,
  type TipoDispensaSeguro,
} from "@/lib/editorial/seguroDesemprego";
import ToolNextStepsCard from "./ToolNextStepsCard";
import ToolSharePrompt from "./ToolSharePrompt";

function formatBRL(value: number): string {
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export default function SeguroDesempregoCalculator() {
  const [salarioInput, setSalarioInput] = useState("2.400,00");
  const [solicitacao, setSolicitacao] = useState<SolicitacaoNumero>(1);
  const [mesesElegibilidade, setMesesElegibilidade] = useState("14");
  const [mesesUltimos36, setMesesUltimos36] = useState("14");
  const [tipoDispensa, setTipoDispensa] = useState<TipoDispensaSeguro>("sem_justa_causa");
  const [resultado, setResultado] = useState<SeguroDesempregoResult | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isUsingExample, setIsUsingExample] = useState(true);

  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  const regraElegibilidade = getRegraElegibilidade(solicitacao);

  const handleLimparExemplo = () => {
    setSalarioInput("");
    setMesesElegibilidade("");
    setMesesUltimos36("");
    setResultado(null);
    setErrors({});
    setIsUsingExample(false);
    document.getElementById("seguro-salario-medio")?.focus();
  };

  const handleSelectSolicitacao = (num: SolicitacaoNumero) => {
    setSolicitacao(num);
    const novaRegra = getRegraElegibilidade(num);
    const atualJanela = parseInt(mesesElegibilidade, 10) || 0;
    if (atualJanela > novaRegra.janelaMeses) {
      setMesesElegibilidade(String(novaRegra.janelaMeses));
    }
  };

  const handleMesesElegibilidadeChange = (value: string) => {
    setIsUsingExample(false);
    setMesesElegibilidade(value);
    setErrors((prev) => {
      if (!prev.mesesElegibilidade) return prev;
      const next = { ...prev };
      delete next.mesesElegibilidade;
      return next;
    });
    const janelaNum = parseInt(value, 10);
    const total36Num = parseInt(mesesUltimos36, 10);
    if (!Number.isNaN(janelaNum) && (Number.isNaN(total36Num) || total36Num < janelaNum)) {
      setMesesUltimos36(String(Math.min(36, Math.max(0, janelaNum))));
    }
  };

  const handleCalcular = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};

    const parsedSalario = parseBrlCurrency(salarioInput, { allowZero: false });
    if (!parsedSalario.ok) {
      nextErrors.salario =
        parsedSalario.reason === "empty"
          ? "Informe a média dos seus 3 últimos salários brutos (ex.: 2.400,50)."
          : "Digite um valor em reais válido maior que zero (ex.: 2.400,50 ou 2400,50).";
    }

    const rawJanela = mesesElegibilidade.trim();
    const janelaParsed = rawJanela === "" ? NaN : Number(rawJanela);
    if (!Number.isInteger(janelaParsed) || janelaParsed < 0 || janelaParsed > regraElegibilidade.janelaMeses) {
      nextErrors.mesesElegibilidade = `Informe um número inteiro entre 0 e ${regraElegibilidade.janelaMeses} meses.`;
    }

    const rawTotal36 = mesesUltimos36.trim();
    const total36Parsed = rawTotal36 === "" ? NaN : Number(rawTotal36);
    if (!Number.isInteger(total36Parsed) || total36Parsed < 0 || total36Parsed > 36) {
      nextErrors.mesesUltimos36 = "Informe um número inteiro entre 0 e 36 meses.";
    } else if (Number.isInteger(janelaParsed) && total36Parsed < janelaParsed) {
      nextErrors.mesesUltimos36 = `O total nos últimos 36 meses não pode ser menor que os ${janelaParsed} meses informados acima.`;
    }

    if (Object.keys(nextErrors).length > 0 || !parsedSalario.ok) {
      setErrors(nextErrors);
      setResultado(null);
      setTimeout(() => {
        errorSummaryRef.current?.focus();
        errorSummaryRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 20);
      return;
    }

    setErrors({});
    const calc = calcularSeguroDesemprego({
      salarioMedio: parsedSalario.value,
      solicitacao,
      mesesElegibilidade: janelaParsed,
      mesesUltimos36: total36Parsed,
      tipoDispensa,
    });
    setResultado(calc);
    trackToolCompleted("calculadora-seguro-desemprego", "calculate", {
      elegivel: calc.elegivel,
      parcelas: calc.parcelas,
    });
    setTimeout(() => {
      resultHeadingRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      resultHeadingRef.current?.focus({ preventScroll: true });
    }, 60);
  };

  const errorEntries = Object.entries(errors);
  const fieldIdByKey: Record<string, string> = {
    salario: "seguro-salario-medio",
    mesesElegibilidade: "seguro-meses-elegibilidade",
    mesesUltimos36: "seguro-meses-trabalhados",
  };

  return (
    <div className="space-y-8">
      {isUsingExample && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700">
          <p className="m-0">
            Campos preenchidos com um <strong>exemplo fictício</strong> para você testar.
          </p>
          <button
            type="button"
            onClick={handleLimparExemplo}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#0A2540] hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-[#0A2540] cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>Limpar para usar meus dados</span>
          </button>
        </div>
      )}

      {errorEntries.length > 0 && (
        <div
          ref={errorSummaryRef}
          tabIndex={-1}
          role="alert"
          aria-labelledby="seguro-error-summary-title"
          className="rounded-xl border-2 border-[#BA2221] bg-red-50 p-4 sm:p-5 text-red-950 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#BA2221]"
        >
          <h2 id="seguro-error-summary-title" className="text-base sm:text-lg font-bold text-[#BA2221]">
            Corrija os dados abaixo antes de calcular
          </h2>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
            {errorEntries.map(([key, message]) => (
              <li key={key}>
                <a
                  href={`#${fieldIdByKey[key] ?? "seguro-salario-medio"}`}
                  className="font-semibold underline underline-offset-2 hover:text-[#BA2221]"
                >
                  {message}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}

      <form onSubmit={handleCalcular} noValidate className="space-y-6">
        {/* 1. Salário médio */}
        <div>
          <label
            htmlFor="seguro-salario-medio"
            className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2"
          >
            1. Qual foi a média dos seus 3 últimos salários brutos? (R$)
          </label>
          <input
            id="seguro-salario-medio"
            type="text"
            inputMode="decimal"
            value={salarioInput}
            onChange={(e) => {
              setIsUsingExample(false);
              setSalarioInput(e.target.value);
              if (errors.salario) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.salario;
                  return next;
                });
              }
            }}
            placeholder="Ex.: 2.400,50"
            aria-invalid={Boolean(errors.salario)}
            aria-describedby={errors.salario ? "seguro-salario-erro seguro-salario-ajuda" : "seguro-salario-ajuda"}
            className={`w-full min-h-[48px] rounded-xl border bg-white px-4 py-3 text-base text-slate-900 focus:outline-2 focus:outline-[#0A2540]/20 ${
              errors.salario ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
            }`}
            required
          />
          {errors.salario && (
            <p id="seguro-salario-erro" className="mt-1.5 text-sm font-semibold text-[#BA2221]">
              {errors.salario}
            </p>
          )}
          <p id="seguro-salario-ajuda" className="mt-1.5 text-xs text-slate-600">
            Some os 3 últimos salários brutos antes dos descontos e divida por 3. Aceita formato 2.400,50 ou 2400,50.
          </p>
        </div>

        {/* 2. Número da solicitação */}
        <div>
          <span className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2">
            2. Qual é a sua solicitação do Seguro-Desemprego?
          </span>
          <div className="grid grid-cols-3 gap-2.5">
            {([1, 2, 3] as const).map((num) => {
              const active = solicitacao === num;
              const label = num === 3 ? "3ª vez ou mais" : `${num}ª vez`;
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => handleSelectSolicitacao(num)}
                  aria-pressed={active}
                  className={`min-h-[48px] rounded-xl border px-3 py-2.5 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0A2540] text-white border-[#0A2540]"
                      : "bg-white text-slate-800 border-slate-300 hover:border-[#0A2540]"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 3. Meses trabalhados na janela de elegibilidade */}
        <div>
          <label
            htmlFor="seguro-meses-elegibilidade"
            className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2"
          >
            3. Quantos meses você trabalhou com carteira assinada {regraElegibilidade.descricaoJanela}?
          </label>
          <input
            id="seguro-meses-elegibilidade"
            type="number"
            min={0}
            max={regraElegibilidade.janelaMeses}
            value={mesesElegibilidade}
            onChange={(e) => handleMesesElegibilidadeChange(e.target.value)}
            aria-invalid={Boolean(errors.mesesElegibilidade)}
            aria-describedby={errors.mesesElegibilidade ? "seguro-eleg-erro seguro-eleg-ajuda" : "seguro-eleg-ajuda"}
            className={`w-full min-h-[48px] rounded-xl border bg-white px-4 py-3 text-base text-slate-900 focus:outline-2 focus:outline-[#0A2540]/20 ${
              errors.mesesElegibilidade ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
            }`}
            required
          />
          {errors.mesesElegibilidade && (
            <p id="seguro-eleg-erro" className="mt-1.5 text-sm font-semibold text-[#BA2221]">
              {errors.mesesElegibilidade}
            </p>
          )}
          <p id="seguro-eleg-ajuda" className="mt-1.5 text-xs text-slate-600">
            Pela Lei nº 7.998/1990, esse período define se você tem direito ao benefício (mínimo de {regraElegibilidade.minimoMeses} meses).
          </p>
        </div>

        {/* 4. Total de meses nos últimos 36 meses (define quantidade de parcelas) */}
        <div>
          <label
            htmlFor="seguro-meses-trabalhados"
            className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2"
          >
            4. No total dos últimos 36 meses, quantos meses você trabalhou com carteira assinada?
          </label>
          <input
            id="seguro-meses-trabalhados"
            type="number"
            min={0}
            max={36}
            value={mesesUltimos36}
            onChange={(e) => {
              setIsUsingExample(false);
              setMesesUltimos36(e.target.value);
              if (errors.mesesUltimos36) {
                setErrors((prev) => {
                  const next = { ...prev };
                  delete next.mesesUltimos36;
                  return next;
                });
              }
            }}
            aria-invalid={Boolean(errors.mesesUltimos36)}
            aria-describedby={errors.mesesUltimos36 ? "seguro-36-erro seguro-36-ajuda" : "seguro-36-ajuda"}
            className={`w-full min-h-[48px] rounded-xl border bg-white px-4 py-3 text-base text-slate-900 focus:outline-2 focus:outline-[#0A2540]/20 ${
              errors.mesesUltimos36 ? "border-[#BA2221] border-2 focus:border-[#BA2221]" : "border-slate-300 focus:border-[#0A2540]"
            }`}
            required
          />
          {errors.mesesUltimos36 && (
            <p id="seguro-36-erro" className="mt-1.5 text-sm font-semibold text-[#BA2221]">
              {errors.mesesUltimos36}
            </p>
          )}
          <p id="seguro-36-ajuda" className="mt-1.5 text-xs text-slate-600">
            Esse total acumulado nos últimos 3 anos define se você receberá 3, 4 ou 5 parcelas.
          </p>
        </div>

        {/* 5. Tipo de dispensa */}
        <div>
          <span className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2">
            5. Como foi a saída da empresa?
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setTipoDispensa("sem_justa_causa")}
              aria-pressed={tipoDispensa === "sem_justa_causa"}
              className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
                tipoDispensa === "sem_justa_causa"
                  ? "bg-[#0A2540] text-white border-[#0A2540]"
                  : "bg-white text-slate-800 border-slate-300 hover:border-[#0A2540]"
              }`}
            >
              Demissão sem justa causa
            </button>
            <button
              type="button"
              onClick={() => setTipoDispensa("pedido_ou_justa_causa")}
              aria-pressed={tipoDispensa === "pedido_ou_justa_causa"}
              className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-sm sm:text-base font-semibold transition-colors cursor-pointer ${
                tipoDispensa === "pedido_ou_justa_causa"
                  ? "bg-[#0A2540] text-white border-[#0A2540]"
                  : "bg-white text-slate-800 border-slate-300 hover:border-[#0A2540]"
              }`}
            >
              Pedido de demissão ou justa causa
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[52px] rounded-xl bg-[#BA2221] hover:bg-[#991b1b] text-white font-bold text-base sm:text-lg flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
        >
          <Calculator className="w-5 h-5" aria-hidden="true" />
          <span>Calcular Seguro-Desemprego</span>
        </button>
      </form>

      {resultado && (
        <div
          aria-live="polite"
          className="space-y-5 pt-6 border-t border-slate-200"
        >
          {resultado.elegivel ? (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5 text-emerald-900">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0" aria-hidden="true" />
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  className="font-heading text-xl sm:text-2xl font-bold scroll-mt-28 focus:outline-none"
                >
                  Você tem direito estimado ao Seguro-Desemprego
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="rounded-xl bg-white border border-emerald-200/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Valor de cada parcela
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#0A2540]">
                    {formatBRL(resultado.valorParcela)}
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-emerald-200/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Quantidade de parcelas
                  </p>
                  <p className="mt-1 text-2xl font-bold text-[#0A2540]">
                    {resultado.parcelas} parcelas
                  </p>
                </div>
                <div className="rounded-xl bg-white border border-emerald-200/80 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total estimado
                  </p>
                  <p className="mt-1 text-2xl font-bold text-emerald-800">
                    {formatBRL(resultado.valorTotal)}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:p-6 flex items-start gap-3">
              <AlertTriangle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <h2
                  ref={resultHeadingRef}
                  tabIndex={-1}
                  className="font-heading text-lg sm:text-xl font-bold text-amber-950 scroll-mt-28 focus:outline-none"
                >
                  Pelos dados informados, você não atinge os requisitos hoje
                </h2>
                <p className="mt-1.5 text-sm sm:text-base text-amber-900 leading-relaxed">
                  {resultado.motivoInelegibilidade}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5 text-xs text-slate-500 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Simulação informativa baseada na Lei nº 7.998/1990 e na tabela de referência vigente do MTE/CODEFAT ({SEGURO_DESEMPREGO_TABLE.referenceYear}, piso {formatBRL(SEGURO_DESEMPREGO_TABLE.piso)} e teto {formatBRL(SEGURO_DESEMPREGO_TABLE.teto)}). Os valores de 2027 serão atualizados assim que publicada a portaria oficial de janeiro.
            </p>
          </div>

          <ToolNextStepsCard toolSlug="calculadora-seguro-desemprego" />

          <ToolSharePrompt
            toolSlug="calculadora-seguro-desemprego"
            toolName="Calculadora de Seguro-Desemprego Grátis"
            visible={true}
            headline="Simulação pronta! Compartilhe com quem precisa conferir o benefício"
            description="Ajude um colega a calcular quantas parcelas e qual o valor estimado do Seguro-Desemprego gratuitamente."
          />
        </div>
      )}
    </div>
  );
}
