"use client";

import { useState } from "react";
import { Sparkles, Check } from "lucide-react";
import { CurriculoA4Mockup } from "./CurriculoA4Mockup";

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
  texto: string;
}

export default function ObjetivoCurriculoGenerator() {
  const [area, setArea] = useState<AreaAtuacao>("portaria");
  const [momento, setMomento] = useState<MomentoCarreira>("experiente");
  const [cargoCustom, setCargoCustom] = useState<string>("Porteiro / Controlador de Acesso");
  const [opcaoSelecionada, setOpcaoSelecionada] = useState<number>(0);

  const gerarOpcoes = (): OpcaoObjetivo[] => {
    switch (area) {
      case "portaria":
        if (momento === "primeiro_emprego") {
          return [
            {
              titulo: "Opção 1 — Direto ao ponto",
              texto: "Atuar como Porteiro ou Controlador de Acesso, com dedicação à identificação de visitantes, controle de entrada e saída e cumprimento das normas de segurança do condomínio.",
            },
            {
              titulo: "Opção 2 — Foco em pontualidade",
              texto: "Busco oportunidade na portaria com disponibilidade de horários e escalas, aplicando atenção a detalhes, postura ética e facilidade para aprender rotinas operacionais.",
            },
            {
              titulo: "Opção 3 — Foco em atendimento cordial",
              texto: "Oportunidade como Porteiro. Comprometimento com o atendimento educado a moradores e prestadores de serviço, zelo pelo patrimônio e organização do posto de serviço.",
            },
          ];
        }
        if (momento === "maduro_45") {
          return [
            {
              titulo: "Opção 1 — Estabilidade e assiduidade",
              texto: "Porteiro com histórico de estabilidade profissional e pontualidade rigorosa. Foco na segurança preventiva, registro rigoroso no livro de ocorrências e respeito às regras condominiais.",
            },
            {
              titulo: "Opção 2 — Postura e mediação",
              texto: "Atuar na Portaria e Controle de Acesso, oferecendo atendimento cortês, postura discreta e responsabilidade com encomendas e movimentação de pessoas e veículos.",
            },
            {
              titulo: "Opção 3 — Prontidão para escalas",
              texto: "Porteiro com total disponibilidade para escalas 12x36 diurnas ou noturnas, priorizando a segurança de moradores e a vigilância atenta do perímetro da portaria.",
            },
          ];
        }
        return [
          {
            titulo: "Opção 1 — Experiência operacional",
            texto: "Atuar como Porteiro, aplicando experiência em sistemas de interfonia, controle de veículos, recebimento de encomendas e monitoramento por câmeras (CFTV).",
          },
          {
            titulo: "Opção 2 — Condomínios residenciais ou comerciais",
            texto: "Posição na portaria para assegurar o cumprimento rigoroso dos procedimentos de acesso, atendimento ágil a prestadores de serviço e cordialidade com moradores.",
          },
          {
            titulo: "Opção 3 — Foco em segurança patrimonial",
            texto: "Porteiro com vivência em postos de serviço movimentados, habituado a rondas de checagem, livro de registros e triagem segura de visitantes.",
          },
        ];

      case "servicos_gerais":
        if (momento === "primeiro_emprego") {
          return [
            {
              titulo: "Opção 1 — Disposição e energia",
              texto: "Auxiliar de Serviços Gerais. Disposição para trabalhar, facilidade para seguir orientações de limpeza e zelo pela conservação e higiene do ambiente de trabalho.",
            },
            {
              titulo: "Opção 2 — Cuidados e organização",
              texto: "Atuar na área de conservação e limpeza, com pontualidade, dedicação no manejo correto de materiais e disponibilidade para início imediato.",
            },
            {
              titulo: "Opção 3 — Apoio operacional",
              texto: "Busco vaga em serviços gerais para colaborar na manutenção predial, limpeza rotineira e suporte aos demais setores da empresa.",
            },
          ];
        }
        return [
          {
            titulo: "Opção 1 — Experiência prática",
            texto: "Atuar como Auxiliar de Serviços Gerais, com experiência comprovada em higienização hospitalar, predial ou comercial, uso de maquinário de limpeza e reposição de descartáveis.",
          },
          {
            titulo: "Opção 2 — Foco em agilidade e capricho",
            texto: "Executar rotinas de limpeza profunda, desinfecção e conservação patrimonial com foco em higiene, organização e economia de insumos.",
          },
          {
            titulo: "Opção 3 — Trabalho em equipe",
            texto: "Vaga na equipe de serviços gerais para aplicar experiência em manutenção e limpeza contínua de escritórios, banheiros e áreas comuns.",
          },
        ];

      case "comercio":
        return [
          {
            titulo: "Opção 1 — Atendimento e vendas",
            texto: "Atuar como Atendente de Loja ou Balconista, focado no atendimento acolhedor aos clientes, reposição de mercadorias e organização do estoque.",
          },
          {
            titulo: "Opção 2 — Frente de caixa",
            texto: "Operador de Caixa / Atendente comercial, com responsabilidade no registro de produtos, abertura e fechamento de caixa e atendimento rápido.",
          },
          {
            titulo: "Opção 3 — Varejo e supermercado",
            texto: "Atuar no comércio com dedicação à organização de gôndolas, conferência de preços e bom relacionamento com clientes e colegas de trabalho.",
          },
        ];

      case "logistica":
        return [
          {
            titulo: "Opção 1 — Carga, descarga e conferência",
            texto: "Atuar como Auxiliar de Logística ou Estoquista, com foco no recebimento seguro de mercadorias, conferência de notas e separação de pedidos (picking).",
          },
          {
            titulo: "Opção 2 — Organização de estoque",
            texto: "Vaga no setor de estoque e expedição, aplicando atenção ao endereçamento de materiais, inventários periódicos e agilidade na movimentação de cargas.",
          },
          {
            titulo: "Opção 3 — Centro de distribuição",
            texto: "Auxiliar operacional de logística com disponibilidade para turnos, foco no cumprimento de prazos de expedição e uso seguro de equipamentos de proteção (EPIs).",
          },
        ];

      case "administrativo":
        return [
          {
            titulo: "Opção 1 — Rotinas de escritório",
            texto: "Assistente ou Auxiliar Administrativo, com foco na organização de arquivos, emissão de documentos, alimentação de planilhas e atendimento telefônico.",
          },
          {
            titulo: "Opção 2 — Apoio operacional",
            texto: "Atuar no setor administrativo oferecendo suporte aos departamentos da empresa, controle de correspondências e atendimento a colaboradores e clientes.",
          },
          {
            titulo: "Opção 3 — Recepção administrativa",
            texto: "Recepcionista / Auxiliar de Escritório com postura profissional, clareza na comunicação e zelo pelo agendamento de reuniões e organização da recepção.",
          },
        ];

      case "motorista":
        return [
          {
            titulo: "Opção 1 — Entregas e distribuição",
            texto: "Motorista com CNH regularizada e histórico de direção defensiva, focado na entrega pontual de produtos, conferência de notas fiscais e zelo pelo veículo.",
          },
          {
            titulo: "Opção 2 — Rotas urbanas e rodoviárias",
            texto: "Atuar como Motorista de Coleta e Entrega, aplicando conhecimento de rotas locais, cuidado no manuseio das cargas e cumprimento dos prazos estabelecidos.",
          },
          {
            titulo: "Opção 3 — Transporte de passageiros ou frota",
            texto: "Motorista de frota corporativa ou transporte de pessoas, priorizando a segurança dos passageiros, pontualidade e manutenção preventiva do automóvel.",
          },
        ];
    }
  };

  const opcoes = gerarOpcoes();
  const opcaoAtual = opcoes[opcaoSelecionada] || opcoes[0];

  const areaLabels: Record<AreaAtuacao, string> = {
    portaria: "Portaria e Controle de Acesso",
    servicos_gerais: "Serviços Gerais e Limpeza",
    comercio: "Comércio e Atendimento",
    logistica: "Logística e Estoque",
    administrativo: "Administrativo e Recepção",
    motorista: "Motorista e Entregador",
  };

  const momentoLabels: Record<MomentoCarreira, string> = {
    experiente: "Profissional Experiente",
    primeiro_emprego: "Primeiro Emprego",
    maduro_45: "Profissional Maduro (45+)",
    transicao: "Transição de Carreira",
  };

  const handleAreaChange = (novaArea: AreaAtuacao) => {
    setArea(novaArea);
    setOpcaoSelecionada(0);
    if (novaArea === "portaria") setCargoCustom("Porteiro / Controlador de Acesso");
    if (novaArea === "servicos_gerais") setCargoCustom("Auxiliar de Serviços Gerais");
    if (novaArea === "comercio") setCargoCustom("Atendente de Loja / Balconista");
    if (novaArea === "logistica") setCargoCustom("Auxiliar de Logística / Estoquista");
    if (novaArea === "administrativo") setCargoCustom("Auxiliar Administrativo");
    if (novaArea === "motorista") setCargoCustom("Motorista Categoria B/D");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* ─── Coluna Esquerda: Seleção & Variantes (7 colunas) ─── */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 shadow-xs space-y-5">
          <div className="pb-3 border-b border-slate-100">
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-slate-950">
              Personalize seu Perfil
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Escolha sua área e o tom que melhor representa sua experiência
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Área */}
            <div>
              <label htmlFor="area" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Área de Trabalho
              </label>
              <select
                id="area"
                value={area}
                onChange={(e) => handleAreaChange(e.target.value as AreaAtuacao)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              >
                <option value="portaria">Portaria e Controle de Acesso</option>
                <option value="servicos_gerais">Serviços Gerais e Limpeza</option>
                <option value="comercio">Comércio, Vendas e Atendimento</option>
                <option value="logistica">Estoque, Carga e Logística</option>
                <option value="administrativo">Administrativo e Recepção</option>
                <option value="motorista">Motorista e Entregador</option>
              </select>
            </div>

            {/* Momento */}
            <div>
              <label htmlFor="momento" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                Momento de Carreira
              </label>
              <select
                id="momento"
                value={momento}
                onChange={(e) => {
                  setMomento(e.target.value as MomentoCarreira);
                  setOpcaoSelecionada(0);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
              >
                <option value="experiente">Profissional com Experiência no Cargo</option>
                <option value="primeiro_emprego">Primeiro Emprego (Sem experiência formal)</option>
                <option value="maduro_45">Profissional Maduro (45+ ou 50+)</option>
                <option value="transicao">Mudança de Área / Transição</option>
              </select>
            </div>
          </div>

          {/* Cargo Desejado */}
          <div>
            <label htmlFor="cargoCustom" className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Título do Cargo Desejado no Topo do Currículo
            </label>
            <input
              id="cargoCustom"
              type="text"
              value={cargoCustom}
              onChange={(e) => setCargoCustom(e.target.value)}
              placeholder="Ex: Porteiro Diurno / Controlador de Acesso"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-sm text-slate-900 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            />
          </div>
        </div>

        {/* Lista de Opções de Frase */}
        <div className="space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 px-1">
            <Sparkles className="w-4 h-4 text-amber-600" />
            <span>Selecione a versão que prefere visualizar na folha A4:</span>
          </div>

          {opcoes.map((opcao, idx) => {
            const isSelected = opcaoSelecionada === idx;
            return (
              <div
                key={idx}
                onClick={() => setOpcaoSelecionada(idx)}
                className={`p-4 rounded-xl border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-amber-50/60 border-amber-300 shadow-xs"
                    : "bg-white border-slate-200 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-800">
                    {opcao.titulo}
                  </span>
                  {isSelected && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                      <Check className="w-3 h-3 text-amber-700" />
                      Ativo na Folha
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-sans">
                  &ldquo;{opcao.texto}&rdquo;
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ─── Coluna Direita: Mockup da Folha A4 de Currículo (5 colunas) ─── */}
      <div className="lg:col-span-5 flex flex-col items-center">
        <CurriculoA4Mockup
          objetivoTexto={opcaoAtual.texto}
          cargoDesejado={cargoCustom}
          areaLabel={areaLabels[area]}
          nivelLabel={momentoLabels[momento]}
        />
      </div>
    </div>
  );
}
