import React from 'react';

/**
 * Ilustrações SVG táteis, puras e leves para os cards de ferramentas e mockups.
 * Baseadas nas referências visuais de mockups do Gemini Hydrogen.
 */

interface IllustrationProps {
  className?: string;
}

export function SeguroDesempregoIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#ECFDF5] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-teal-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-emerald-100/60 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        {/* Cartão de parcelas */}
        <rect x="26" y="22" width="84" height="76" rx="8" fill="#FFFFFF" stroke="#5EEAD4" strokeWidth="2.5" />
        <rect x="26" y="22" width="84" height="18" rx="8" fill="#0F766E" />
        <rect x="26" y="32" width="84" height="8" fill="#0F766E" />
        <text x="68" y="34" fill="#FFFFFF" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          PARCELAS 3x • 4x • 5x
        </text>

        {/* 5 barras representando parcelas */}
        <rect x="36" y="50" width="54" height="7" rx="3.5" fill="#CCFBF1" />
        <rect x="36" y="50" width="44" height="7" rx="3.5" fill="#14B8A6" />
        <rect x="36" y="63" width="54" height="7" rx="3.5" fill="#CCFBF1" />
        <rect x="36" y="63" width="38" height="7" rx="3.5" fill="#0D9488" />
        <rect x="36" y="76" width="54" height="7" rx="3.5" fill="#CCFBF1" />
        <rect x="36" y="76" width="50" height="7" rx="3.5" fill="#0F766E" />

        {/* Escudo de proteção em primeiro plano */}
        <path
          d="M116 38L138 46V64C138 78.5 128.5 90.5 116 95C103.5 90.5 94 78.5 94 64V46L116 38Z"
          fill="#0A2540"
          stroke="#14B8A6"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        <path
          d="M107 66L113 72L126 58"
          stroke="#34D399"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export function RescisaoIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#EBF5FF] rounded-t-xl overflow-hidden relative ${className}`}>
      {/* Elementos decorativos de fundo */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-blue-100/60 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-blue-100/40 pointer-events-none" />

      {/* SVG da Calculadora e Prancheta com Gráficos */}
      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        {/* Prancheta / Documento de Fundo */}
        <rect x="68" y="16" width="64" height="84" rx="6" fill="#FFFFFF" stroke="#93C5FD" strokeWidth="2.5" />
        <path d="M80 16V22H120V16" stroke="#93C5FD" strokeWidth="2" strokeLinecap="round" />
        
        {/* Gráfico de barras no documento */}
        <rect x="78" y="70" width="8" height="18" rx="2" fill="#93C5FD" />
        <rect x="90" y="58" width="8" height="30" rx="2" fill="#3B82F6" />
        <rect x="102" y="46" width="8" height="42" rx="2" fill="#1D4ED8" />
        <rect x="114" y="64" width="8" height="24" rx="2" fill="#60A5FA" />
        
        {/* Linhas de texto simuladas na folha */}
        <line x1="78" y1="32" x2="114" y2="32" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="78" y1="38" x2="102" y2="38" stroke="#E2E8F0" strokeWidth="2" strokeLinecap="round" />

        {/* Calculadora em primeiro plano */}
        <rect x="24" y="32" width="54" height="74" rx="8" fill="#1E3A8A" stroke="#1E40AF" strokeWidth="2" />
        {/* Visor digital */}
        <rect x="32" y="42" width="38" height="16" rx="3" fill="#DBEAFE" />
        <text x="64" y="54" fill="#1E3A8A" fontSize="9" fontWeight="700" textAnchor="end" fontFamily="monospace">
          R$ CLT
        </text>

        {/* Teclas da calculadora */}
        <rect x="32" y="64" width="8" height="8" rx="2" fill="#60A5FA" />
        <rect x="42" y="64" width="8" height="8" rx="2" fill="#93C5FD" />
        <rect x="52" y="64" width="8" height="8" rx="2" fill="#93C5FD" />
        <rect x="62" y="64" width="8" height="8" rx="2" fill="#F59E0B" />

        <rect x="32" y="76" width="8" height="8" rx="2" fill="#DBEAFE" />
        <rect x="42" y="76" width="8" height="8" rx="2" fill="#DBEAFE" />
        <rect x="52" y="76" width="8" height="8" rx="2" fill="#DBEAFE" />
        <rect x="62" y="76" width="8" height="8" rx="2" fill="#3B82F6" />

        <rect x="32" y="88" width="8" height="8" rx="2" fill="#DBEAFE" />
        <rect x="42" y="88" width="8" height="8" rx="2" fill="#DBEAFE" />
        <rect x="52" y="88" width="18" height="8" rx="2" fill="#10B981" />
      </svg>
    </div>
  );
}

export function SalarioLiquidoIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#F3E8FF] rounded-t-xl overflow-hidden relative ${className}`}>
      {/* Elementos decorativos de fundo */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-purple-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-purple-100/50 pointer-events-none" />

      {/* SVG de Cédulas de Salário, Moedas e Holerite */}
      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        {/* Recibo / Contracheque ao Fundo */}
        <rect x="34" y="20" width="70" height="84" rx="6" fill="#FFFFFF" stroke="#D8B4FE" strokeWidth="2" />
        <rect x="40" y="28" width="58" height="8" rx="2" fill="#F3E8FF" />
        <line x1="42" y1="44" x2="80" y2="44" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <line x1="88" y1="44" x2="96" y2="44" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        <line x1="42" y1="52" x2="72" y2="52" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <line x1="88" y1="52" x2="96" y2="52" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        <line x1="42" y1="60" x2="68" y2="60" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        <line x1="88" y1="60" x2="96" y2="60" stroke="#EF4444" strokeWidth="2" strokeLinecap="round" />
        
        {/* Tarja de Salário Líquido no rodapé do holerite */}
        <rect x="38" y="74" width="62" height="18" rx="4" fill="#0A2540" />
        <text x="44" y="86" fill="#A7F3D0" fontSize="8" fontWeight="700" fontFamily="sans-serif">
          LÍQUIDO R$
        </text>

        {/* Cédula de Real verde em primeiro plano */}
        <g transform="translate(68, 48) rotate(-8)">
          <rect x="0" y="0" width="64" height="38" rx="4" fill="#10B981" stroke="#059669" strokeWidth="2" />
          <rect x="4" y="4" width="56" height="30" rx="2" fill="#34D399" />
          <circle cx="32" cy="19" r="10" fill="#059669" />
          <text x="32" y="23" fill="#FFFFFF" fontSize="12" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            $
          </text>
          <text x="8" y="14" fill="#065F46" fontSize="8" fontWeight="700" fontFamily="sans-serif">
            100
          </text>
          <text x="56" y="30" fill="#065F46" fontSize="8" fontWeight="700" textAnchor="end" fontFamily="sans-serif">
            100
          </text>
        </g>

        {/* Moedas douradas de Real empilhadas à direita */}
        <g transform="translate(112, 70)">
          <ellipse cx="14" cy="24" rx="14" ry="5" fill="#D97706" />
          <ellipse cx="14" cy="21" rx="14" ry="5" fill="#F59E0B" />
          <ellipse cx="14" cy="18" rx="14" ry="5" fill="#D97706" />
          <ellipse cx="14" cy="15" rx="14" ry="5" fill="#FBBF24" />
          <ellipse cx="14" cy="12" rx="14" ry="5" fill="#D97706" />
          <ellipse cx="14" cy="9" rx="14" ry="5" fill="#FDE68A" stroke="#F59E0B" strokeWidth="1" />
          <text x="14" y="12" fill="#B45309" fontSize="7" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
            R$
          </text>
        </g>
      </svg>
    </div>
  );
}

export function WhatsAppIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#E8F8F0] rounded-t-xl overflow-hidden relative ${className}`}>
      {/* Elementos decorativos */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-emerald-100/60 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-emerald-100/40 pointer-events-none" />

      {/* SVG do Celular com Balões de Conversa e WhatsApp */}
      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        {/* Smartphone */}
        <rect x="48" y="16" width="64" height="92" rx="12" fill="#1F2937" stroke="#111827" strokeWidth="2.5" />
        <rect x="52" y="24" width="56" height="76" rx="6" fill="#F9FAFB" />
        {/* Câmera frontal / Speaker */}
        <rect x="72" y="19" width="16" height="3" rx="1.5" fill="#4B5563" />

        {/* Balão 1 (Esquerda - Cinza) */}
        <rect x="56" y="32" width="34" height="14" rx="4" fill="#E5E7EB" />
        <line x1="60" y1="37" x2="84" y2="37" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />
        <line x1="60" y1="41" x2="76" y2="41" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />

        {/* Balão 2 (Direita - Verde WhatsApp) */}
        <rect x="68" y="50" width="36" height="16" rx="4" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1" />
        <line x1="72" y1="56" x2="98" y2="56" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />
        <line x1="72" y1="61" x2="90" y2="61" stroke="#16A34A" strokeWidth="2" strokeLinecap="round" />

        {/* Balão 3 (Esquerda - Resposta) */}
        <rect x="56" y="70" width="30" height="12" rx="4" fill="#E5E7EB" />
        <line x1="60" y1="75" x2="80" y2="75" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />

        {/* Ícone flutuante do WhatsApp em 3D sutil */}
        <g transform="translate(94, 46)">
          <circle cx="20" cy="20" r="18" fill="#25D366" stroke="#FFFFFF" strokeWidth="2.5" filter="drop-shadow(0 2px 4px rgba(0,0,0,0.15))" />
          <path
            d="M20 9C13.925 9 9 13.925 9 20C9 22.046 9.56 23.96 10.536 25.603L9.5 29.5L13.526 28.468C15.109 29.394 16.993 29.932 19.004 29.932C25.079 29.932 30.004 25.007 30.004 18.932C30.004 12.857 25.079 9 20 9Z"
            fill="#25D366"
          />
          <path
            d="M26.2 23.3C25.9 24.1 24.7 24.8 23.8 25C23.2 25.1 22.4 25.2 19.6 24C16 22.5 13.7 18.8 13.5 18.5C13.3 18.2 12 16.5 12 14.8C12 13.1 12.9 12.2 13.2 11.9C13.5 11.6 13.9 11.5 14.3 11.5C14.4 11.5 14.6 11.5 14.7 11.5C15.1 11.5 15.3 11.6 15.5 12.1C15.8 12.8 16.4 14.3 16.5 14.4C16.6 14.6 16.6 14.8 16.5 15C16.4 15.2 16.3 15.3 16.1 15.5C16 15.7 15.8 15.8 15.7 16C15.5 16.2 15.3 16.4 15.5 16.8C15.7 17.2 16.5 18.5 17.7 19.6C19.2 20.9 20.4 21.3 20.8 21.5C21.1 21.6 21.4 21.6 21.6 21.3C21.9 21 22.2 20.5 22.5 20.1C22.8 19.7 23.1 19.8 23.4 19.9C23.7 20 25.4 20.8 25.7 21C26 21.2 26.2 21.3 26.3 21.4C26.4 21.7 26.4 22.5 26.2 23.3Z"
            fill="#FFFFFF"
          />
        </g>
      </svg>
    </div>
  );
}

export function ObjetivoIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#FEF9E7] rounded-t-xl overflow-hidden relative ${className}`}>
      {/* Elementos decorativos */}
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-amber-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-amber-100/40 pointer-events-none" />

      {/* SVG da Folha de Currículo A4 com Avatar e Caneta */}
      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        {/* Folha de Currículo A4 */}
        <rect x="42" y="14" width="76" height="96" rx="6" fill="#FFFFFF" stroke="#FDE68A" strokeWidth="2.5" />
        
        {/* Avatar redondo no topo do currículo */}
        <circle cx="60" cy="32" r="10" fill="#FEF3C7" stroke="#F59E0B" strokeWidth="1.5" />
        {/* Silhueta de avatar */}
        <circle cx="60" cy="30" r="4" fill="#D97706" />
        <path d="M53 38C53 35.5 56 34 60 34C64 34 67 35.5 67 38" stroke="#D97706" strokeWidth="1.5" strokeLinecap="round" />

        {/* Linhas de cabeçalho (Nome e contato) */}
        <line x1="76" y1="28" x2="108" y2="28" stroke="#1F2937" strokeWidth="3" strokeLinecap="round" />
        <line x1="76" y1="36" x2="98" y2="36" stroke="#9CA3AF" strokeWidth="2" strokeLinecap="round" />

        {/* Tarja de Seção: OBJETIVO */}
        <rect x="50" y="48" width="60" height="7" rx="2" fill="#FEF08A" />
        <line x1="53" y1="51.5" x2="72" y2="51.5" stroke="#B45309" strokeWidth="2" strokeLinecap="round" />

        {/* Parágrafo do Objetivo em destaque */}
        <line x1="50" y1="62" x2="108" y2="62" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" />
        <line x1="50" y1="68" x2="104" y2="68" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" />
        <line x1="50" y1="74" x2="90" y2="74" stroke="#4B5563" strokeWidth="2" strokeLinecap="round" />

        {/* Tarja de Experiência */}
        <rect x="50" y="84" width="45" height="5" rx="1.5" fill="#E5E7EB" />
        <line x1="50" y1="94" x2="108" y2="94" stroke="#CBD5E1" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="50" y1="99" x2="96" y2="99" stroke="#E2E8F0" strokeWidth="1.5" strokeLinecap="round" />

        {/* Caneta / Marcador em diagonal escrevendo */}
        <g transform="translate(100, 38) rotate(42)">
          <rect x="0" y="0" width="8" height="34" rx="2" fill="#4B5563" />
          <polygon points="0,34 8,34 4,42" fill="#D97706" />
          <rect x="0" y="8" width="8" height="6" fill="#F59E0B" />
        </g>
      </svg>
    </div>
  );
}

/**
 * Mini ícone estilizado para sidebar e cards compactos
 */
interface ToolMiniIconProps {
  color: 'blue' | 'green' | 'amber' | 'red' | 'purple';
  icon: 'calc' | 'chat' | 'doc' | 'trend' | 'money';
  className?: string;
}

export function ToolMiniIcon({ color, icon, className = "w-10 h-10" }: ToolMiniIconProps) {
  const bgColors = {
    blue: "bg-blue-50 text-blue-600 border-blue-200",
    green: "bg-emerald-50 text-emerald-600 border-emerald-200",
    amber: "bg-amber-50 text-amber-600 border-amber-200",
    red: "bg-rose-50 text-rose-600 border-rose-200",
    purple: "bg-purple-50 text-purple-600 border-purple-200",
  };

  return (
    <div className={`inline-flex items-center justify-center rounded-lg border font-semibold ${bgColors[color]} ${className}`}>
      {icon === 'calc' && (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="4" y="2" width="16" height="20" rx="2" />
          <line x1="8" y1="6" x2="16" y2="6" />
          <line x1="8" y1="10" x2="10" y2="10" />
          <line x1="14" y1="10" x2="16" y2="10" />
          <line x1="8" y1="14" x2="10" y2="14" />
          <line x1="14" y1="14" x2="16" y2="14" />
          <line x1="8" y1="18" x2="16" y2="18" />
        </svg>
      )}
      {icon === 'money' && (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <rect x="2" y="6" width="20" height="12" rx="2" />
          <circle cx="12" cy="12" r="3" />
          <path d="M6 12h.01M18 12h.01" />
        </svg>
      )}
      {icon === 'chat' && (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
        </svg>
      )}
      {icon === 'doc' && (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      )}
      {icon === 'trend' && (
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      )}
    </div>
  );
}

export function CurriculoAtsIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#EEF3FA] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-blue-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-blue-100/50 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="42" y="14" width="76" height="92" rx="6" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2" />
        <rect x="52" y="24" width="56" height="6" rx="2" fill="#0A2540" />
        <line x1="52" y1="36" x2="108" y2="36" stroke="#BA2221" strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="46" x2="108" y2="46" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="53" x2="96" y2="53" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="64" x2="108" y2="64" stroke="#0A2540" strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="72" x2="104" y2="72" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="79" x2="90" y2="79" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="52" y1="90" x2="108" y2="90" stroke="#0A2540" strokeWidth="2" strokeLinecap="round" />
        <line x1="52" y1="97" x2="94" y2="97" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="114" cy="92" r="14" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
        <path d="M108 92L112 96L120 88" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

export function ConsultaCboIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#EEF2FF] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-indigo-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-slate-200/50 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="24" y="20" width="90" height="78" rx="8" fill="#FFFFFF" stroke="#A5B4FC" strokeWidth="2.5" />
        <rect x="24" y="20" width="90" height="20" rx="8" fill="#0A2540" />
        <rect x="24" y="32" width="90" height="8" fill="#0A2540" />
        <text x="69" y="33" fill="#FFFFFF" fontSize="8.5" fontWeight="700" textAnchor="middle" fontFamily="monospace">
          CBO 5143-20
        </text>
        <rect x="34" y="50" width="52" height="7" rx="3" fill="#CBD5E1" />
        <rect x="34" y="63" width="68" height="6" rx="3" fill="#E2E8F0" />
        <rect x="34" y="75" width="44" height="12" rx="4" fill="#EEF2FF" stroke="#818CF8" strokeWidth="1.5" />
        <circle cx="114" cy="74" r="18" fill="#FFFFFF" stroke="#0A2540" strokeWidth="3.5" />
        <circle cx="114" cy="74" r="10" fill="#EEF2FF" />
        <path d="M127 87L139 99" stroke="#BA2221" strokeWidth="5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export function ComparadorProfissoesIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#FEF2F2] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-red-100/70 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-slate-200/50 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="18" y="22" width="54" height="76" rx="7" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.5" />
        <rect x="18" y="22" width="54" height="16" rx="7" fill="#0A2540" />
        <text x="45" y="33" fill="#FFFFFF" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          CARGO A
        </text>
        <rect x="26" y="48" width="38" height="8" rx="3" fill="#DBEAFE" />
        <rect x="26" y="62" width="30" height="7" rx="3" fill="#93C5FD" />
        <rect x="26" y="75" width="34" height="7" rx="3" fill="#10B981" />

        <rect x="88" y="22" width="54" height="76" rx="7" fill="#FFFFFF" stroke="#BA2221" strokeWidth="2.5" />
        <rect x="88" y="22" width="54" height="16" rx="7" fill="#BA2221" />
        <text x="115" y="33" fill="#FFFFFF" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          CARGO B
        </text>
        <rect x="96" y="48" width="38" height="8" rx="3" fill="#FEE2E2" />
        <rect x="96" y="62" width="38" height="7" rx="3" fill="#FCA5A5" />
        <rect x="96" y="75" width="26" height="7" rx="3" fill="#0A2540" />

        <circle cx="80" cy="60" r="11" fill="#0A2540" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="80" y="63" fill="#FFFFFF" fontSize="8" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          VS
        </text>
      </svg>
    </div>
  );
}

export function PisPasepIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#ECFDF5] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-emerald-100/80 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-teal-100/60 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="28" y="20" width="84" height="82" rx="8" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.5" />
        <rect x="28" y="20" width="84" height="22" rx="8" fill="#0A2540" />
        <circle cx="46" cy="20" r="4" fill="#BA2221" />
        <circle cx="94" cy="20" r="4" fill="#BA2221" />
        <text x="70" y="34" fill="#FFFFFF" fontSize="9" fontWeight="700" textAnchor="middle" fontFamily="sans-serif">
          PIS / PASEP
        </text>
        <rect x="38" y="52" width="18" height="12" rx="3" fill="#D1FAE5" />
        <rect x="61" y="52" width="18" height="12" rx="3" fill="#D1FAE5" />
        <rect x="84" y="52" width="18" height="12" rx="3" fill="#10B981" />
        <rect x="38" y="70" width="64" height="8" rx="3" fill="#E2E8F0" />
        <rect x="38" y="84" width="44" height="8" rx="3" fill="#CBD5E1" />

        <circle cx="118" cy="78" r="20" fill="#10B981" stroke="#FFFFFF" strokeWidth="3" />
        <text x="118" y="82" fill="#FFFFFF" fontSize="11" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          R$
        </text>
      </svg>
    </div>
  );
}

export function CltVsMeiIllustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#FEF2F2] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-rose-100/80 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-slate-200/60 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="18" y="24" width="54" height="74" rx="7" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.5" />
        <rect x="18" y="24" width="54" height="18" rx="7" fill="#0A2540" />
        <text x="45" y="36" fill="#FFFFFF" fontSize="9" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          CLT
        </text>
        <rect x="26" y="50" width="38" height="7" rx="3" fill="#DBEAFE" />
        <rect x="26" y="62" width="32" height="7" rx="3" fill="#10B981" />
        <rect x="26" y="74" width="38" height="7" rx="3" fill="#CBD5E1" />

        <rect x="88" y="24" width="54" height="74" rx="7" fill="#FFFFFF" stroke="#BA2221" strokeWidth="2.5" />
        <rect x="88" y="24" width="54" height="18" rx="7" fill="#BA2221" />
        <text x="115" y="36" fill="#FFFFFF" fontSize="9" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          MEI
        </text>
        <rect x="96" y="50" width="38" height="7" rx="3" fill="#FEE2E2" />
        <rect x="96" y="62" width="38" height="7" rx="3" fill="#FCA5A5" />
        <rect x="96" y="74" width="26" height="7" rx="3" fill="#0A2540" />

        <circle cx="80" cy="61" r="12" fill="#0A2540" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="80" y="64" fill="#FFFFFF" fontSize="8" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          X
        </text>
      </svg>
    </div>
  );
}

export function Escala6x1Illustration({ className = "w-full h-36" }: IllustrationProps) {
  return (
    <div className={`flex items-center justify-center bg-[#EFF6FF] rounded-t-xl overflow-hidden relative ${className}`}>
      <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-blue-100/80 pointer-events-none" />
      <div className="absolute -left-2 -top-2 w-16 h-16 rounded-full bg-sky-100/70 pointer-events-none" />

      <svg
        viewBox="0 0 160 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-28 w-auto relative z-10 drop-shadow-sm select-none"
        aria-hidden="true"
      >
        <rect x="20" y="22" width="88" height="76" rx="8" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.5" />
        <rect x="20" y="22" width="88" height="20" rx="8" fill="#0A2540" />
        <text x="64" y="35" fill="#FFFFFF" fontSize="9" fontWeight="800" textAnchor="middle" fontFamily="sans-serif">
          6x1 → 5x2
        </text>
        <rect x="30" y="50" width="12" height="12" rx="3" fill="#0A2540" />
        <rect x="46" y="50" width="12" height="12" rx="3" fill="#0A2540" />
        <rect x="62" y="50" width="12" height="12" rx="3" fill="#0A2540" />
        <rect x="78" y="50" width="12" height="12" rx="3" fill="#10B981" />
        <rect x="30" y="68" width="60" height="7" rx="3" fill="#DBEAFE" />
        <rect x="30" y="80" width="42" height="7" rx="3" fill="#BA2221" />

        <circle cx="116" cy="72" r="22" fill="#FFFFFF" stroke="#0A2540" strokeWidth="2.5" />
        <path d="M116 58V72L126 78" stroke="#BA2221" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
