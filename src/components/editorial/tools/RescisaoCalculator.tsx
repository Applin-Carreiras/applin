"use client";

import { useState } from "react";
import { Calculator, RotateCcw } from "lucide-react";
import { HoleriteRescisaoMockup } from "./HoleriteRescisaoMockup";

export type MotivoRescisao =
  | "sem_justa_causa"
  | "pedido_demissao"
  | "com_justa_causa"
  | "acordo_comum"
  | "termino_experiencia";

export type AvisoPrevioTipo = "indenizado" | "trabalhado" | "dispensado";

export default function RescisaoCalculator() {
  const [salario, setSalario] = useState<string>("2000");
  const [dataAdmissao, setDataAdmissao] = useState<string>("2024-01-10");
  const [dataDemissao, setDataDemissao] = useState<string>("2026-11-20");
  const [motivo, setMotivo] = useState<MotivoRescisao>("sem_justa_causa");
  const [avisoTipo, setAvisoTipo] = useState<AvisoPrevioTipo>("indenizado");
  const [feriasVencidas, setFeriasVencidas] = useState<boolean>(false);
  const [saldoFgts, setSaldoFgts] = useState<string>("3500");

  const calcularValores = () => {
    const sal = parseFloat(salario.replace(",", ".")) || 0;
    const fgts = parseFloat(saldoFgts.replace(",", ".")) || 0;
    const adm = new Date(dataAdmissao);
    const dem = new Date(dataDemissao);

    if (isNaN(sal) || sal <= 0 || isNaN(adm.getTime()) || isNaN(dem.getTime()) || dem < adm) {
      return {
        saldoSalario: 0,
        decimoTerceiro: 0,
        ferias: 0,
        tercoFerias: 0,
        avisoPrevio: 0,
        totalBruto: 0,
        inss: 0,
        irrf: 0,
        totalDescontos: 0,
        totalLiquido: 0,
        multaFgts: 0,
      };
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

    // 3. 13º Salário Proporcional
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
    let mesesFerias = (dem.getMonth() - adm.getMonth() + 12) % 12;
    if (dem.getDate() >= 15) mesesFerias += 1;
    mesesFerias = Math.max(0, Math.min(12, mesesFerias));

    let decimoTerceiro = (sal / 12) * meses13;
    let feriasProporcionais = (sal / 12) * mesesFerias;
    let tercoFeriasProporcionais = feriasProporcionais / 3;

    const feriasVencidasValor = feriasVencidas ? sal : 0;
    const tercoFeriasVencidas = feriasVencidas ? sal / 3 : 0;

    let avisoPrevioValor = 0;
    if (avisoTipo === "indenizado") {
      if (motivo === "sem_justa_causa") {
        avisoPrevioValor = (sal / 30) * diasAviso;
      } else if (motivo === "acordo_comum") {
        avisoPrevioValor = ((sal / 30) * diasAviso) / 2;
      }
    }

    let multaFgtsValor = 0;
    if (motivo === "sem_justa_causa") {
      multaFgtsValor = fgts * 0.4;
    } else if (motivo === "acordo_comum") {
      multaFgtsValor = fgts * 0.2;
    }

    if (motivo === "com_justa_causa") {
      decimoTerceiro = 0;
      feriasProporcionais = 0;
      tercoFeriasProporcionais = 0;
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    } else if (motivo === "pedido_demissao") {
      avisoPrevioValor = 0;
      multaFgtsValor = 0;
    }

    const totalFerias = feriasProporcionais + feriasVencidasValor;
    const totalTerco = tercoFeriasProporcionais + tercoFeriasVencidas;
    const totalBruto = saldoSalario + decimoTerceiro + totalFerias + totalTerco + avisoPrevioValor;

    // Dedução simplificada INSS sobre saldo e 13º
    const inss = (saldoSalario + decimoTerceiro) * 0.08;
    const totalDescontos = Math.round(inss * 100) / 100;
    const totalLiquido = Math.max(0, totalBruto - totalDescontos + multaFgtsValor);

    return {
      saldoSalario,
      decimoTerceiro,
      ferias: totalFerias,
      tercoFerias: totalTerco,
      avisoPrevio: avisoPrevioValor,
      totalBruto,
      inss,
      irrf: 0,
      totalDescontos,
      totalLiquido,
      multaFgts: multaFgtsValor,
    };
  };

  const resultadoCalculado = calcularValores();
  const salarioNum = parseFloat(salario.replace(",", ".")) || 0;

  const motivoLabels: Record<MotivoRescisao, string> = {
    sem_justa_causa: "Demissão sem justa causa (pelo empregador)",
    pedido_demissao: "Pedido de demissão (pelo funcionário)",
    com_justa_causa: "Demissão por justa causa (falta grave)",
    acordo_comum: "Acordo mútuo (Art. 484-A da CLT)",
    termino_experiencia: "Término de contrato de experiência",
  };

  const handleLimpar = () => {
    setSalario("2000");
    setSaldoFgts("3500");
    setFeriasVencidas(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ─── Coluna Esquerda: Formulário de Parâmetros (6 colunas) ─── */}
      <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-950">
              Parâmetros Contratuais
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              O demonstrativo ao lado é recalculado em tempo real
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
          {/* Motivo */}
          <div>
            <label htmlFor="motivo" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tipo de Rescisão / Demissão
            </label>
            <select
              id="motivo"
              value={motivo}
              onChange={(e) => setMotivo(e.target.value as MotivoRescisao)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="sem_justa_causa">Demissão sem Justa Causa (Empregador demitiu)</option>
              <option value="pedido_demissao">Pedido de Demissão (Empregado pediu para sair)</option>
              <option value="com_justa_causa">Demissão por Justa Causa (Falta grave)</option>
              <option value="acordo_comum">Acordo Consensual (Reforma Trabalhista - Art. 484-A)</option>
              <option value="termino_experiencia">Término de Contrato de Experiência</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Salário Bruto */}
            <div>
              <label htmlFor="salario" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Último Salário Bruto (R$)
              </label>
              <input
                id="salario"
                type="number"
                step="0.01"
                value={salario}
                onChange={(e) => setSalario(e.target.value)}
                placeholder="Ex: 2000.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>

            {/* Saldo FGTS */}
            <div>
              <label htmlFor="saldoFgts" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Saldo Total do FGTS (R$)
              </label>
              <input
                id="saldoFgts"
                type="number"
                step="0.01"
                value={saldoFgts}
                onChange={(e) => setSaldoFgts(e.target.value)}
                placeholder="Ex: 3500.00"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Data Admissão */}
            <div>
              <label htmlFor="admissao" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Data de Admissão
              </label>
              <input
                id="admissao"
                type="date"
                value={dataAdmissao}
                onChange={(e) => setDataAdmissao(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>

            {/* Data Demissão */}
            <div>
              <label htmlFor="demissao" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Último Dia Trabalhado
              </label>
              <input
                id="demissao"
                type="date"
                value={dataDemissao}
                onChange={(e) => setDataDemissao(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          </div>

          {/* Aviso Prévio */}
          <div>
            <label htmlFor="avisoTipo" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Tipo de Aviso Prévio
            </label>
            <select
              id="avisoTipo"
              value={avisoTipo}
              onChange={(e) => setAvisoTipo(e.target.value as AvisoPrevioTipo)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="indenizado">Indenizado (Recebe na rescisão sem trabalhar os 30+ dias)</option>
              <option value="trabalhado">Trabalhado (Cumpriu os dias de aviso antes de sair)</option>
              <option value="dispensado">Dispensado do cumprimento pelo empregador</option>
            </select>
          </div>

          {/* Férias Vencidas Checkbox */}
          <div className="pt-2">
            <label className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 cursor-pointer">
              <input
                type="checkbox"
                checked={feriasVencidas}
                onChange={(e) => setFeriasVencidas(e.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-[#0A2540] focus:ring-[#0A2540]"
              />
              <span className="text-xs text-slate-800 font-medium">
                Possui 1 período de férias vencidas pendente de descanso/pagamento
              </span>
            </label>
          </div>

          {/* Dica da CLT */}
          <div className="bg-sky-50/70 border border-sky-200/80 rounded-xl p-3 text-xs text-sky-900 leading-relaxed flex items-start gap-2">
            <Calculator className="w-4 h-4 text-sky-700 flex-shrink-0 mt-0.5" />
            <span>
              Pela Lei 12.506/2011, cada ano completo trabalhado na mesma empresa adiciona <strong>3 dias</strong> ao aviso prévio indenizado, até o limite de 90 dias.
            </span>
          </div>
        </div>
      </div>

      {/* ─── Coluna Direita: Mockup do Holerite / Demonstrativo de Rescisão (6 colunas) ─── */}
      <div className="lg:col-span-6">
        <HoleriteRescisaoMockup
          resultado={resultadoCalculado}
          salarioBase={salarioNum}
          motivoLabel={motivoLabels[motivo]}
        />
      </div>
    </div>
  );
}
