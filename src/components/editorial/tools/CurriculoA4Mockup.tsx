'use client';

import React, { useState } from 'react';
import { Copy, Check, FileCheck, CheckCircle2 } from 'lucide-react';

interface CurriculoA4MockupProps {
  objetivoTexto: string;
  cargoDesejado?: string;
  areaLabel?: string;
  nivelLabel?: string;
  onCopySuccess?: () => void;
}

export function CurriculoA4Mockup({
  objetivoTexto,
  cargoDesejado,
  areaLabel,
  nivelLabel,
  onCopySuccess,
}: CurriculoA4MockupProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(objetivoTexto);
      setCopied(true);
      if (onCopySuccess) onCopySuccess();
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Moldura da Folha A4 de Currículo */}
      <div className="w-full max-w-md bg-white rounded-xl shadow-lg border border-slate-200/80 p-6 relative flex flex-col min-h-[440px]">
        {/* Marca d'água de Compatibilidade ATS */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-1.5 text-xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-md">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Formato 100% Compatível com ATS (Gupy, Kenoby)</span>
          </div>
          <span className="text-[10px] text-slate-400 uppercase font-mono">Página A4</span>
        </div>

        {/* Cabeçalho do Candidato no Currículo */}
        <div className="text-center pb-3 border-b border-slate-100">
          <p className="font-bold text-slate-900 text-base tracking-wide uppercase">
            Seu Nome Completo
          </p>
          <p className="text-xs font-semibold text-slate-700 mt-0.5">
            {cargoDesejado?.trim() ? cargoDesejado.trim() : areaLabel || 'Profissional Qualificado'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            São Paulo, SP • (11) 98765-4321 • seu.email@exemplo.com • LinkedIn
          </p>
        </div>

        {/* Seção OBJETIVO PROFISSIONAL (Em Destaque Tátil) */}
        <div className="my-4 bg-amber-50/60 border-2 border-amber-300/80 rounded-xl p-3.5 relative shadow-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[11px] font-bold text-amber-900 uppercase tracking-wider flex items-center gap-1.5">
              <FileCheck className="w-4 h-4 text-amber-700" />
              Objetivo Profissional
            </span>
            <span className="text-[10px] text-amber-800 bg-amber-100/90 font-medium px-2 py-0.5 rounded">
              {nivelLabel || 'Geral'}
            </span>
          </div>

          <p className="text-xs text-slate-800 leading-relaxed font-sans font-medium">
            {objetivoTexto ? (
              objetivoTexto
            ) : (
              <span className="text-slate-400 italic">
                Selecione os parâmetros ao lado para gerar a frase de objetivo pronta para uso...
              </span>
            )}
          </p>
        </div>

        {/* Seções Posteriores Simuladas (Experiência & Formação) */}
        <div className="space-y-3 opacity-60 pointer-events-none select-none mt-1">
          <div>
            <div className="w-36 h-3 bg-slate-300 rounded mb-1.5" />
            <div className="w-full h-2 bg-slate-200 rounded mb-1" />
            <div className="w-4/5 h-2 bg-slate-200 rounded" />
          </div>

          <div>
            <div className="w-28 h-3 bg-slate-300 rounded mb-1.5" />
            <div className="w-11/12 h-2 bg-slate-200 rounded mb-1" />
            <div className="w-2/3 h-2 bg-slate-200 rounded" />
          </div>
        </div>

        {/* Rodapé da folha */}
        <div className="mt-auto pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
          <span>Sem gráficos que quebram filtros ATS</span>
          <span>Texto puro indexável</span>
        </div>
      </div>

      {/* Botão de Cópia Tátil Abaixo do Mockup */}
      <div className="w-full max-w-md mt-4">
        <button
          onClick={handleCopy}
          className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-sm ${
            copied
              ? 'bg-emerald-700 text-white'
              : 'bg-[#0A2540] hover:bg-[#13385e] text-white'
          }`}
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-emerald-300" />
              Objetivo Copiado com Sucesso!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copiar Frase de Objetivo
            </>
          )}
        </button>
      </div>
    </div>
  );
}
