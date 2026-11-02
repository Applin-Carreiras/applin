"use client";

import { CheckCircle2, Mail, ShieldCheck, Sparkles, ArrowDown } from "lucide-react";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";

export interface FreeMaterialItem {
  id: string;
  badge: string;
  format: string;
  title: string;
  description: string;
  highlights: readonly string[];
}

export const FREE_MATERIALS: readonly FreeMaterialItem[] = [
  {
    id: "modelo-docx",
    badge: "Material Principal",
    format: ".DOCX (Word)",
    title: "Modelo de Currículo Profissional em DOCX (Pronto para ATS)",
    description:
      "Estrutura canônica em coluna única desenvolvida para passar com nota máxima nos robôs de triagem da Gupy, Kenoby e sistemas ATS. Pronto para editar no computador ou no celular.",
    highlights: [
      "Diagramação linear sem tabelas ou caixas que travam os robôs de triagem",
      "Tipografia nativa calibrada para leitura humana e mecânica",
      "Seções canônicas: Dados de Contato, Objetivo, Experiência e Cursos",
    ],
  },
  {
    id: "guia-preenchimento",
    badge: "Instruções Práticas",
    format: ".PDF",
    title: "Guia Passo a Passo de Preenchimento e Verbos de Ação",
    description:
      "Roteiro direto com fórmulas de frases e verbos assertivos no passado para descrever resultados, trabalhos autônomos, prestação de serviços ou histórico maduro.",
    highlights: [
      "Lista de verbos fortes para início de tópicos (coordenou, executou, reduziu)",
      "Como descrever bicos, trabalho informal e autônomo com peso profissional",
      "Técnicas de síntese para valorizar trajetórias com mais de 45 anos",
    ],
  },
  {
    id: "checklist-validacao",
    badge: "Checagem Rápida",
    format: ".PDF",
    title: "Checklist de Validação Pré-Envio (15 Pontos Críticos)",
    description:
      "Lista de verificação rápida para você revisar o documento antes de clicar em enviar, eliminando riscos de desclassificação por erros bobos de formatação ou dados faltantes.",
    highlights: [
      "Conferência de dados de contato e remoção de documentos desnecessários (RG/CPF)",
      "Adequação de palavras-chave exatas exigidas no anúncio da vaga",
      "Verificação de formato final de envio (Word limpo ou PDF pesquisável)",
    ],
  },
  {
    id: "mensagens-whatsapp",
    badge: "Modelos Rápidos",
    format: "Texto / WhatsApp",
    title: "Roteiros de Mensagens Profissionais para WhatsApp",
    description:
      "Modelos de textos prontos e respeitosos para enviar ao se candidatar a vagas por WhatsApp ou ao pedir indicação a conhecidos.",
    highlights: [
      "Apresentação educada com nome, vaga e tempo de experiência no ofício",
      "Como nomear e anexar o currículo em PDF pelo celular",
      "Mensagem de acompanhamento (follow-up) sem ser inconveniente",
    ],
  },
];

export default function FreeResourcesClient() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
      {/* ─── Cabeçalho Principal (Acolhedor & Direto) ─── */}
      <header className="mb-10 text-center sm:text-left border-b border-border/70 pb-8">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
          <Sparkles className="size-3.5" aria-hidden="true" />
          <span>Materiais Gratuitos de Apoio à Candidatura</span>
        </div>

        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl md:text-5xl leading-tight">
          Modelos de Currículo DOCX e Materiais de Apoio
        </h1>

        <p className="mt-4 max-w-2xl text-base sm:text-lg leading-relaxed text-muted-foreground">
          Disponibilizamos nossos modelos editáveis e roteiros práticos sem nenhum custo. Para garantir a segurança dos arquivos e enviar sempre a versão mais recente, todo o material é entregue diretamente no seu e-mail.
        </p>

        {/* Nota de Entrega Segura (IHC - Gestão de Expectativa) */}
        <div className="mt-6 flex flex-wrap items-center gap-4 text-xs sm:text-sm text-muted-foreground font-medium">
          <span className="inline-flex items-center gap-1.5 text-foreground font-semibold">
            <Mail className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
            Envio exclusivo por e-mail
          </span>
          <span className="hidden sm:inline" aria-hidden="true">•</span>
          <span>Zero arquivos pesados no navegador</span>
          <span className="hidden sm:inline" aria-hidden="true">•</span>
          <span>100% gratuito e livre de propagandas</span>
        </div>

        <div className="mt-6">
          <a
            href="#receber-materiais"
            className="inline-flex min-h-[48px] items-center gap-2 rounded-full bg-foreground text-background px-6 py-2.5 text-sm font-bold shadow-xs transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground cursor-pointer"
          >
            <span>Informar E-mail para Receber o Pacote</span>
            <ArrowDown className="size-4" aria-hidden="true" />
          </a>
        </div>
      </header>

      {/* ─── SEÇÃO 1: LISTA DE MATERIAIS (COM DOCX EM 1º LUGAR) ─── */}
      <section
        id="lista-materiais"
        aria-labelledby="lista-materiais-title"
        className="mb-12"
      >
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
            Conteúdo do Pacote
          </p>
          <h2
            id="lista-materiais-title"
            className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
          >
            O que você vai receber na sua caixa de entrada
          </h2>
          <p className="mt-1.5 text-sm sm:text-base text-muted-foreground">
            Todos os itens abaixo são enviados juntos em uma mensagem organizada logo após a confirmação.
          </p>
        </div>

        <div className="space-y-4">
          {FREE_MATERIALS.map((material, idx) => {
            const isFirst = idx === 0;

            return (
              <article
                key={material.id}
                className={`relative rounded-2xl border p-5 sm:p-6 transition-colors ${
                  isFirst
                    ? "border-emerald-600/40 bg-emerald-50/40 dark:border-emerald-500/30 dark:bg-emerald-950/20 shadow-xs ring-1 ring-emerald-600/20"
                    : "border-border/80 bg-card hover:border-border"
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                          isFirst
                            ? "bg-emerald-600 text-white dark:bg-emerald-500 dark:text-zinc-950"
                            : "bg-muted text-muted-foreground font-semibold"
                        }`}
                      >
                        {material.badge}
                      </span>
                      <span className="rounded-full border border-border/80 bg-background px-2.5 py-0.5 text-xs font-mono font-medium text-foreground">
                        {material.format}
                      </span>
                    </div>

                    <h3 className="text-lg sm:text-xl font-bold tracking-tight text-foreground pt-1">
                      {material.title}
                    </h3>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400 shrink-0 self-start">
                    <Mail className="size-3.5" aria-hidden="true" />
                    Entrega por E-mail
                  </span>
                </div>

                <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed">
                  {material.description}
                </p>

                <ul className="mt-4 space-y-2 border-t border-border/60 pt-3 text-xs sm:text-sm text-foreground/90">
                  {material.highlights.map((item, itemIdx) => (
                    <li key={itemIdx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      {/* ─── SEÇÃO 2: FORMULÁRIO DE RECEBIMENTO (FLOW DO COMPONENTE) ─── */}
      <section
        id="receber-materiais"
        aria-labelledby="receber-materiais-title"
        className="scroll-mt-12"
      >
        <div className="rounded-2xl border border-emerald-900/10 dark:border-emerald-500/20 bg-card p-2 sm:p-4">
          <LeadCaptureCard
            variant="resume_kit"
            layout="card"
            sourceSlug="recursos-gratuitos"
            sourcePageType="resource_modal"
            title="Receber o Pacote Completo por E-mail"
            description="Informe seu e-mail abaixo. Enviamos o modelo em .DOCX e todos os guias de apoio imediatamente para a sua caixa de entrada."
            className="my-0 border-0 bg-transparent p-4 sm:p-6 shadow-none"
          />
        </div>
      </section>

      {/* ─── SEÇÃO 3: NOTA DE TRANSPARÊNCIA E PRIVACIDADE (IHC) ─── */}
      <footer className="mt-12 border-t border-border/70 pt-6 text-xs text-muted-foreground leading-relaxed space-y-2">
        <div className="flex items-center gap-2 text-foreground font-semibold">
          <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          <span>Privacidade e Segurança Garantidas</span>
        </div>
        <p>
          O Applin é um portal editorial de utilidade pública focado em empregabilidade e carreira. Não vendemos seus dados para terceiros e você pode cancelar o recebimento a qualquer momento em 1 clique no rodapé de qualquer mensagem.
        </p>
      </footer>
    </div>
  );
}
