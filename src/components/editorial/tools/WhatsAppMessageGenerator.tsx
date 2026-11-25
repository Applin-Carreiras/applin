"use client";

import { useState } from "react";
import { MessageSquare, Copy, Check, ExternalLink, RotateCcw } from "lucide-react";

type SituacaoVaga = "anuncio" | "primeiro_emprego" | "indicacao" | "experiente" | "followup";

export default function WhatsAppMessageGenerator() {
  const [situacao, setSituacao] = useState<SituacaoVaga>("anuncio");
  const [nome, setNome] = useState<string>("Carlos Silva");
  const [vaga, setVaga] = useState<string>("Auxiliar de Serviços Gerais");
  const [empresa, setEmpresa] = useState<string>("Comercial Santos");
  const [indicador, setIndicador] = useState<string>("Marcos Pereira");
  const [copiado, setCopiado] = useState<boolean>(false);

  const gerarMensagem = (): string => {
    const nomeLimpo = nome.trim() || "Candidato";
    const vagaLimpa = vaga.trim() || "a vaga disponível";
    const empresaLimpa = empresa.trim();
    const paraEmpresa = empresaLimpa ? ` na *${empresaLimpa}*` : "";

    switch (situacao) {
      case "anuncio":
        return `Olá! Me chamo *${nomeLimpo}* e vi o anúncio para a vaga de *${vagaLimpa}*${paraEmpresa}.\n\nTenho grande interesse na oportunidade, disponibilidade imediata de horário e estou anexando meu currículo atualizado em PDF para análise.\n\nFico à total disposição para uma entrevista. Muito obrigado pela atenção!`;

      case "primeiro_emprego":
        return `Olá! Meu nome é *${nomeLimpo}* e gostaria de me candidatar à vaga de *${vagaLimpa}*${paraEmpresa}.\n\nEstou em busca da minha primeira oportunidade profissional. Sou pontual, dedicado e tenho muita facilidade e disposição para aprender as rotinas do cargo.\n\nSegue em anexo o meu currículo completo em formato PDF. Agradeço desde já pela oportunidade!`;

      case "indicacao":
        return `Olá! Tudo bem? Me chamo *${nomeLimpo}*. Fui recomendado(a) por *${indicador.trim() || "um colega"}* para a vaga de *${vagaLimpa}*${paraEmpresa}.\n\nTenho experiência prática na função, perfil responsável e disponibilidade para início imediato.\n\nEstou enviando em anexo o meu currículo em PDF com o histórico das minhas atividades. Fico à disposição para conversar!`;

      case "experiente":
        return `Olá! Meu nome é *${nomeLimpo}* e tenho interesse na posição de *${vagaLimpa}*${paraEmpresa}.\n\nPossuo sólida trajetória na área, com foco em pontualidade, organização e execução de rotinas com autonomia e segurança.\n\nAnexo meu currículo atualizado para sua avaliação. Desde já, agradeço pela atenção e coloco-me à disposição!`;

      case "followup":
        return `Olá! Tudo bem? Me chamo *${nomeLimpo}*. Enviei meu currículo recentemente para a vaga de *${vagaLimpa}*${paraEmpresa} e gostaria de confirmar se as informações foram recebidas com sucesso.\n\nReitero meu total interesse na oportunidade e permaneço à disposição caso necessitem de dados adicionais. Muito obrigado!`;
    }
  };

  const textoGerado = gerarMensagem();

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(textoGerado);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    }
  };

  const linkWhatsApp = `https://api.whatsapp.com/send?text=${encodeURIComponent(textoGerado)}`;

  const handleLimpar = () => {
    setNome("");
    setVaga("");
    setEmpresa("");
    setIndicador("");
  };

  return (
    <div className="space-y-8">
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xs">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-zinc-950 dark:text-zinc-50 mb-6">
          Preencha os dados da oportunidade
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Situação */}
          <div className="sm:col-span-2">
            <label htmlFor="situacao" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Qual é a situação da candidatura?
            </label>
            <select
              id="situacao"
              value={situacao}
              onChange={(e) => setSituacao(e.target.value as SituacaoVaga)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="anuncio">Vaga Anunciada (Vi o anúncio e quero me candidatar)</option>
              <option value="primeiro_emprego">Primeiro Emprego / Jovem Aprendiz (Sem experiência formal)</option>
              <option value="indicacao">Indicação (Fui indicado por um amigo ou conhecido)</option>
              <option value="experiente">Profissional Experiente / 45+ (Foco na bagagem e estabilidade)</option>
              <option value="followup">Acompanhamento (Saber se receberam o currículo enviado)</option>
            </select>
          </div>

          {/* Nome */}
          <div>
            <label htmlFor="nome" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Seu Nome Completo
            </label>
            <input
              id="nome"
              type="text"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              placeholder="Ex: Carlos Silva"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Vaga Pretendida */}
          <div>
            <label htmlFor="vaga" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Cargo ou Função Desejada
            </label>
            <input
              id="vaga"
              type="text"
              value={vaga}
              onChange={(e) => setVaga(e.target.value)}
              placeholder="Ex: Auxiliar de Limpeza / Porteiro"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Empresa */}
          <div>
            <label htmlFor="empresa" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Nome da Empresa ou Comércio (Opcional)
            </label>
            <input
              id="empresa"
              type="text"
              value={empresa}
              onChange={(e) => setEmpresa(e.target.value)}
              placeholder="Ex: Supermercado Central"
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>

          {/* Quem indicou (quando aplicável) */}
          {situacao === "indicacao" && (
            <div>
              <label htmlFor="indicador" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
                Nome da Pessoa que Indicou
              </label>
              <input
                id="indicador"
                type="text"
                value={indicador}
                onChange={(e) => setIndicador(e.target.value)}
                placeholder="Ex: Marcos Pereira"
                className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              />
            </div>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Limpar campos</span>
          </button>
        </div>
      </div>

      {/* ─── Mensagem Gerada Pronta para Cópia ─── */}
      <section className="rounded-2xl border-2 border-[#0A2540]/20 dark:border-white/10 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-sm">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-[#25D366]" />
            <h3 className="font-serif text-lg font-bold text-zinc-950 dark:text-zinc-50">
              Mensagem Gerada (Pronta para Enviar)
            </h3>
          </div>
          <span className="text-xs text-zinc-500">Formatação pronta com negritos</span>
        </div>

        <div className="rounded-xl border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800/80 p-5 font-mono text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200 whitespace-pre-line select-all">
          {textoGerado}
        </div>

        {/* Botões de Ação */}
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={handleCopiar}
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#0A2540] px-6 py-3 text-base font-bold text-white shadow-xs hover:bg-[#061526] transition-colors cursor-pointer"
          >
            {copiado ? (
              <>
                <Check className="h-5 w-5 text-emerald-400" />
                <span>Mensagem Copiada!</span>
              </>
            ) : (
              <>
                <Copy className="h-5 w-5" />
                <span>Copiar Mensagem</span>
              </>
            )}
          </button>

          <a
            href={linkWhatsApp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-[#25D366] px-6 py-3 text-base font-bold text-white shadow-xs hover:bg-[#20ba5a] transition-colors cursor-pointer"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Abrir no WhatsApp</span>
          </a>
        </div>
      </section>
    </div>
  );
}
