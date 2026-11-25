"use client";

import { useState } from "react";
import { Copy, Check, Sparkles } from "lucide-react";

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
  const [copiadoIdx, setCopiadoIdx] = useState<number | null>(null);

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

  const handleCopiar = async (texto: string, idx: number) => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiadoIdx(idx);
      setTimeout(() => setCopiadoIdx(null), 2500);
    } catch {
      setCopiadoIdx(idx);
      setTimeout(() => setCopiadoIdx(null), 2500);
    }
  };

  return (
    <div className="space-y-8">
      {/* ─── Painel de Seleção ─── */}
      <div className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 sm:p-8 shadow-xs">
        <h2 className="font-serif text-xl sm:text-2xl font-bold text-zinc-950 dark:text-zinc-50 mb-6">
          Selecione sua área e seu momento
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {/* Área de Atuação */}
          <div>
            <label htmlFor="area" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Área Profissional
            </label>
            <select
              id="area"
              value={area}
              onChange={(e) => setArea(e.target.value as AreaAtuacao)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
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
            <label htmlFor="momento" className="block text-sm font-bold text-zinc-900 dark:text-zinc-100 mb-1.5">
              Seu Momento Atual
            </label>
            <select
              id="momento"
              value={momento}
              onChange={(e) => setMomento(e.target.value as MomentoCarreira)}
              className="w-full rounded-xl border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-4 py-3 text-base text-zinc-950 dark:text-zinc-50 focus:border-[#0A2540] focus:ring-2 focus:ring-[#0A2540]/20"
            >
              <option value="experiente">Profissional com Experiência no Cargo</option>
              <option value="primeiro_emprego">Primeiro Emprego (Sem experiência formal)</option>
              <option value="maduro_45">Profissional Maduro (45+ ou 50+)</option>
              <option value="transicao">Mudança de Área / Transição</option>
            </select>
          </div>
        </div>
      </div>

      {/* ─── Opções de Objetivo Geradas ─── */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
          <Sparkles className="h-5 w-5 text-[#BA2221]" />
          <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50">
            Escolha uma das 3 opções prontas para o seu currículo
          </h3>
        </div>

        <div className="space-y-4">
          {opcoes.map((opcao, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 sm:p-6 shadow-xs hover:border-[#0A2540]/40 transition-colors"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-2.5">
                <span className="text-xs font-bold uppercase tracking-wider text-[#0A2540] dark:text-sky-400">
                  {opcao.titulo}
                </span>

                <button
                  type="button"
                  onClick={() => handleCopiar(opcao.texto, idx)}
                  className="flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-300 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-800 px-3.5 py-1.5 text-xs font-bold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors cursor-pointer"
                >
                  {copiadoIdx === idx ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <span>Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Copiar Frase</span>
                    </>
                  )}
                </button>
              </div>

              <p className="text-base text-zinc-900 dark:text-zinc-100 leading-relaxed font-sans">
                &ldquo;{opcao.texto}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
