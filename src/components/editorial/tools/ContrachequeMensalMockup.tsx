'use client';

import React, { useState } from 'react';
import { Copy, Check, Printer, FileText, CheckCircle2 } from 'lucide-react';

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
  tipoDeducaoIrrf: 'simplificado' | 'legal' | 'isento';
}

interface ContrachequeMensalMockupProps {
  resultado: SalarioLiquidoResult;
}

export function ContrachequeMensalMockup({ resultado }: ContrachequeMensalMockupProps) {
  const [copied, setCopied] = useState(false);

  const formatCurrency = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleCopy = async () => {
    const text = [
      `--- Demonstrativo de Salário Líquido CLT (Applin Carreiras) ---`,
      `Salário Bruto: ${formatCurrency(resultado.salarioBruto)}`,
      `Desconto INSS (Previdência): -${formatCurrency(resultado.inss)} (Alíquota efetiva: ${resultado.aliquotaEfetivaInss.toFixed(1)}%)`,
      resultado.irrf > 0 ? `Desconto IRRF (Imposto de Renda): -${formatCurrency(resultado.irrf)}` : `IRRF: Isento`,
      resultado.valeTransporte > 0 ? `Vale-Transporte (6%): -${formatCurrency(resultado.valeTransporte)}` : null,
      resultado.pensaoAlimenticia > 0 ? `Pensão Alimentícia: -${formatCurrency(resultado.pensaoAlimenticia)}` : null,
      resultado.outrosDescontos > 0 ? `Outros Descontos: -${formatCurrency(resultado.outrosDescontos)}` : null,
      `Total de Descontos: -${formatCurrency(resultado.totalDescontos)}`,
      `SALÁRIO LÍQUIDO NO BOLSO: ${formatCurrency(resultado.salarioLiquido)}`,
      `FGTS depositado pela empresa (sem desconto): ${formatCurrency(resultado.depositoFgts)}`,
      `Simulado em: https://applin.com.br/ferramentas/calculadora-salario-liquido-clt`,
    ].filter(Boolean).join('\n');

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
      {/* Cabeçalho do Contracheque */}
      <div className="bg-slate-50 border-b border-slate-200 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-purple-700" />
          <h3 className="font-semibold text-slate-800 text-sm">
            Demonstrativo de Pagamento (Holerite Mensal)
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            onClick={handleCopy}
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
        {/* Metadados e Competência */}
        <div className="bg-purple-50/70 border border-purple-100 rounded-xl p-3 flex flex-wrap items-center justify-between text-xs text-slate-700 gap-2">
          <div>
            <span className="text-slate-500 font-medium">Competência: </span>
            <span className="font-semibold text-slate-900">Mensal CLT (Exercício 2026)</span>
          </div>
          <div>
            <span className="text-slate-500 font-medium">Regime: </span>
            <span className="font-semibold text-slate-900">Carteira Assinada (CLT)</span>
          </div>
        </div>

        {/* Tabela de Vencimentos e Descontos */}
        <div className="border border-slate-200 rounded-xl overflow-hidden divide-y divide-slate-100 text-xs">
          <div className="bg-slate-50/80 px-3 py-2 font-semibold text-slate-700 grid grid-cols-12 gap-2">
            <span className="col-span-6 sm:col-span-7">Descrição das Rubricas</span>
            <span className="col-span-3 sm:col-span-3 text-right">Proventos</span>
            <span className="col-span-3 sm:col-span-2 text-right">Descontos</span>
          </div>

          {/* Salário Base */}
          <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50">
            <div className="col-span-6 sm:col-span-7">
              <span className="font-medium text-slate-900">001 — Salário Base</span>
            </div>
            <div className="col-span-3 sm:col-span-3 text-right font-medium text-slate-900">
              {formatCurrency(resultado.salarioBruto)}
            </div>
            <div className="col-span-3 sm:col-span-2 text-right text-slate-400">-</div>
          </div>

          {/* Desconto INSS */}
          <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50 bg-rose-50/20">
            <div className="col-span-6 sm:col-span-7">
              <span className="text-slate-800 font-medium">101 — INSS (Previdência Social)</span>
              <span className="block text-[10px] text-slate-500">
                Alíquota efetiva progressiva: {resultado.aliquotaEfetivaInss.toFixed(1)}%
              </span>
            </div>
            <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
            <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
              {formatCurrency(resultado.inss)}
            </div>
          </div>

          {/* Desconto IRRF */}
          <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50">
            <div className="col-span-6 sm:col-span-7">
              <span className="text-slate-800 font-medium">102 — IRRF (Imposto de Renda)</span>
              <span className="block text-[10px] text-slate-500">
                {resultado.tipoDeducaoIrrf === 'isento'
                  ? 'Faixa de Isenção (R$ 0,00)'
                  : resultado.tipoDeducaoIrrf === 'simplificado'
                  ? 'Dedução Simplificada da Receita aplicada'
                  : `Deduções Legais (${resultado.dependentes} dependentes)`}
              </span>
            </div>
            <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
            <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
              {resultado.irrf > 0 ? formatCurrency(resultado.irrf) : 'R$ 0,00'}
            </div>
          </div>

          {/* Vale-Transporte */}
          {resultado.valeTransporte > 0 && (
            <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50">
              <div className="col-span-6 sm:col-span-7">
                <span className="text-slate-800 font-medium">103 — Vale-Transporte (Limite 6%)</span>
              </div>
              <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
              <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                {formatCurrency(resultado.valeTransporte)}
              </div>
            </div>
          )}

          {/* Pensão Alimentícia */}
          {resultado.pensaoAlimenticia > 0 && (
            <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50">
              <div className="col-span-6 sm:col-span-7">
                <span className="text-slate-800 font-medium">104 — Pensão Alimentícia</span>
              </div>
              <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
              <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                {formatCurrency(resultado.pensaoAlimenticia)}
              </div>
            </div>
          )}

          {/* Outros Descontos */}
          {resultado.outrosDescontos > 0 && (
            <div className="px-3 py-2.5 grid grid-cols-12 gap-2 hover:bg-slate-50/50">
              <div className="col-span-6 sm:col-span-7">
                <span className="text-slate-800 font-medium">105 — Outros Descontos (Convênio / Vales)</span>
              </div>
              <div className="col-span-3 sm:col-span-3 text-right text-slate-400">-</div>
              <div className="col-span-3 sm:col-span-2 text-right font-semibold text-rose-700">
                {formatCurrency(resultado.outrosDescontos)}
              </div>
            </div>
          )}

          {/* Subtotais */}
          <div className="px-3 py-2.5 grid grid-cols-12 gap-2 bg-slate-50 font-semibold text-slate-800">
            <span className="col-span-6 sm:col-span-7">Totais</span>
            <span className="col-span-3 sm:col-span-3 text-right text-slate-900">
              {formatCurrency(resultado.salarioBruto)}
            </span>
            <span className="col-span-3 sm:col-span-2 text-right text-rose-700">
              - {formatCurrency(resultado.totalDescontos)}
            </span>
          </div>
        </div>

        {/* Card Destaque FGTS (Paga pela Empresa, Não Desconta do Empregado) */}
        <div className="bg-emerald-50/80 border border-emerald-200 rounded-xl p-3 flex items-center justify-between text-xs">
          <div>
            <p className="font-semibold text-emerald-950">FGTS do Mês (Depósito da Empresa - 8%)</p>
            <p className="text-[11px] text-emerald-800">Depositado na Caixa Econômica, sem desconto do seu salário</p>
          </div>
          <span className="text-base font-bold text-emerald-900">
            {formatCurrency(resultado.depositoFgts)}
          </span>
        </div>

        {/* Total Líquido no Bolso */}
        <div className="bg-[#0A2540] text-white rounded-xl p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs uppercase tracking-wider text-slate-300 font-semibold">
              Salário Líquido no 5º Dia Útil
            </p>
            <p className="text-[11px] text-slate-400">Valor real creditado em conta bancária</p>
          </div>
          <p className="text-2xl font-bold font-heading text-emerald-400">
            {formatCurrency(resultado.salarioLiquido)}
          </p>
        </div>

        {/* Nota Educativa E-E-A-T */}
        <div className="flex items-start gap-2 pt-1 text-[11px] text-slate-500 leading-relaxed">
          <CheckCircle2 className="w-4 h-4 text-purple-600 flex-shrink-0 mt-0.5" />
          <p>
            Cálculo oficial calculado pela tabela progressiva do INSS 2026 e regras de IRRF da Receita Federal. O valor exato pode sofrer pequenas variações conforme a convenção coletiva do seu sindicato.
          </p>
        </div>
      </div>
    </div>
  );
}
