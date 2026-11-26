import React from 'react';
import Link from 'next/link';
import { ShieldCheck, HelpCircle, ArrowRight } from 'lucide-react';
import { ToolMiniIcon } from './ToolIllustrations';
import { EDITORIAL_TOOLS } from '@/lib/editorial/tools';

interface ToolSidebarProps {
  currentSlug: string;
}

export function ToolSidebar({ currentSlug }: ToolSidebarProps) {
  const relatedTools = EDITORIAL_TOOLS.filter((t) => t.slug !== currentSlug);

  const getToolIconType = (
    slug: string
  ): { color: 'blue' | 'green' | 'amber' | 'red' | 'purple'; icon: 'calc' | 'chat' | 'doc' | 'trend' | 'money' } => {
    if (slug.includes('salario-liquido')) return { color: 'purple', icon: 'money' };
    if (slug.includes('rescisao')) return { color: 'blue', icon: 'calc' };
    if (slug.includes('whatsapp')) return { color: 'green', icon: 'chat' };
    if (slug.includes('objetivo')) return { color: 'amber', icon: 'doc' };
    return { color: 'red', icon: 'trend' };
  };

  return (
    <aside className="w-full space-y-6">
      {/* Bloco: Ferramentas Relacionadas */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-xs">
        <h3 className="font-semibold text-slate-900 text-sm mb-4 pb-2 border-b border-slate-100 flex items-center justify-between">
          <span>Ferramentas Relacionadas</span>
          <Link
            href="/ferramentas"
            className="text-[11px] text-blue-600 hover:text-blue-800 font-medium flex items-center gap-0.5"
          >
            Ver todas <ArrowRight className="w-3 h-3" />
          </Link>
        </h3>

        <div className="space-y-3">
          {relatedTools.map((tool) => {
            const iconConfig = getToolIconType(tool.slug);
            return (
              <Link
                key={tool.slug}
                href={`/ferramentas/${tool.slug}`}
                className="group flex items-start gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
              >
                <ToolMiniIcon color={iconConfig.color} icon={iconConfig.icon} className="w-9 h-9 flex-shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-xs text-slate-900 group-hover:text-blue-700 transition-colors leading-snug">
                    {tool.name}
                  </p>
                  <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                    {tool.shortDescription}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Bloco: Dicas Rápidas */}
      <div className="bg-slate-50/80 rounded-2xl border border-slate-200/90 p-5 shadow-xs">
        <h3 className="font-semibold text-slate-900 text-sm mb-3 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-blue-700" />
          <span>Dicas Rápidas de Uso</span>
        </h3>

        <ol className="space-y-3 text-xs text-slate-600 pl-1">
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
              1
            </span>
            <span className="leading-relaxed">
              Preencha os campos ao lado com as informações da sua vaga ou contrato.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
              2
            </span>
            <span className="leading-relaxed">
              Acompanhe o formato final ilustrado na prévia em tempo real.
            </span>
          </li>
          <li className="flex items-start gap-2.5">
            <span className="w-5 h-5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px] flex items-center justify-center flex-shrink-0 mt-0.5">
              3
            </span>
            <span className="leading-relaxed">
              Copie o resultado com 1 clique para usar diretamente no celular ou no currículo.
            </span>
          </li>
        </ol>
      </div>

      {/* Bloco: Compromisso de Privacidade */}
      <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-2xl p-4 text-xs text-emerald-950">
        <div className="flex items-center gap-2 font-semibold mb-1 text-emerald-900">
          <ShieldCheck className="w-4 h-4 text-emerald-700" />
          <span>Privacidade Garantida</span>
        </div>
        <p className="text-[11px] text-emerald-800/90 leading-relaxed">
          Nenhum dado digitado nesta ferramenta é gravado em nossos servidores. Todos os cálculos e textos são gerados localmente no seu navegador.
        </p>
      </div>
    </aside>
  );
}
