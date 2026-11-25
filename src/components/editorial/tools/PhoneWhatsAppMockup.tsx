'use client';

import React, { useState } from 'react';
import { Copy, Check, Send, CheckCheck, Phone, Video, MoreVertical } from 'lucide-react';

interface PhoneWhatsAppMockupProps {
  message: string;
  recruiterName?: string;
  companyName?: string;
  onCopySuccess?: () => void;
}

export function PhoneWhatsAppMockup({
  message,
  recruiterName,
  companyName,
  onCopySuccess,
}: PhoneWhatsAppMockupProps) {
  const [copied, setCopied] = useState(false);

  const displayName = recruiterName?.trim()
    ? recruiterName.trim()
    : companyName?.trim()
    ? `Recrutador (${companyName.trim()})`
    : 'Recrutador / Empresa';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      if (onCopySuccess) onCopySuccess();
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Fallback
    }
  };

  const whatsappShareUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`;

  return (
    <div className="flex flex-col items-center w-full max-w-sm mx-auto">
      {/* Moldura do Celular */}
      <div className="w-full bg-slate-900 rounded-[2.5rem] p-3 shadow-2xl border-4 border-slate-800 relative">
        {/* Entalhe Superior / Speaker */}
        <div className="absolute top-5 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-20 flex items-center justify-center">
          <div className="w-10 h-1.5 bg-slate-800 rounded-full" />
          <div className="w-2.5 h-2.5 bg-slate-900 rounded-full ml-3 border border-slate-700/50" />
        </div>

        {/* Tela do Celular */}
        <div className="w-full bg-[#EFEAE2] rounded-[2rem] overflow-hidden flex flex-col h-[520px] relative border border-slate-700/30">
          {/* Barra de Status */}
          <div className="bg-[#005C4B] text-white/90 px-6 pt-3 pb-1 text-[11px] font-medium flex justify-between items-center z-10 select-none">
            <span>09:41</span>
            <div className="flex items-center gap-1.5 text-[10px]">
              <span>4G</span>
              <span>100%</span>
            </div>
          </div>

          {/* Cabeçalho do WhatsApp */}
          <div className="bg-[#008069] text-white px-3 py-2.5 flex items-center justify-between shadow-md z-10">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-slate-200 border border-white/30 flex items-center justify-center text-slate-700 font-bold text-xs uppercase flex-shrink-0">
                {displayName.charAt(0) || 'R'}
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-sm leading-tight truncate text-white">
                  {displayName}
                </p>
                <p className="text-[11px] text-emerald-100/90 leading-tight">online</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-white/90">
              <Video className="w-4 h-4 cursor-pointer hover:text-white" />
              <Phone className="w-4 h-4 cursor-pointer hover:text-white" />
              <MoreVertical className="w-4 h-4 cursor-pointer hover:text-white" />
            </div>
          </div>

          {/* Área de Conversa (Wallpaper do WhatsApp) */}
          <div className="flex-1 p-3 overflow-y-auto space-y-3 bg-[#EFEAE2] relative">
            {/* Aviso de Criptografia */}
            <div className="text-center my-1">
              <span className="inline-block bg-[#FFEECD] text-[#54656F] text-[10px] px-2.5 py-1 rounded-md shadow-xs leading-relaxed max-w-[90%]">
                🔒 As mensagens são protegidas com criptografia de ponta a ponta.
              </span>
            </div>

            {/* Balão de Mensagem Gerada (Estilo Balão do Usuário) */}
            <div className="flex justify-end">
              <div className="bg-[#D9FDD3] text-slate-900 rounded-lg rounded-tr-none px-3.5 py-2.5 max-w-[92%] shadow-sm relative text-xs leading-relaxed whitespace-pre-wrap font-sans border border-emerald-200/40">
                {message ? (
                  message
                ) : (
                  <span className="text-slate-400 italic">
                    Preencha os campos ao lado para visualizar a mensagem formatada aqui em tempo real...
                  </span>
                )}
                <div className="flex items-center justify-end gap-1 mt-1 text-[10px] text-slate-500">
                  <span>Agora</span>
                  <CheckCheck className="w-3.5 h-3.5 text-sky-500" />
                </div>
              </div>
            </div>
          </div>

          {/* Barra inferior simulada de digitação */}
          <div className="bg-[#F0F2F5] px-2 py-1.5 border-t border-slate-200/80 flex items-center gap-2">
            <div className="flex-1 bg-white rounded-full px-3 py-1.5 text-xs text-slate-400 border border-slate-200">
              Mensagem
            </div>
            <div className="w-8 h-8 rounded-full bg-[#00A884] text-white flex items-center justify-center">
              <Send className="w-3.5 h-3.5 -ml-0.5" />
            </div>
          </div>
        </div>
      </div>

      {/* Botões de Ação Táteis Abaixo do Mockup */}
      <div className="w-full mt-4 space-y-2">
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
              Mensagem Copiada com Sucesso!
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              Copiar Mensagem
            </>
          )}
        </button>

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-2.5 px-4 rounded-xl font-semibold text-xs bg-[#25D366] hover:bg-[#1EBE5D] text-white transition-all flex items-center justify-center gap-2 shadow-sm text-center"
        >
          <Send className="w-4 h-4" />
          Enviar Direto para o WhatsApp
        </a>
      </div>
    </div>
  );
}
