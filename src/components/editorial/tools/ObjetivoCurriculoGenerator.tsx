"use client";

import React, { useState, useRef } from "react";
import { Sparkles, Copy, Check, RotateCcw, HelpCircle, ShieldCheck } from "lucide-react";
import { CurriculoA4Mockup } from "./CurriculoA4Mockup";
import ToolSharePrompt from "./ToolSharePrompt";
import ToolNextStepsCard from "./ToolNextStepsCard";
import { trackToolCompleted } from "@/lib/analytics/posthog";

type AreaAtuacao =
  | "servicos_gerais"
  | "portaria"
  | "comercio"
  | "logistica"
  | "administrativo"
  | "motorista";

type MomentoCarreira = "experiente" | "primeiro_emprego" | "transicao" | "maduro_45";

interface OpcaoObjetivo {
  titulo: string;
  resumo: string;
  texto: string;
}

export default function ObjetivoCurriculoGenerator() {
  const [area, setArea] = useState<AreaAtuacao>("portaria");
  const [momento, setMomento] = useState<MomentoCarreira>("experiente");
  const [cargoCustom, setCargoCustom] = useState<string>("Porteiro / Controlador de Acesso");
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<number>(0);

  const [opcoesGeradas, setOpcoesGeradas] = useState<OpcaoObjetivo[] | null>(null);
  const [copiado, setCopiado] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);

  const obterOpcoes = (): OpcaoObjetivo[] => {
    switch (area) {
      case "portaria":
        if (momento === "primeiro_emprego") {
          return [
            {
              titulo: "Opção 1",
              resumo: "Direto ao ponto",
              texto:
                "Atuar como Porteiro ou Controlador de Acesso, com dedicação à identificação de visitantes, controle de entrada e saída e cumprimento das normas de segurança do condomínio.",
            },
            {
              titulo: "Opção 2",
              resumo: "Pontualidade e escalas",
              texto:
                "Busco oportunidade na portaria com disponibilidade total de horários e escalas, aplicando atenção a detalhes, postura ética e facilidade para aprender rotinas operacionais.",
            },
            {
              titulo: "Opção 3",
              resumo: "Atendimento cordial",
              texto:
                "Oportunidade como Porteiro. Comprometimento com o atendimento educado a moradores e prestadores de serviço, zelo pelo patrimônio e organização do posto de serviço.",
            },
          ];
        }
        if (momento === "maduro_45") {
          return [
            {
              titulo: "Opção 1",
              resumo: "Estabilidade e assiduidade",
              texto:
                "Porteiro com histórico de estabilidade profissional e pontualidade rigorosa. Foco na segurança preventiva, registro metódico no livro de ocorrências e respeito às regras condominiais.",
            },
            {
              titulo: "Opção 2",
              resumo: "Postura e discrição",
              texto:
                "Atuar na Portaria e Controle de Acesso, oferecendo atendimento cortês, postura discreta e responsabilidade com encomendas e movimentação de pessoas e veículos.",
            },
            {
              titulo: "Opção 3",
              resumo: "Disponibilidade 12x36",
              texto:
                "Porteiro com total prontidão para escalas 12x36 diurnas ou noturnas, priorizando a segurança dos moradores e a vigilância constante do perímetro da portaria.",
            },
          ];
        }
        return [
          {
            titulo: "Opção 1",
            resumo: "Experiência prática",
            texto:
              "Atuar como Porteiro, aplicando experiência em sistemas de interfonia, controle de veículos, recebimento de encomendas e monitoramento por câmeras (CFTV).",
          },
          {
            titulo: "Opção 2",
            resumo: "Condomínios e edifícios",
            texto:
              "Posição na portaria para assegurar o cumprimento rigoroso dos procedimentos de acesso, atendimento ágil a prestadores de serviço e cordialidade com moradores.",
          },
          {
            titulo: "Opção 3",
            resumo: "Segurança patrimonial",
            texto:
              "Porteiro com vivência em postos de serviço movimentados, habituado a rondas de checagem, livro de registros e triagem segura de visitantes.",
          },
        ];

      case "servicos_gerais":
        if (momento === "primeiro_emprego") {
          return [
            {
              titulo: "Opção 1",
              resumo: "Disposição e energia",
              texto:
                "Auxiliar de Serviços Gerais. Disposição para trabalhar, facilidade para seguir orientações de limpeza e zelo pela conservação e higiene do ambiente de trabalho.",
            },
            {
              titulo: "Opção 2",
              resumo: "Cuidados e organização",
              texto:
                "Atuar na área de conservação e limpeza, com pontualidade, dedicação no manejo correto de materiais e disponibilidade para início imediato.",
            },
            {
              titulo: "Opção 3",
              resumo: "Apoio operacional",
              texto:
                "Busco vaga em serviços gerais para colaborar na manutenção predial, limpeza rotineira e suporte aos demais setores da empresa.",
            },
          ];
        }
        return [
          {
            titulo: "Opção 1",
            resumo: "Higienização profissional",
            texto:
              "Atuar como Auxiliar de Serviços Gerais, com experiência comprovada em higienização hospitalar, predial ou comercial, uso de maquinário de limpeza e reposição de descartáveis.",
          },
          {
            titulo: "Opção 2",
            resumo: "Conservação contínua",
            texto:
              "Posição na área de limpeza e manutenção predial, assegurando ambientes limpos, organizados e em conformidade com as normas sanitárias e de segurança do trabalho.",
          },
          {
            titulo: "Opção 3",
            resumo: "Autonomia operacional",
            texto:
              "Auxiliar de Serviços Gerais capacitado no controle de estoque de produtos, desinfecção de áreas de grande circulação e execução de cronogramas diários de limpeza.",
          },
        ];

      case "comercio":
        return [
          {
            titulo: "Opção 1",
            resumo: "Vendas e atendimento",
            texto:
              "Atendente de Loja ou Vendedor. Foco na excelência do atendimento ao cliente, apresentação impecável de produtos e suporte ativo no alcance das metas da equipe.",
          },
          {
            titulo: "Opção 2",
            resumo: "Organização e caixa",
            texto:
              "Oportunidade no comércio varejista para atuar na recepção de clientes, conferência de estoque, organização de vitrines e operação responsável de caixa.",
          },
          {
            titulo: "Opção 3",
            resumo: "Fidelização e simpatia",
            texto:
              "Atuar no comércio e atendimento ao público, utilizando empatia, comunicação clara e agilidade para garantir a satisfação dos clientes e recompra.",
          },
        ];

      case "logistica":
        return [
          {
            titulo: "Opção 1",
            resumo: "Estoque e conferência",
            texto:
              "Auxiliar de Logística ou Estoquista. Experiência na conferência de notas fiscais, recebimento e triagem de mercadorias, expedição ágil e organização física do galpão.",
          },
          {
            titulo: "Opção 2",
            resumo: "Separação e inventário",
            texto:
              "Posição na área logística para execução de processos de separação de pedidos (picking/packing), controle de entrada e saída e apoio em inventários periódicos.",
          },
          {
            titulo: "Opção 3",
            resumo: "Agilidade operacional",
            texto:
              "Atuar na armazenagem e expedição, aplicando atenção para minimizar extravios, agilidade no carregamento e cumprimento dos prazos de entrega.",
          },
        ];

      case "administrativo":
        return [
          {
            titulo: "Opção 1",
            resumo: "Rotinas de escritório",
            texto:
              "Auxiliar Administrativo com dedicação ao controle de planilhas, arquivamento de documentos, atendimento telefônico cordial e suporte operacional aos setores internos.",
          },
          {
            titulo: "Opção 2",
            resumo: "Recepção e atendimento",
            texto:
              "Recepcionista ou Assistente Administrativo. Habilidade na triagem de visitantes, recebimento de correspondências e organização de agendas com pontualidade.",
          },
          {
            titulo: "Opção 3",
            resumo: "Apoio a compras e faturamento",
            texto:
              "Atuação em rotinas administrativas, emissão de notas fiscais, contato com fornecedores e organização metódica de processos internos.",
          },
        ];

      case "motorista":
        return [
          {
            titulo: "Opção 1",
            resumo: "Entregas urbanas",
            texto:
              "Motorista de Entregas com CNH definitiva e histórico de direção defensiva. Compromisso com pontualidade nas rotas, zelo pelo veículo e zelo pela carga.",
          },
          {
            titulo: "Opção 2",
            resumo: "Transporte e logística",
            texto:
              "Posição como Motorista Operacional, aplicando conhecimento das vias urbanas, aplicativo de navegação e conferência cuidadosa dos comprovantes de entrega.",
          },
          {
            titulo: "Opção 3",
            resumo: "Responsabilidade e segurança",
            texto:
              "Motorista profissional focado no cumprimento rigoroso das leis de trânsito, manutenção preventiva básica do veículo e atendimento cortês aos clientes.",
          },
        ];
    }
  };

  const handleGerar = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const opts = obterOpcoes();
    setOpcoesGeradas(opts);
    if (opts.length > 0) {
      trackToolCompleted("gerador-objetivo-curriculo", "generate_objective");
    }
    setOpcaoSelecionada(0);

    setTimeout(() => {
      resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  };

  const handleLimpar = () => {
    setArea("portaria");
    setMomento("experiente");
    setCargoCustom("Porteiro / Controlador de Acesso");
    setOpcoesGeradas(null);
    setOpcaoSelecionada(0);
  };

  const handleAreaChange = (novaArea: AreaAtuacao) => {
    setArea(novaArea);
    if (novaArea === "portaria") setCargoCustom("Porteiro / Controlador de Acesso");
    if (novaArea === "servicos_gerais") setCargoCustom("Auxiliar de Serviços Gerais");
    if (novaArea === "comercio") setCargoCustom("Atendente de Loja / Balconista");
    if (novaArea === "logistica") setCargoCustom("Auxiliar de Logística / Estoquista");
    if (novaArea === "administrativo") setCargoCustom("Auxiliar Administrativo");
    if (novaArea === "motorista") setCargoCustom("Motorista Categoria B/D");
  };

  const opcaoAtual =
    opcoesGeradas && opcoesGeradas[opcaoSelecionada]
      ? opcoesGeradas[opcaoSelecionada]
      : obterOpcoes()[0];

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(opcaoAtual.texto);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback
    }
  };

  const areaLabels: Record<AreaAtuacao, string> = {
    servicos_gerais: "Serviços Gerais",
    portaria: "Portaria e Segurança",
    comercio: "Comércio e Vendas",
    logistica: "Logística e Estoque",
    administrativo: "Administrativo",
    motorista: "Transporte e Entregas",
  };

  const momentoLabels: Record<MomentoCarreira, string> = {
    experiente: "Profissional Experiente",
    primeiro_emprego: "Primeiro Emprego",
    maduro_45: "Profissional Maduro 45+",
    transicao: "Transição de Carreira",
  };

  return (
    <div className="space-y-8">
      {/* ─── 1. Formulário em Grade de 2 Colunas (IHC / InfoMoney) ─── */}
      <form onSubmit={handleGerar} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
          {/* Área */}
          <div>
            <label
              htmlFor="area"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Área de trabalho</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Gera termos técnicos e palavras-chave específicos para a profissão"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <select
              id="area"
              value={area}
              onChange={(e) => handleAreaChange(e.target.value as AreaAtuacao)}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            >
              <option value="portaria">Portaria e Controle de Acesso</option>
              <option value="servicos_gerais">Serviços Gerais e Limpeza</option>
              <option value="comercio">Comércio, Vendas e Atendimento</option>
              <option value="logistica">Estoque, Carga e Logística</option>
              <option value="administrativo">Administrativo e Recepção</option>
              <option value="motorista">Motorista e Entregador</option>
            </select>
          </div>

          {/* Momento de Carreira */}
          <div>
            <label
              htmlFor="momento"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Momento de carreira</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="Adapta a abordagem caso você tenha muita experiência ou esteja no primeiro emprego"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <select
              id="momento"
              value={momento}
              onChange={(e) => {
                setMomento(e.target.value as MomentoCarreira);
                setOpcoesGeradas(null);
                setOpcaoSelecionada(0);
              }}
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            >
              <option value="experiente">Profissional com Experiência no Cargo</option>
              <option value="primeiro_emprego">Primeiro Emprego (Sem experiência formal)</option>
              <option value="maduro_45">Profissional Maduro (45+ ou 50+)</option>
              <option value="transicao">Mudança de Área / Transição</option>
            </select>
          </div>

          {/* Cargo Desejado */}
          <div className="md:col-span-2">
            <label
              htmlFor="cargoCustom"
              className="flex items-center gap-1.5 text-sm sm:text-base font-semibold text-slate-900 mb-2"
            >
              <span>Título exato do cargo desejado no currículo</span>
              <span
                className="text-slate-400 hover:text-slate-600 cursor-help"
                title="O título deve ser idêntico ao nome da vaga que você quer disputar (padrão ATS)"
              >
                <HelpCircle className="w-4 h-4" />
              </span>
            </label>
            <input
              id="cargoCustom"
              type="text"
              value={cargoCustom}
              onChange={(e) => setCargoCustom(e.target.value)}
              placeholder="Ex: Porteiro Diurno / Controlador de Acesso"
              className="w-full h-12 rounded-xl border border-slate-300 bg-white px-4 text-base text-slate-900 shadow-2xs focus:border-[#0A2540] focus:outline-none focus:ring-2 focus:ring-[#0A2540]/20 transition-all"
            />
          </div>
        </div>

        {/* Barra de Ações: Limpar + Gerar */}
        <div className="pt-2 flex flex-col-reverse sm:flex-row items-center justify-between gap-4 border-t border-slate-100">
          <button
            type="button"
            onClick={handleLimpar}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-900 transition-colors py-2 px-3 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Restaurar padrão</span>
          </button>

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[48px] px-8 py-3 rounded-xl bg-[#0A2540] hover:bg-[#13385e] text-white text-base font-bold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-[0.99]"
          >
            <Sparkles className="w-5 h-5 text-amber-400" />
            <span>Gerar opções de objetivo</span>
          </button>
        </div>
      </form>

      {/* ─── 2. Resultado Revelado Abaixo com Abas em Pílula (IHC Recomendação #5) ─── */}
      {opcoesGeradas && (
        <div
          ref={resultRef}
          className="pt-8 border-t border-slate-200 space-y-6 animate-in fade-in duration-300"
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h3 className="font-heading text-xl sm:text-2xl font-bold text-slate-950">
                Objetivo Profissional Pronto para Currículo
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
                Alterne entre as 3 variações abaixo para ver o resultado aplicado na folha A4
              </p>
            </div>
            <span className="self-start sm:self-auto text-xs font-semibold px-2.5 py-1 bg-amber-50 text-amber-800 rounded-full border border-amber-200">
              Otimizado para Robôs ATS (Gupy e Kenoby)
            </span>
          </div>

          {/* Abas Compactas em Pílula Acima da Folha (IHC Redução de Ruído) */}
          <div className="flex flex-wrap gap-2.5">
            {opcoesGeradas.map((opcao, idx) => {
              const isSelected = opcaoSelecionada === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setOpcaoSelecionada(idx)}
                  className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer flex items-center gap-2 border ${
                    isSelected
                      ? "bg-[#0A2540] text-white border-[#0A2540] shadow-xs"
                      : "bg-white text-slate-700 border-slate-300 hover:border-slate-400 hover:bg-slate-50"
                  }`}
                >
                  <span>{opcao.titulo}:</span>
                  <span className={isSelected ? "text-amber-300 font-normal" : "text-slate-500 font-normal"}>
                    {opcao.resumo}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Visualização da Folha A4 com o Objetivo Selecionado */}
          <div className="flex justify-center py-4 bg-slate-50/60 rounded-2xl border border-slate-200/80">
            <CurriculoA4Mockup
              objetivoTexto={opcaoAtual.texto}
              cargoDesejado={cargoCustom}
              areaLabel={areaLabels[area]}
              nivelLabel={momentoLabels[momento]}
            />
          </div>

          {/* Dica E-E-A-T */}
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 leading-relaxed">
            <ShieldCheck className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" />
            <p>
              <strong>Regra de Ouro da Triagem ATS:</strong> Nunca coloque objetivos genéricos como &ldquo;Busco colaborar com o crescimento da empresa&rdquo;. Recrutadores e robôs de triagem eliminam currículos sem o nome do cargo no objetivo nos primeiros 6 segundos.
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
              <span>{copiado ? "Objetivo Copiado com Sucesso!" : "Copiar Frase de Objetivo"}</span>
            </button>
          </div>

          <ToolNextStepsCard toolSlug="gerador-objetivo-curriculo" />

          <ToolSharePrompt
            toolSlug="gerador-objetivo-curriculo"
            toolName="Gerador de Objetivo Profissional"
            visible={true}
            headline="Objetivo pronto! Ajude quem também está montando currículo"
            description="Compartilhe esta ferramenta gratuita com um amigo ou grupo de vagas no WhatsApp."
          />
        </div>
      )}
    </div>
  );
}
