"use client";

import EditorialHeroFaixa from "@/components/landing/EditorialHeroFaixa";
import QuickShortcutsBar from "@/components/landing/QuickShortcutsBar";
import StartHereSection from "@/components/landing/StartHereSection";
import NewsCompactFeedSection from "@/components/landing/NewsCompactFeedSection";
import HowWeReportSection from "@/components/landing/HowWeReportSection";
import EditorialHubsSection from "@/components/landing/EditorialHubsSection";
import EditorialClosingSection from "@/components/landing/EditorialClosingSection";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";
import type { FaqItem } from "@/components/landing/FaqSection";

export const EDITORIAL_PORTAL_FAQ: FaqItem[] = [
  {
    question: "O que é o Applin e qual é a sua missão?",
    answer:
      "O Applin é um portal editorial de empregabilidade e carreira que produz guias práticos, análises sobre processos seletivos e tutoriais de formatação de currículo para sistemas de inteligência artificial e triagem automatizada (ATS). Nossa missão é democratizar a informação técnica de alta qualidade para que todo profissional consiga demonstrar seu valor real aos recrutadores.",
  },
  {
    question: "Como os sistemas de triagem ATS (como a Gupy) avaliam um currículo?",
    answer:
      "Os sistemas ATS (Applicant Tracking Systems) utilizam algoritmos de correspondência semântica e palavras-chave para cruzar as exigências da vaga com as experiências descritas pelo candidato. Elementos como formatação em coluna única, títulos de seção padronizados e métricas quantificáveis de resultados aumentam consideravelmente a compatibilidade e a pontuação do currículo.",
  },
  {
    question: "Qual é a metodologia editorial e o processo de apuração dos guias do Applin?",
    answer:
      "Nossa redação combina pesquisa aprofundada de mercado, fontes oficiais (como CBO, Ministério do Trabalho e IBGE), análise de diretrizes técnicas de ATS e síntese de dados. Todo conteúdo passa por checagem factual e revisão técnica humana antes da publicação, seguindo as diretrizes da nossa Política Editorial.",
  },
  {
    question: "Como utilizar os modelos e tutoriais do portal na minha candidatura?",
    answer:
      "Recomendamos explorar os guias da categoria de Currículo para entender a estrutura recomendada para sua área, adaptar suas conquistas com verbos de ação e palavras-chave específicas da vaga desejada, e organizar seu histórico em formatos universais e legíveis por máquina (como PDF padrão ou Word/DOCX).",
  },
  {
    question: "Como o Applin analisa o impacto da Inteligência Artificial no mercado de trabalho?",
    answer:
      "Monitoramos tendências de contratação, novas exigências de competências técnicas e comportamentais, e as mudanças na dinâmica de seleção entre candidatos e empresas. Nossos artigos na categoria de Mercado de Trabalho trazem análises fundamentadas em dados reais sobre as transformações no emprego.",
  },
  {
    question: "Como entrar em contato com a equipe de redação ou propor pautas?",
    answer:
      "Disponibilizamos canais diretos para envio de sugestões, relatos profissionais e solicitações de checagem através da nossa página de Contato da Redação e da Política de Correções.",
  },
];

interface InstitutionalLandingClientProps {
  posts?: readonly BlogRegistryPost[];
}

export default function InstitutionalLandingClient({
  posts,
}: InstitutionalLandingClientProps = {}) {
  const allPosts = posts ?? (blogPostsFromRegistry as readonly BlogRegistryPost[]);
  const publishedPtPosts = allPosts.filter(
    (p) => p.status === "published" && p.locale === "pt-BR"
  );

  // Faixa 1: Destaque Principal (curriculo-ats-o-que-e) + 2 Secundárias
  const featured =
    publishedPtPosts.find((p) => p.slug === "curriculo-ats-o-que-e") ??
    publishedPtPosts[0] ??
    null;

  const secondaryCandidates = [
    publishedPtPosts.find((p) => p.slug === "como-passar-na-gupy-dicas-curriculo"),
    publishedPtPosts.find((p) => p.slug === "curriculo-simples-pronto"),
  ].filter((p): p is BlogRegistryPost => Boolean(p && p !== featured));

  if (secondaryCandidates.length < 2) {
    const fallbacks = publishedPtPosts.filter(
      (p) => p !== featured && !secondaryCandidates.includes(p) && p.type !== "news"
    );
    while (secondaryCandidates.length < 2 && fallbacks.length > 0) {
      secondaryCandidates.push(fallbacks.shift()!);
    }
  }

  return (
    <div className="relative flex flex-col overflow-hidden bg-background">
      {/* Faixa 1: Destaque Principal + 2 Matérias Secundárias de carreira/currículo */}
      <EditorialHeroFaixa featured={featured} secondary={secondaryCandidates} />

      {/* Faixa 2: Barra de atalhos rápidos com chips de alto contraste por ocupação */}
      <QuickShortcutsBar />

      {/* Faixa 3: Bloco "Comece por Aqui" com os 5 guias-pilar */}
      <StartHereSection />

      {/* Faixa 4: Últimas Notícias e Análises em feed compacto e limpo */}
      <NewsCompactFeedSection articles={publishedPtPosts} />

      {/* Faixa 5: Box institucional "Como Apuramos" (E-E-A-T, transparência e link para /politica-editorial) */}
      <HowWeReportSection />

      {/* Faixa 6: Vitrines temáticas dos 5 Hubs (Currículo, Carreira, Emprego, Profissões, Mercado) */}
      <EditorialHubsSection />

      {/* Captura de Leads / Modelo Harvard */}
      <section
        id="captura-modelo-harvard"
        aria-label="Modelo de Currículo Profissional Padrão Harvard"
        className="container mx-auto max-w-screen-xl px-4 py-8 sm:px-8"
      >
        <LeadCaptureCard
          variant="resume_kit"
          sourcePageType="blog_home"
          sourceSlug="home-editorial"
        />
      </section>

      {/* Faixa 7: Bloco de encerramento sóbrio com link para Central de Ajuda e Contato da Redação */}
      <EditorialClosingSection faqQuestions={EDITORIAL_PORTAL_FAQ} />
    </div>
  );
}
