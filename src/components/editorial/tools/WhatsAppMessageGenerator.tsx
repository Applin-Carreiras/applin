"use client";

import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { PhoneWhatsAppMockup } from "./PhoneWhatsAppMockup";

type SituacaoVaga = "anuncio" | "primeiro_emprego" | "indicacao" | "experiente" | "followup";

export default function WhatsAppMessageGenerator() {
  const [situacao, setSituacao] = useState<SituacaoVaga>("anuncio");
  const [nome, setNome] = useState<string>("Carlos Silva");
  const [vaga, setVaga] = useState<string>("Auxiliar de Serviços Gerais");
  const [empresa, setEmpresa] = useState<string>("Comercial Santos");
  const [indicador, setIndicador] = useState<string>("Marcos Pereira");
  const [destaque, setDestaque] = useState<string>("Tenho disponibilidade de horário imediata e fácil acesso ao local");

  const gerarMensagem = (): string => {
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

  const textoGerado = gerarMensagem();

  const handleLimpar = () => {
    setNome("");
    setVaga("");
    setEmpresa("");
    setIndicador("");
    setDestaque("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ─── Coluna Esquerda: Formulário de Preenchimento (7 colunas) ─── */}
      <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-950">
              Dados da Vaga e Contato
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              A mensagem é atualizada automaticamente no celular ao lado
            </p>
          </div>

          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Limpar</span>
          </button>
        </div>

        <div className="space-y-4">
          {/* Situação */}
          <div>
            <label htmlFor="situacao" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Situação da Candidatura
            </label>
            <select
              id="situacao"
              value={situacao}
              onChange={(e) => setSituacao(e.target.value as SituacaoVaga)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="anuncio">Vaga Anunciada (Vi o anúncio e quero me candidatar)</option>
              <option value="primeiro_emprego">Primeiro Emprego / Jovem Aprendiz (Sem experiência formal)</option>
              <option value="indicacao">Indicação (Fui indicado por um amigo ou conhecido)</option>
              <option value="experiente">Profissional Experiente / 45+ (Foco na bagagem e maturidade)</option>
              <option value="followup">Acompanhamento (Saber se receberam o currículo enviado)</option>
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Nome */}
            <div>
              <label htmlFor="nome" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Seu Nome Completo
              </label>
              <input
                id="nome"
                type="text"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Carlos Silva"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>

            {/* Vaga Pretendida */}
            <div>
              <label htmlFor="vaga" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Cargo ou Função Desejada
              </label>
              <input
                id="vaga"
                type="text"
                value={vaga}
                onChange={(e) => setVaga(e.target.value)}
                placeholder="Ex: Auxiliar de Limpeza / Porteiro"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Empresa */}
            <div>
              <label htmlFor="empresa" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Nome da Empresa ou Comércio (Opcional)
              </label>
              <input
                id="empresa"
                type="text"
                value={empresa}
                onChange={(e) => setEmpresa(e.target.value)}
                placeholder="Ex: Supermercado Central"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>

            {/* Indicador quando aplicável ou Destaque */}
            {situacao === "indicacao" ? (
              <div>
                <label htmlFor="indicador" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Quem Indicou Você?
                </label>
                <input
                  id="indicador"
                  type="text"
                  value={indicador}
                  onChange={(e) => setIndicador(e.target.value)}
                  placeholder="Ex: Marcos Pereira"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="destaqueRapido" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Diferencial Principal
                </label>
                <input
                  id="destaqueRapido"
                  type="text"
                  value={destaque}
                  onChange={(e) => setDestaque(e.target.value)}
                  placeholder="Ex: Disponibilidade total de horários"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
                />
              </div>
            )}
          </div>

          {/* Destaque longo se for indicação */}
          {situacao === "indicacao" && (
            <div>
              <label htmlFor="destaque" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Diferencial Principal (Opcional)
              </label>
              <input
                id="destaque"
                type="text"
                value={destaque}
                onChange={(e) => setDestaque(e.target.value)}
                placeholder="Ex: Disponibilidade total de horários"
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          )}

          {/* Dica de Etiqueta E-E-A-T */}
          <div className="bg-blue-50/80 border border-blue-200/80 rounded-xl p-3 text-xs text-blue-900 leading-relaxed">
            <span className="font-semibold">💡 Dica de Ouro da Redação:</span> Envie sempre o currículo em formato <strong>PDF</strong> logo em seguida à mensagem. Evite enviar imagens ou fotos de papel, que perdem a formatação no WhatsApp.
          </div>
        </div>
      </div>

      {/* ─── Coluna Direita: Mockup do Smartphone (Live Preview) (5 colunas) ─── */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <PhoneWhatsAppMockup
          message={textoGerado}
          recruiterName={empresa}
          companyName={empresa}
        />
      </div>
    </div>
  );
}
