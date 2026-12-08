"use client";

import { useState } from "react";
import { Calculator, CheckCircle2, AlertTriangle, ShieldCheck } from "lucide-react";
import {
  SEGURO_DESEMPREGO_TABLE,
  calcularSeguroDesemprego,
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
  const [salarioInput, setSalarioInput] = useState("2400");
  const [solicitacao, setSolicitacao] = useState<SolicitacaoNumero>(1);
  const [mesesTrabalhados, setMesesTrabalhados] = useState("14");
  const [tipoDispensa, setTipoDispensa] = useState<TipoDispensaSeguro>("sem_justa_causa");
  const [resultado, setResultado] = useState<SeguroDesempregoResult | null>(null);

  const handleCalcular = (e: React.FormEvent) => {
    e.preventDefault();
    const salarioNum = Number(salarioInput.replace(/\./g, "").replace(",", ".")) || 0;
    const mesesNum = Math.min(36, Math.max(1, parseInt(mesesTrabalhados, 10) || 0));
    const calc = calcularSeguroDesemprego({
      salarioMedio: salarioNum,
      solicitacao,
      mesesTrabalhados: mesesNum,
      tipoDispensa,
    });
    setResultado(calc);
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleCalcular} className="space-y-6">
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
            onChange={(e) => setSalarioInput(e.target.value)}
            placeholder="Ex: 2400"
            className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#0A2540] focus:outline-2 focus:outline-[#0A2540]/20"
            required
          />
          <p className="mt-1.5 text-xs text-slate-500">
            Some os 3 últimos salários brutos antes dos descontos e divida por 3.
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
                  onClick={() => setSolicitacao(num)}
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

        {/* 3. Meses trabalhados */}
        <div>
          <label
            htmlFor="seguro-meses-trabalhados"
            className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2"
          >
            3. Quantos meses você trabalhou com carteira assinada nos últimos 36 meses?
          </label>
          <input
            id="seguro-meses-trabalhados"
            type="number"
            min={1}
            max={36}
            value={mesesTrabalhados}
            onChange={(e) => setMesesTrabalhados(e.target.value)}
            className="w-full min-h-[48px] rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 focus:border-[#0A2540] focus:outline-2 focus:outline-[#0A2540]/20"
            required
          />
        </div>

        {/* 4. Tipo de dispensa */}
        <div>
          <span className="block text-sm sm:text-base font-bold text-[#0A2540] mb-2">
            4. Como foi a saída da empresa?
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
                <h2 className="font-serif text-xl sm:text-2xl font-bold">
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
                <h2 className="font-serif text-lg sm:text-xl font-bold text-amber-950">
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
