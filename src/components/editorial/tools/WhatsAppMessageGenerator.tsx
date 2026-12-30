"use client";

import { trackToolCompleted } from "@/lib/analytics/posthog";

import React, { useState, useRef } from "react";
import { MessageSquare, Copy, Check, Send, RotateCcw, HelpCircle, ShieldCheck } from "lucide-react";
import ToolSharePrompt from "./ToolSharePrompt";
import ToolNextStepsCard from "./ToolNextStepsCard";

type SituacaoVaga = "anuncio" | "primeiro_emprego" | "indicacao" | "experiente" | "followup";

export default function WhatsAppMessageGenerator() {
  const [situacao, setSituacao] = useState<SituacaoVaga>("anuncio");
  const [nome, setNome] = useState<string>("Carlos Silva");
  const [vaga, setVaga] = useState<string>("Auxiliar de Serviços Gerais");
  const [empresa, setEmpresa] = useState<string>("Comercial Santos");
  const [indicador, setIndicador] = useState<string>("Marcos Pereira");
  const [destaque, setDestaque] = useState<string>("Tenho disponibilidade de horário imediata e fácil acesso ao local");

  const [mensagemGerada, setMensagemGerada] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const montarMensagem = (): string => {
    const nomeLimpo = nome.trim() || "Candidato";
    const vagaLimpa = vaga.trim() || "a vaga disponível";
    const empresaLimpa = empresa.trim();
    const paraEmpresa = empresaLimpa ? ` na *${empresaLimpa}*` : "";
    const textoDestaque = destaque.trim() ? `\n\n*Destaque:* ${destaque.trim()}` : "";

    switch (situacao) {
      case "anuncio":
        return `Olá! Me chamo *${nomeLimpo}* e vi o anúncio para a vaga de *${vagaLimpa}*${paraEmpresa}.${textoDestaque}\n\nTenho grande interesse na oportunidade, disponibilidade imediata de horário e estou anexando meu currículo atualizado em PDF para análise.\n\nFico à total disposição para uma entrevista. Muito obrigado pela atenção!`;

      case "primeiro_emprego":
        return `Olá! Meu nome é *${nomeLimpo}* e gostaria de me candidatar à vaga de *${vagaLimpa}*${paraEmpresa}.${textoDestaque}\n\nEstou em busca da minha primeira oportunidade profissional. Sou pontual, dedicado e tenho muita facilidade e disposição para aprender as rotinas do cargo.\n\nSegue em anexo o meu currículo completo em formato PDF. Agradeço desde já pela oportunidade!`;

      case "indicacao":
        return `Olá! Tudo bem? Me chamo *${nomeLimpo}*. Fui recomendado(a) por *${indicador.trim() || "um colega"}* para a vaga de *${vagaLimpa}*${paraEmpresa}.${textoDestaque}\n\nTenho experiência prática na função, perfil responsável e disponibilidade para início imediato.\n\nEstou enviando em anexo o meu currículo em PDF com o histórico das minhas atividades. Fico à disposição para conversar!`;

      case "experiente":
        return `Olá! Meu nome é *${nomeLimpo}* e tenho interesse na posição de *${vagaLimpa}*${paraEmpresa}.${textoDestaque}\n\nPossuo sólida trajetória na área, com foco em pontualidade, organização e execução de rotinas com autonomia e segurança.\n\nAnexo meu currículo atualizado para sua avaliação. Desde já, agradeço pela atenção e coloco-me à disposição!`;

      case "followup":
        return `Olá! Tudo bem? Me chamo *${nomeLimpo}*. Enviei meu currículo recentemente para a vaga de *${vagaLimpa}*${paraEmpresa} e gostaria de confirmar se as informações foram recebidas com sucesso.\n\nReitero meu total interesse na oportunidade e permaneço à disposição caso necessitem de dados adicionais. Muito obrigado!`;
    }
  };

  const handleGerar = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const msg = montarMensagem();
    setMensagemGerada(msg);

    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleLimpar = () => {
    setNome("");
    setVaga("");
    setEmpresa("");
    setIndicador("");
    setDestaque("");
    setMensagemGerada(null);
  };

  const handleCopiar = async () => {
    if (!mensagemGerada) return;
    try {
      await navigator.clipboard.writeText(mensagemGerada);
      setCopiado(true);
      trackToolCompleted("gerador-mensagem-whatsapp", "copy_message");
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback
    }
  };

  const whatsappShareUrl = mensagemGerada
    ? `https://api.whatsapp.com/send?text=${encodeURIComponent(mensagemGerada)}`
    : "#";

  return (
    <div className="space-y-8">
      {/* ─── 1. Formulário em Grade de 2 Colunas (IHC / InfoMoney) ─── */}
      <form onSubmit={handleGerar} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Situação */}
          <div className="md:col-span-2">
            <label
              htmlFor="situacao"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Situação da candidatura</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Ajusta o tom da mensagem entre formal, direto ao ponto ou introdução por indicação"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <select
              id="situacao"
              value={situacao}
              onChange={(e) => setSituacao(e.target.value as SituacaoVaga)}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            >
              <option value="anuncio">Vaga Anunciada (Vi o anúncio e quero me candidatar)</option>
              <option value="primeiro_emprego">Primeiro Emprego / Jovem Aprendiz (Sem experiência formal)</option>
              <option value="indicacao">Indicação (Fui indicado por um colega ou amigo)</option>
              <option value="experiente">Profissional Experiente / 45+ (Foco na maturidade e bagagem)</option>
              <option value="followup">Acompanhamento (Saber se receberam o currículo enviado)</option>
            </select>
          </div>

          {/* Nome do Candidato */}
          <div>
            <label
              htmlFor="nome"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              Seu nome completo
            </label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Carlos Silva"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Vaga Desejada */}
          <div>
            <label
              htmlFor="vaga"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              Cargo ou vaga desejada
            </label>
            <input
              id="vaga"
              type="text"
              value={vaga}
              onChange={(e) => setVaga(e.target.value)}
              placeholder="Ex: Auxiliar de Serviços Gerais"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Nome da Empresa ou Recrutador */}
          <div>
            <label
              htmlFor="empresa"
              className="block text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              Nome da empresa ou recrutador (opcional)
            </label>
            <input
              id="empresa"
              type="text"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Ex: Comercial Santos ou Dra. Fernanda"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>

          {/* Quem Indicou (se for indicação) ou Destaque */}
          {situacao === "indicacao" ? (
            <div>
              <label
                htmlFor="indicador"
                className="block text-sm sm:text-base font-semibold text-slate-900 mb-2"
              >
                Nome de quem indicou você
              </label>
              <input
                id="indicador"
                type="text"
                value={indicador}
                onChange={(e) => setIndicador(e.target.value)}
                placeholder="Ex: Marcos Pereira (Supervisor de Turno)"
                className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
              />
            </div>
          ) : (
            <div>
              <label
                htmlFor="destaque"
                className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
              >
                <span>Diferencial ou ponto forte rápido</span>
                <span
                  className="text-slate-400 hover:text-slate-600 cursor-help"
                  title="Uma frase curta com disponibilidade de horário, fácil condução ou experiência prévia"
                >
                  <HelpCircle className="w-4 h-4" />
                </span>
              </label>
              <input
                id="destaque"
                type="text"
                value={destaque}
                onChange={(e) => setDestaque(e.target.value)}
                placeholder="Ex: Tenho fácil acesso ao local e disponibilidade imediata"
                className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
              />
            </div>
          )}

          {situacao === "indicacao" && (
            <div className="md:col-span-2">
              <label
                htmlFor="destaque"
                className="block text-sm sm:text-base font-semibold text-slate-900 mb-2"
              >
                Diferencial ou ponto forte rápido
              </label>
              <input
                id="destaque"
                type="text"
                value={destaque}
                onChange={(e) => setDestaque(e.target.value)}
                placeholder="Ex: Tenho 5 anos de prática e disponibilidade para escala 12x36"
                className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
              />
            </div>
          )}
        </div>

        {/* Barra de Ações: Limpar + Gerar */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors py-2 px-3 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Limpar campos</span>
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385e] text-white text-base font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            <MessageSquare className="w-5 h-5 text-emerald-400" />
            <span>Gerar mensagem profissional</span>
          </button>
        </div>
      </form>

      {/* ─── 2. Resultado Revelado Abaixo (IHC Revelação Progressiva) ─── */}
      {mensagemGerada && (
        <div
          ref={resultRef}
          className="pt-8 border-t border-slate-200 space-y-6 animate-in fade-in duration-300"
        >
          <div className="flex items-center justify-between">
            <h3 className="font-heading text-xl sm:text-2xl font-bold text-slate-950">
              Mensagem Pronta para Envio
            </h3>
            <span className="text-xs font-semibold px-2.5 py-1 bg-emerald-50 text-emerald-800 rounded-full border border-emerald-200">
              Formatação com Negritos para WhatsApp
            </span>
          </div>

          {/* Prévia da Mensagem com Balão de Chat Realista */}
          <div className="rounded-2xl bg-[#EFEAE2] p-5 sm:p-8 border border-slate-300/80 shadow-inner">
            <div className="max-w-xl mx-auto bg-white rounded-2xl rounded-tl-none p-5 sm:p-6 shadow-sm border border-slate-200/60 relative">
              <div className="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">
                Texto formatado
              </div>
              <p className="text-sm sm:text-base text-slate-800 whitespace-pre-line leading-relaxed font-sans">
                {mensagemGerada}
              </p>
              <div className="mt-3 flex justify-end text-[11px] text-slate-400 font-medium">
                09:41 · Enviado com anexo PDF
              </div>
            </div>
          </div>

          {/* Dica de Etiqueta E-E-A-T */}
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Dica de Ouro:</strong> Nunca envie apenas um arquivo solto ou um simples &ldquo;bom dia&rdquo;. Sempre envie o texto acima e, logo em seguida, anexe o arquivo do seu currículo em formato <strong>PDF</strong>. Evite enviar imagens ou fotos de papel tiradas com o celular.
            </p>
          </div>

          {/* Botões Grandes na Base (IHC Recomendação #4) */}
          <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
            <button
              type="button"
              onClick={handleCopiar}
              className="w-full sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385e] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              {copiado ? <Check className="w-5 h-5 text-emerald-400" /> : <Copy className="w-5 h-5" />}
              <span>{copiado ? "Mensagem Copiada!" : "Copiar Mensagem"}</span>
            </button>

            <a
              href={whatsappShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-semibold text-sm sm:text-base flex items-center justify-center gap-2 shadow-xs transition-all text-center"
            >
              <Send className="w-5 h-5" />
              <span>Enviar Direto para o WhatsApp</span>
            </a>
          </div>

          <ToolNextStepsCard toolSlug="gerador-mensagem-whatsapp" />

          <ToolSharePrompt
            toolSlug="gerador-mensagem-whatsapp"
            toolName="Gerador de Mensagem de WhatsApp para Vagas"
            visible={true}
            headline="Mensagem pronta! Compartilhe com quem está buscando vaga"
            description="Muita gente perde oportunidades por enviar apenas o arquivo solto. Indique esta ferramenta no WhatsApp."
          />
        </div>
      )}
    </div>
  );
}
