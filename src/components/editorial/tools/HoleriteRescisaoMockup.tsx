'use client';

import React, { useState } from 'react';
import { Copy, Check, Printer, FileSpreadsheet, ShieldCheck } from 'lucide-react';

interface RescisaoResult {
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

interface HoleriteRescisaoMockupProps {
  resultado: RescisaoResult;
  salarioBase: number;
  motivoLabel: string;
}

export function HoleriteRescisaoMockup({
  resultado,
  salarioBase,
  motivoLabel,
}: HoleriteRescisaoMockupProps) {
  const [copied, setCopied] = useState(false);

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleCopySummary = async () => {
    const text = [
      `--- Demonstrativo de Rescisão CLT (Applin Carreiras) ---`,
      `Motivo: ${motivoLabel}`,
      `Salário Base: ${formatCurrency(salarioBase)}`,
      `Saldo de Salário: ${formatCurrency(resultado.saldoSalario)}`,
      `13º Salário Proporcional: ${formatCurrency(resultado.decimoTerceiro)}`,
      `Férias + 1/3 Constitucional: ${formatCurrency(resultado.ferias + resultado.tercoFerias)}`,
      `Aviso Prévio Indenizado: ${formatCurrency(resultado.avisoPrevio)}`,
      `Total Bruto: ${formatCurrency(resultado.totalBruto)}`,
      `Deduções Estimadas (INSS/IRRF): ${formatCurrency(resultado.totalDescontos)}`,
      `Multa Rescisória FGTS (paga via GRRF): ${formatCurrency(resultado.multaFgts)}`,
      `TOTAL LÍQUIDO A RECEBER: ${formatCurrency(resultado.totalLiquido)}`,
      `Simulado em: https://applin.com.br/ferramentas/calculadora-rescisao-clt`,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const handlePrint = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  return (
    <div className="w-full bg-white rounded-2xl border border-slate-200/90 shadow-md overflow-hidden flex flex-col">
      {/* Cabeçalho do Demonstrativo */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileSpreadsheet className="w-5 h-5 text-blue-700" />
          <h3 className="font-semibold text-slate-800 text-sm">
            Demonstrativo Preliminar de Rescisão
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopySummary}
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition-colors text-xs flex items-center gap-1"
            title="Copiar Resumo"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span className="hidden sm:inline font-medium text-[11px]">{copied ? 'Copiado' : 'Copiar'}</span>
          </button>
          <button
            onClick={handlePrint}
            className="p-1.5 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-200 transition-colors text-xs flex items-center gap-1"
            title="Imprimir / Salvar PDF"
          >
            <Printer className="w-4 h-4" />
            <span className="hidden sm:inline font-medium text-[11px]">Imprimir</span>
          </button>
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* Metadados da Simulação */}
        <div className="bg-blue-50/70 border border-blue-100 rounded-xl p-3 flex flex-wrap items-center justify-between text-xs text-slate-700 gap-2">
          <div>
            <span className="text-slate-500 font-medium">Motivo: </span>
            <span className="font-semibold text-slate-900">{motivoLabel}</span>
          </div>
          <div>
            <span className="text-slate-500 font-medium">Salário Base: </span>
            <span className="font-semibold text-slate-900">{formatCurrency(salarioBase)}</span>
          </div>
        </div>

        {/* Tabela de Proventos e Descontos */}
        <div className="space-y-2 text-xs">
          <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100">
            <div className="bg-slate-50/80 px-3 py-2 font-semibold text-slate-700 flex justify-between">
              <span>Rubrica de Verbas Rescisórias</span>
              <span>Valor Estimado</span>
            </div>

            <div className="px-3 py-2 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-600">Saldo de Salário</span>
              <span className="font-medium text-slate-900">{formatCurrency(resultado.saldoSalario)}</span>
            </div>

            <div className="px-3 py-2 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-600">13º Salário Proporcional</span>
              <span className="font-medium text-slate-900">{formatCurrency(resultado.decimoTerceiro)}</span>
            </div>

            <div className="px-3 py-2 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-600">Férias Proporcionais/Vencidas</span>
              <span className="font-medium text-slate-900">{formatCurrency(resultado.ferias)}</span>
            </div>

            <div className="px-3 py-2 flex justify-between hover:bg-slate-50/50">
              <span className="text-slate-600">1/3 Constitucional de Férias</span>
              <span className="font-medium text-slate-900">{formatCurrency(resultado.tercoFerias)}</span>
            </div>

            {resultado.avisoPrevio > 0 && (
              <div className="px-3 py-2 flex justify-between hover:bg-slate-50/50 bg-emerald-50/30">
                <span className="text-emerald-800 font-medium">Aviso Prévio Indenizado</span>
                <span className="font-semibold text-emerald-900">{formatCurrency(resultado.avisoPrevio)}</span>
              </div>
            )}

            <div className="px-3 py-2 flex justify-between bg-slate-50 font-semibold text-slate-800">
              <span>Subtotal Bruto</span>
              <span>{formatCurrency(resultado.totalBruto)}</span>
            </div>

            {resultado.totalDescontos > 0 && (
              <div className="px-3 py-2 flex justify-between text-rose-700 bg-rose-50/30">
                <span>Deduções Estimadas (INSS / IRRF)</span>
                <span>- {formatCurrency(resultado.totalDescontos)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Card Destaque FGTS se aplicável */}
        {resultado.multaFgts > 0 && (
          <div className="bg-amber-50/80 border border-amber-200 rounded-xl p-3 flex items-center justify-between text-xs">
            <div>
              <p className="font-semibold text-amber-950">Multa Rescisória de FGTS (Depósito em Conta Vinculada)</p>
              <p className="text-[11px] text-amber-800">Paga diretamente pela empresa via guia GRRF / Caixa</p>
            </div>
            <span className="text-base font-bold text-amber-900">{formatCurrency(resultado.multaFgts)}</span>
          </div>
        )}

        {/* Total Líquido em Destaque */}
        <div className="bg-[#0A2540] text-white rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
              Total Líquido Estimado a Receber
            </p>
            <p className="text-[11px] text-slate-400">Prazo de pagamento: até 10 dias corridos (Art. 477 da CLT)</p>
          </div>
          <p className="text-2xl font-bold font-heading text-emerald-400">
            {formatCurrency(resultado.totalLiquido)}
          </p>
        </div>

        {/* Aviso de Transparência E-E-A-T */}
        <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-slate-400 flex-shrink-0 mt-0.5" />
          <p>
            Valores estimados com base nas regras vigentes do Ministério do Trabalho e Emprego (MTE). Para rescisões com adicional de insalubridade, periculosidade ou comissões variáveis, consulte o sindicato ou departamento pessoal.
          </p>
        </div>
      </div>
    </div>
  );
}
