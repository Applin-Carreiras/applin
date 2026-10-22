"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckSquare,
  Square,
  Printer,
  Download,
  Copy,
  Check,
  Share2,
  MessageCircle,
  FileText,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  AlertCircle,
  ArrowRight,
} from "lucide-react";

export interface ChecklistItem {
  id: string;
  category: string;
  title: string;
  description: string;
  tip?: string;
}

export const CHECKLIST_ITEMS: readonly ChecklistItem[] = [
  // 1. Estrutura & Diagramação
  {
    id: "coluna-unica",
    category: "Estrutura & Diagramação",
    title: "Layout em Coluna Única (Zero Tabelas)",
    description:
      "O currículo deve ter fluxo linear de cima para baixo. Evite colunas duplas, barras laterais e caixas de texto flutuantes, que travam os parsers da Gupy e Kenoby.",
    tip: "Use margens padrão (2 a 2,5 cm) e seções separadas apenas por quebras de linha normais.",
  },
  {
    id: "fontes-padrao",
    category: "Estrutura & Diagramação",
    title: "Tipografia Universal e Legível",
    description:
      "Utilize fontes nativas de qualquer sistema operacional (Arial, Calibri, Helvetica ou Times New Roman) com corpo entre 10pt e 12pt.",
    tip: "Não utilize ícones desenhados ou caracteres especiais para separar tópicos; prefira hifens ou marcadores circulares simples.",
  },
  {
    id: "titulos-canonicos",
    category: "Estrutura & Diagramação",
    title: "Títulos de Seção Padronizados",
    description:
      "Empregue termos canônicos que os algoritmos esperam encontrar: 'Experiência Profissional', 'Formação Acadêmica', 'Habilidades Técnicas' e 'Cursos'.",
    tip: "Evite títulos criativos como 'Onde já deixei minha marca' ou 'Minha bagagem'.",
  },

  // 2. Cabeçalho & Dados de Contato
  {
    id: "sem-documentos",
    category: "Cabeçalho & Contato",
    title: "Sem RG, CPF ou Dados Sensíveis",
    description:
      "Nunca informe CPF, RG, número de CNH, estado civil, gênero ou data de nascimento completa. Além de desnecessários na triagem, contrariam boas práticas de privacidade e LGPD.",
  },
  {
    id: "contato-limpo",
    category: "Cabeçalho & Contato",
    title: "Contatos Atualizados e Link do LinkedIn",
    description:
      "Inclua Nome Completo em destaque, Cidade e Estado (ex: São Paulo - SP), DDD + Telefone/WhatsApp, e-mail profissional (ex: nome.sobrenome@email.com) e URL curta do perfil no LinkedIn.",
    tip: "Personalize a URL do seu LinkedIn para remover os números aleatórios do final.",
  },
  {
    id: "sem-foto",
    category: "Cabeçalho & Contato",
    title: "Sem Foto no Arquivo (Exceto Requisito Explícito)",
    description:
      "Em processos seletivos no Brasil, fotos no currículo não são recomendadas para evitar viés inconsciente e problemas de conversão no leitor de arquivos do ATS.",
  },

  // 3. Resumo & Palavras-chave
  {
    id: "resumo-objetivo",
    category: "Resumo & Palavras-chave",
    title: "Resumo Profissional Conciso (3 a 5 Linhas)",
    description:
      "Síntese objetiva no topo contendo: sua área de especialidade, tempo de atuação, principais competências técnicas e o objetivo de cargo na empresa.",
    tip: "Evite adjetivos vagos como 'esforçado' ou 'motivado'. Foque em fatos técnicos e áreas de domínio.",
  },
  {
    id: "keywords-vaga",
    category: "Resumo & Palavras-chave",
    title: "Mapeamento Exato de Palavras-chave da Vaga",
    description:
      "Cruze os termos técnicos, ferramentas e certificações citadas no anúncio da vaga com o seu texto. Se a vaga pede 'Excel Avançado', escreva 'Excel Avançado'.",
    tip: "O algoritmo pontua por correspondência semântica: termos exatos aumentam seu ranking de aderência.",
  },
  {
    id: "siglas-extenso",
    category: "Resumo & Palavras-chave",
    title: "Siglas com Descrição por Extenso",
    description:
      "Mencione a versão completa acompanhada da sigla entre parênteses para que o robô pontue em ambas as buscas (ex: 'Customer Relationship Management (CRM)').",
  },

  // 4. Experiência & Conquistas
  {
    id: "cronologia-inversa",
    category: "Experiência & Resultados",
    title: "Ordem Cronológica Inversa",
    description:
      "Comece sempre pela sua experiência mais recente ou atual e desça no tempo. Informações de mais de 10 a 15 anos podem ser resumidas.",
  },
  {
    id: "verbos-acao",
    category: "Experiência & Resultados",
    title: "Verbos de Ação no Início dos Tópicos",
    description:
      "Inicie cada linha de atividade com verbos assertivos no passado: 'Coordenou', 'Otimizou', 'Implementou', 'Reduziu', 'Desenvolveu'.",
  },
  {
    id: "metricas-resultados",
    category: "Experiência & Resultados",
    title: "Conquistas Mensuráveis com Métricas e Números",
    description:
      "Sempre que possível, quantify o impacto: percentuais de aumento, tempo economizado, quantidade de pessoas atendidas ou volume financeiro gerido.",
    tip: "Exemplo: 'Reduziu o tempo de emissão de relatórios em 30% mediante padronização de planilhas.'",
  },

  // 5. Formação & Revisão Final
  {
    id: "formacao-clara",
    category: "Formação & Revisão Final",
    title: "Formação Acadêmica com Dados Completos",
    description:
      "Informe o Nome do Curso, Grau (Bacharelado, Tecnólogo, Técnico ou Ensino Médio), Nome da Instituição e Ano de Conclusão (ou previsão).",
  },
  {
    id: "revisao-gramatical",
    category: "Formação & Revisão Final",
    title: "Revisão Ortográfica e Gramatical Rigorosa",
    description:
      "Erros de digitação ou concordância geram impressão de desatenção e podem prejudicar a leitura das palavras-chave pelo parser do ATS.",
    tip: "Peça para uma segunda pessoa ler o documento ou use ferramentas de revisão antes de salvar o arquivo definitivo.",
  },
  {
    id: "formato-exportacao",
    category: "Formação & Revisão Final",
    title: "Exportação em Formato Apropriado (.DOCX ou .PDF Texto)",
    description:
      "Envie em formato .docx limpo ou .pdf com texto selecionável (onde é possível selecionar e copiar palavras com o mouse, nunca como imagem escaneada).",
  },
];

const TEMPLATE_PLAIN_TEXT = `SEU NOME COMPLETO
São Paulo, SP | (11) 99999-9999 | seuemail@exemplo.com | linkedin.com/in/seuperfil

OBJETIVO PROFISSIONAL
Profissional com sólida trajetória na área de [Sua Área], com vivência prática em [Competência 1], [Competência 2] e [Software/Ferramenta]. Histórico de foco em eficiência operacional, alcance de metas e melhoria contínua. Busco atuar na posição de [Cargo Desejado] contribuindo para [meta/resultado pretendido].

EXPERIÊNCIA PROFISSIONAL

Nome da Empresa Mais Recente | Cidade - UF
Cargo Ocupado | Mês/Ano – Presente (ou Mês/Ano)
• Coordenou a rotina de [área], obtendo [resultado ou percentual mensurável].
• Implementou melhorias operacionais em [processo], reduzindo retrabalho em [X%].
• Atuou diretamente com [ferramenta/método] garantindo conformidade com padrões de qualidade.

Nome da Empresa Anterior | Cidade - UF
Cargo Anterior | Mês/Ano – Mês/Ano
• Executou atividades de [função chave] com foco em cumprimento de prazos.
• Participou da estruturação de rotinas de [projeto ou iniciativa de destaque].

FORMAÇÃO ACADÊMICA
Graduação / Tecnólogo / Ensino Médio em [Nome do Curso]
Nome da Instituição de Ensino | Conclusão: Ano

HABILIDADES & COMPETÊNCIAS
• Técnicas: [Palavra-chave 1 da vaga], [Palavra-chave 2], [Excel/Ferramenta], [Sistemas ERP].
• Comportamentais: Comunicação Assertiva, Resolução de Problemas, Trabalho em Equipe.

CURSOS & CERTIFICAÇÕES
• [Nome do Curso / Certificação] — Instituição (Carga horária: [X]h, Ano)
`;

export default function FreeResourcesClient() {
  const [checkedState, setCheckedState] = useState<Record<string, boolean>>({});
  const [copied, setCopied] = useState(false);

  const totalItems = CHECKLIST_ITEMS.length;
  const checkedCount = Object.values(checkedState).filter(Boolean).length;
  const progressPercent = Math.round((checkedCount / totalItems) * 100);

  const toggleItem = (id: string) => {
    setCheckedState((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const markAll = () => {
    const all: Record<string, boolean> = {};
    CHECKLIST_ITEMS.forEach((item) => {
      all[item.id] = true;
    });
    setCheckedState(all);
  };

  const clearAll = () => {
    setCheckedState({});
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
  };

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(TEMPLATE_PLAIN_TEXT);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
        return;
      }
    } catch {
      // fallback abaixo
    }

    try {
      const textArea = document.createElement("textarea");
      textArea.value = TEMPLATE_PLAIN_TEXT;
      document.body.appendChild(textArea);
      textArea.select();
      if (typeof document.execCommand === "function") {
        document.execCommand("copy");
      }
      document.body.removeChild(textArea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // fallback silencioso
    }
  };

  // Agrupamento por categoria
  const categories = Array.from(
    new Set(CHECKLIST_ITEMS.map((item) => item.category))
  );

  const shareText = encodeURIComponent(
    "Confira este checklist gratuito de 15 itens para aprovação do currículo em robôs ATS e Gupy: https://applin.com.br/recursos-gratuitos"
  );
  const shareWhatsAppUrl = `https://api.whatsapp.com/send?text=${shareText}`;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* ─── Cabeçalho Principal ─── */}
      <header className="mb-12 border-b border-border/70 pb-8 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ferramentas Gratuitas de Apoio à Candidatura</span>
        </div>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl">
          Modelos de Currículo DOCX e Checklist de Triagem ATS
        </h1>
        <p className="mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
          Baixe nosso modelo profissional editável em <code className="rounded bg-muted px-1.5 py-0.5 text-xs font-semibold text-foreground">.docx</code> estruturado para aprovação em plataformas como Gupy e Kenoby, e utilize o checklist de 15 itens antes de submeter sua candidatura.
        </p>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href="#download-modelos"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-xs transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Baixar Modelo .DOCX
          </a>
          <a
            href="#checklist-ats"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-bold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <CheckSquare className="h-4 w-4 text-primary" aria-hidden="true" />
            Acessar Checklist Interativo
          </a>
        </div>
      </header>

      {/* ─── SEÇÃO 1: DOWNLOAD DE MODELOS (.DOCX) ─── */}
      <section
        id="download-modelos"
        aria-labelledby="download-modelos-title"
        className="mb-16 scroll-mt-20"
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Download Imediato
            </p>
            <h2
              id="download-modelos-title"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl"
            >
              Modelo de Currículo Profissional em DOCX (Pronto para ATS)
            </h2>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Card de Download */}
          <div className="flex flex-col justify-between rounded-2xl border border-border bg-card p-6 shadow-xs sm:p-8 lg:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-xs font-bold text-emerald-700 dark:text-emerald-400">
                  100% Gratuito
                </span>
                <span className="rounded-full bg-muted px-2.5 py-0.5 text-xs font-semibold text-muted-foreground">
                  Microsoft Word / Google Docs
                </span>
                <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-bold text-primary">
                  Padrão Gupy & ATS
                </span>
              </div>

              <h3 className="mt-4 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Modelo Universal em Coluna Única
              </h3>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
                Desenvolvido especificamente para não sofrer rejeição técnica pelos robôs de triagem. Não possui tabelas, caixas de texto flutuantes ou elementos gráficos que corrompem a extração automática.
              </p>

              <div className="mt-6 space-y-2.5 border-y border-border/60 py-4 text-sm text-foreground">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Estrutura em coluna única com seções em ordem padrão</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Tipografia nativa calibrada para legibilidade mecânica e humana</span>
                </div>
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  <span>Exemplos reais de bullets com métricas e verbos de ação</span>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="/downloads/modelo-curriculo-ats-padrao.docx"
                download="modelo-curriculo-ats-padrao.docx"
                className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-xs transition-all hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Baixar Modelo (.DOCX)
              </a>

              <button
                type="button"
                onClick={handleCopyText}
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border bg-background px-5 py-3 text-sm font-bold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                    <span>Texto Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copiar Estrutura</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Visual Preview Box */}
          <div className="flex flex-col rounded-2xl border border-border bg-muted/40 p-5 shadow-xs lg:col-span-5">
            <div className="mb-3 flex items-center justify-between border-b border-border/60 pb-3">
              <span className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-wider">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Estrutura Recomendada
              </span>
              <span className="text-[11px] text-muted-foreground">Ordem de Leitura</span>
            </div>

            <div className="space-y-3 font-mono text-xs text-foreground/80">
              <div className="rounded-lg border border-border/80 bg-card p-3">
                <span className="font-bold text-primary">1. CABEÇALHO</span>
                <p className="mt-1 text-[11px] text-muted-foreground">Nome, Localização, Telefone, E-mail, LinkedIn</p>
              </div>

              <div className="rounded-lg border border-border/80 bg-card p-3">
                <span className="font-bold text-primary">2. OBJETIVO / RESUMO</span>
                <p className="mt-1 text-[11px] text-muted-foreground">3-4 linhas com foco em palavras-chave da vaga</p>
              </div>

              <div className="rounded-lg border border-border/80 bg-card p-3">
                <span className="font-bold text-primary">3. EXPERIÊNCIA PROFISSIONAL</span>
                <p className="mt-1 text-[11px] text-muted-foreground">Cronologia inversa com verbos de ação e métricas</p>
              </div>

              <div className="rounded-lg border border-border/80 bg-card p-3">
                <span className="font-bold text-primary">4. FORMAÇÃO ACADÊMICA</span>
                <p className="mt-1 text-[11px] text-muted-foreground">Curso, Instituição e Ano de Conclusão</p>
              </div>

              <div className="rounded-lg border border-border/80 bg-card p-3">
                <span className="font-bold text-primary">5. HABILIDADES & CURSOS</span>
                <p className="mt-1 text-[11px] text-muted-foreground">Hard skills alinhadas e certificações relevantes</p>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-border/60 text-center">
              <Link
                href="/blog/curriculo-ats-o-que-e"
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                Leia nosso guia completo sobre sistemas ATS
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ─── SEÇÃO 2: CHECKLIST INTERATIVO (15 ITENS) ─── */}
      <section
        id="checklist-ats"
        aria-labelledby="checklist-ats-title"
        className="mb-16 scroll-mt-20 border-t border-border/70 pt-14"
      >
        <div className="mb-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-primary">
                Revisão Pré-Envio
              </p>
              <h2
                id="checklist-ats-title"
                className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl"
              >
                15 Itens Obrigatórios antes de Enviar o Currículo
              </h2>
              <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                Marque cada item conferido no seu currículo. Acompanhe a pontuação de prontidão em tempo real e imprima o comprovante de revisão.
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                data-testid="print-checklist-button"
                onClick={handlePrint}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-bold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                title="Imprimir ou salvar em PDF"
              >
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir em PDF
              </button>

              <button
                type="button"
                data-testid="mark-all-button"
                onClick={checkedCount === totalItems ? clearAll : markAll}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-border bg-card px-4 py-2 text-xs font-bold text-muted-foreground shadow-xs transition-colors hover:text-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {checkedCount === totalItems ? "Limpar Seleção" : "Marcar Todos"}
              </button>
            </div>
          </div>

          {/* Barra de Progresso Visual */}
          <div className="mt-6 rounded-xl border border-border bg-card p-5 shadow-xs">
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="font-bold text-foreground">
                Status da Revisão:{" "}
                <span className="text-primary">{checkedCount} de {totalItems} verificados ({progressPercent}%)</span>
              </span>
              <span className="text-xs font-medium text-muted-foreground">
                {progressPercent === 100
                  ? "Pronto para submissão!"
                  : progressPercent >= 70
                  ? "Quase pronto!"
                  : "Em andamento"}
              </span>
            </div>

            {/* Barra */}
            <div
              className="h-3 w-full overflow-hidden rounded-full bg-muted"
              role="progressbar"
              aria-valuenow={progressPercent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso do checklist de currículo ATS"
            >
              <div
                className={`h-full transition-all duration-300 ${
                  progressPercent === 100
                    ? "bg-emerald-500"
                    : progressPercent >= 50
                    ? "bg-primary"
                    : "bg-amber-500"
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            {progressPercent === 100 && (
              <div className="mt-3 flex items-center gap-2 rounded-lg bg-emerald-500/10 p-3 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <span>Excelente! Seu currículo atende aos 15 critérios técnicos essenciais para aprovação em triagem automatizada ATS.</span>
              </div>
            )}
          </div>
        </div>

        {/* Lista de Itens por Categoria */}
        <div className="space-y-8">
          {categories.map((category) => {
            const items = CHECKLIST_ITEMS.filter((item) => item.category === category);
            return (
              <div key={category} className="rounded-2xl border border-border bg-card p-6 shadow-xs">
                <h3 className="mb-4 text-lg font-bold tracking-tight text-foreground border-b border-border/60 pb-3">
                  {category}
                </h3>

                <div className="space-y-4">
                  {items.map((item) => {
                    const isChecked = Boolean(checkedState[item.id]);
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleItem(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            toggleItem(item.id);
                          }
                        }}
                        tabIndex={0}
                        role="checkbox"
                        aria-checked={isChecked}
                        className={`group flex cursor-pointer items-start gap-4 rounded-xl border p-4 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          isChecked
                            ? "border-primary/40 bg-primary/5"
                            : "border-border/70 bg-background hover:border-border hover:bg-muted/30"
                        }`}
                      >
                        <div className="mt-0.5 shrink-0 text-primary">
                          {isChecked ? (
                            <CheckSquare className="h-5 w-5 text-primary" aria-hidden="true" />
                          ) : (
                            <Square className="h-5 w-5 text-muted-foreground group-hover:text-foreground" aria-hidden="true" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-sm font-bold tracking-tight transition-colors ${
                              isChecked
                                ? "text-foreground line-through decoration-primary/60"
                                : "text-foreground group-hover:text-primary"
                            }`}
                          >
                            {item.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                          {item.tip && (
                            <div className="mt-2 flex items-start gap-1.5 text-[11px] text-muted-foreground/90">
                              <AlertCircle className="h-3.5 w-3.5 shrink-0 text-primary/70 mt-0.5" aria-hidden="true" />
                              <span><strong>Dica:</strong> {item.tip}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── SEÇÃO 3: COMPARTILHAMENTO & DÚVIDAS VIA WHATSAPP ─── */}
      <section
        id="ajuda-e-compartilhamento"
        aria-labelledby="ajuda-compartilhamento-title"
        className="rounded-2xl border border-border bg-muted/30 p-8 text-center sm:p-10"
      >
        <div className="mx-auto max-w-2xl">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <MessageCircle className="h-6 w-6" aria-hidden="true" />
          </div>

          <h2
            id="ajuda-compartilhamento-title"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            Gostou do checklist? Compartilhe ou tire dúvidas
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground sm:text-base">
            Ajude colegas e amigos que estão em busca de recolocação compartilhando este material gratuito no WhatsApp, ou envie sua dúvida editorial sobre currículo e triagem para a equipe do Applin.
          </p>

          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row sm:items-center">
            <a
              href={shareWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
            >
              <Share2 className="h-4 w-4" aria-hidden="true" />
              Compartilhar no WhatsApp
            </a>

            <Link
              href="/contato-redacao"
              className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-bold text-foreground shadow-xs transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Tirar Dúvidas com a Redação
            </Link>
          </div>

          <p className="mt-4 text-xs text-muted-foreground">
            Conteúdo 100% editorial e gratuito. O Applin não vende serviços nem cobra por materiais.
          </p>
        </div>
      </section>
    </div>
  );
}
