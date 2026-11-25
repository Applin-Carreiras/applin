"use client";

import { useState } from "react";
import { Calculator, RotateCcw, Info } from "lucide-react";

export type MotivoRescisao =
  | "sem_justa_causa"
  | "pedido_demissao"
  | "com_justa_causa"
  | "acordo_comum"
  | "termino_experiencia";

export type AvisoPrevioTipo = "indenizado" | "trabalhado" | "dispensado";

interface RescisaoResultado {
  diasTrabalhadosMes: number;
  saldoSalario: number;
  meses13: number;
  decimoTerceiro: number;
  mesesFerias: number;
  feriasProporcionais: number;
  tercoFeriasProporcionais: number;
  feriasVencidasValor: number;
  tercoFeriasVencidas: number;
  diasAviso: number;
  avisoPrevioValor: number;
  multaFgtsValor: number;
  totalRescisao: number;
}

export default function RescisaoCalculator() {
  const [salario, setSalario] = useState<string>("2000");
  const [dataAdmissao, setDataAdmissao] = useState<string>("2024-01-10");
  const [dataDemissao, setDataDemissao] = useState<string>("2026-11-20");
  const [motivo, setMotivo] = useState<MotivoRescisao>("sem_justa_causa");
  const [avisoTipo, setAvisoTipo] = useState<AvisoPrevioTipo>("indenizado");
  const [feriasVencidas, setFeriasVencidas] = useState<boolean>(false);
  const [saldoFgts, setSaldoFgts] = useState<string>("3500");

  const [resultado, setResultado] = useState<RescisaoResultado | null>(null);

  const calcular = (e: React.FormEvent) => {
    e.preventDefault();

    const sal = parseFloat(salario.replace(",", ".")) || 0;
    const fgts = parseFloat(saldoFgts.replace(",", ".")) || 0;
    const adm = new Date(dataAdmissao);
    const dem = new Date(dataDemissao);

    if (isNaN(sal) || sal <= 0 || isNaN(adm.getTime()) || isNaN(dem.getTime()) || dem < adm) {
      return;
    }

    // 1. Saldo de Salário
    const diaDemissao = dem.getDate();
    const valorDia = sal / 30;
    const diasTrabalhadosMes = Math.min(30, diaDemissao);
    const saldoSalario = valorDia * diasTrabalhadosMes;

    // 2. Anos completos para cálculo da Lei do Aviso Prévio (Lei 12.506/2011)
    let anosCompletos = dem.getFullYear() - adm.getFullYear();
    const mDiff = dem.getMonth() - adm.getMonth();
    if (mDiff < 0 || (mDiff === 0 && dem.getDate() < adm.getDate())) {
      anosCompletos--;
    }
    anosCompletos = Math.max(0, anosCompletos);
    const diasAviso = Math.min(90, 30 + anosCompletos * 3);

    // 3. 13º Salário Proporcional (no ano da demissão)
    // Regra da CLT: >= 15 dias trabalhados no mês conta como mês integral
    let meses13 = dem.getMonth();
    if (dem.getFullYear() === adm.getFullYear()) {
      meses13 = dem.getMonth() - adm.getMonth();
      if (adm.getDate() > 15) meses13 = Math.max(0, meses13 - 1);
    }
    if (dem.getDate() >= 15) {
      meses13 += 1;
    }
    meses13 = Math.max(0, Math.min(12, meses13));

    // 4. Férias Proporcionais
    // Cálculo simplificado proporcional aos meses do período aquisitivo corrente
    let mesesFerias = (dem.getMonth() - adm.getMonth() + 12) % 12;
    if (dem.getDate() >= 15) mesesFerias += 1;
    mesesFerias = Math.max(0, Math.min(12, mesesFerias));

    // Valores proporcionais base
    let decimoTerceiro = (sal / 12) * meses13;
    let feriasProporcionais = (sal / 12) * mesesFerias;
    let tercoFeriasProporcionais = feriasProporcionais / 3;

    // Férias vencidas
    const feriasVencidasValor = feriasVencidas ? sal : 0;
    const tercoFeriasVencidas = feriasVencidas ? sal / 3 : 0;

    // Aviso Prévio Indenizado
    let avisoPrevioValor = 0;
    if (avisoTipo === "indenizado") {
      if (motivo === "sem_justa_causa") {
        avisoPrevioValor = (sal / 30) * diasAviso;
      } else if (motivo === "acordo_comum") {
        avisoPrevioValor = ((sal / 30) * diasAviso) / 2; // Art. 484-A: metade
      }
    }

    // Multa do FGTS
    let multaFgtsValor = 0;
    if (motivo === "sem_justa_causa") {
      multaFgtsValor = fgts * 0.4;
    } else if (motivo === "acordo_comum") {
      multaFgtsValor = fgts * 0.2; // Art. 484-A: 20%
    }

    // Ajustes por motivo de rescisão
    if (motivo === "com_justa_causa") {
      decimoTerceiro = 0;
      feriasProporcionais = 0;
      tercoFeriasProporcionais = 0;
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    } else if (motivo === "pedido_demissao") {
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    } else if (motivo === "acordo_comum") {
      decimoTerceiro = (sal / 12) * meses13;
    }

    const totalRescisao =
      saldoSalario +
      decimoTerceiro +
      feriasProporcionais +
      tercoFeriasProporcionais +
      feriasVencidasValor +
      tercoFeriasVencidas +
      avisoPrevioValor +
      multaFgtsValor;

    setResultado({
      diasTrabalhadosMes,
      saldoSalario,
      meses13,
      decimoTerceiro,
      mesesFerias,
      feriasProporcionais,
      tercoFeriasProporcionais,
      feriasVencidasValor,
      tercoFeriasVencidas,
      diasAviso,
      avisoPrevioValor,
      multaFgtsValor,
      totalRescisao,
    });
  };

  const limpar = () => {
    setSalario("2000");
    setSaldoFgts("3500");
    setFeriasVencidas(false);
    setResultado(null);
  };

  const formatarMoeda = (val: number) => {
    return val.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  };

  return (
    <div className="space-y-8">
      <form onSubmit={calcular} className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Salário Bruto */}
          <div>
            <label htmlFor="salario" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Último Salário Bruto (R$)
            </label>
            <input
              id="salario"
              type="number"
              step="any"
              required
              value={salario}
              onChange={(e) => setSalario(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              placeholder="Ex: 2500,00"
            />
          </div>

          {/* Saldo FGTS */}
          <div>
            <label htmlFor="saldoFgts" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Saldo Estimado para Multa FGTS (R$)
            </label>
            <input
              id="saldoFgts"
              type="number"
              step="any"
              value={saldoFgts}
              onChange={(e) => setSaldoFgts(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              placeholder="Ex: 4000,00"
            />
          </div>

          {/* Data de Admissão */}
          <div>
            <label htmlFor="dataAdmissao" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Data de Admissão
            </label>
            <input
              id="dataAdmissao"
              type="date"
              required
              value={dataAdmissao}
              onChange={(e) => setDataAdmissao(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Data de Demissão */}
          <div>
            <label htmlFor="dataDemissao" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Data do Último Dia Trabalhado
            </label>
            <input
              id="dataDemissao"
              type="date"
              required
              value={dataDemissao}
              onChange={(e) => setDataDemissao(e.target.value)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Motivo do Desligamento */}
          <div>
            <label htmlFor="motivo" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Motivo da Rescisão
            </label>
            <select
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value as MotivoRescisao)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="sem_justa_causa">Demissão sem Justa Causa (Empregador)</option>
              <option value="pedido_demissao">Pedido de Demissão (Empregado)</option>
              <option value="acordo_comum">Acordo Consensual (Art. 484-A CLT)</option>
              <option value="termino_experiencia">Término de Contrato de Experiência</option>
              <option value="com_justa_causa">Demissão com Justa Causa</option>
            </select>
          </div>

          {/* Aviso Prévio */}
          <div>
            <label htmlFor="avisoTipo" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Aviso Prévio
            </label>
            <select
              id="avisoTipo"
              value={avisoTipo}
              onChange={(e) => setAvisoTipo(e.target.value as AvisoPrevioTipo)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="indenizado">Indenizado (Pela empresa)</option>
              <option value="trabalhado">Trabalhado</option>
              <option value="dispensado">Dispensado / Não cumprido</option>
            </select>
          </div>

          {/* Férias Vencidas */}
          <div className="sm:col-span-2 flex items-center gap-3 pt-2">
            <input
              id="feriasVencidas"
              type="checkbox"
              checked={feriasVencidas}
              onChange={(e) => setFeriasVencidas(e.target.checked)}
              className="h-5 w-5 rounded border-zinc-300 text-[#0A2540] focus:ring-[#0A2540]"
            />
            <label htmlFor="feriasVencidas" className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
              Possui férias vencidas (com mais de 12 meses de contrato sem gozo de férias)
            </label>
          </div>
        </div>

        {/* Botões de Ação */}
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <button
            type="submit"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-8 py-3 text-base font-bold text-white shadow-xs hover:bg-[#061526] transition-colors cursor-pointer"
          >
            <Calculator className="h-5 w-5" />
            <span>Calcular Rescisão</span>
          </button>

          <button
            type="button"
            onClick={limpar}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-6 py-3 text-base font-medium text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Limpar</span>
          </button>
        </div>
      </form>

      {/* ─── Resultado do Cálculo ─── */}
      {resultado && (
        <section className="rounded-2xl border-2 border-[#0A2540]/20 dark:border-white/10 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#BA2221]">
                Resultado da Simulação
              </span>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-zinc-50">
                Total Bruto Estimado
              </h2>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl sm:text-4xl font-extrabold text-[#0A2540] dark:text-sky-400">
                {formatarMoeda(resultado.totalRescisao)}
              </span>
              <p className="text-xs text-zinc-500">Valores brutos antes de descontos legais (INSS/IRRF)</p>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                Saldo de Salário ({resultado.diasTrabalhadosMes} dias)
              </span>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {formatarMoeda(resultado.saldoSalario)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                13º Salário Proporcional ({resultado.meses13}/12 avos)
              </span>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {formatarMoeda(resultado.decimoTerceiro)}
              </span>
            </div>

            <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
              <span className="text-sm text-zinc-700 dark:text-zinc-300">
                Férias Proporcionais ({resultado.mesesFerias}/12 avos) + 1/3
              </span>
              <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                {formatarMoeda(resultado.feriasProporcionais + resultado.tercoFeriasProporcionais)}
              </span>
            </div>

            {resultado.feriasVencidasValor > 0 && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Férias Vencidas + 1/3
                </span>
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {formatarMoeda(resultado.feriasVencidasValor + resultado.tercoFeriasVencidas)}
                </span>
              </div>
            )}

            {resultado.avisoPrevioValor > 0 && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Aviso Prévio Indenizado ({resultado.diasAviso} dias)
                </span>
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {formatarMoeda(resultado.avisoPrevioValor)}
                </span>
              </div>
            )}

            {resultado.multaFgtsValor > 0 && (
              <div className="flex items-center justify-between p-3.5 rounded-xl bg-zinc-50 dark:bg-zinc-800/60">
                <span className="text-sm text-zinc-700 dark:text-zinc-300">
                  Multa Rescisória do FGTS
                </span>
                <span className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                  {formatarMoeda(resultado.multaFgtsValor)}
                </span>
              </div>
            )}
          </div>

          <div className="mt-6 flex items-start gap-2.5 p-3.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 text-xs">
            <Info className="h-4 w-4 shrink-0 mt-0.5" />
            <p>
              Conforme o Art. 477 da CLT, o pagamento das verbas rescisórias deve ser efetuado em até <strong>10 dias corridos</strong> após o término do contrato. Este cálculo é uma simulação de referência.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
