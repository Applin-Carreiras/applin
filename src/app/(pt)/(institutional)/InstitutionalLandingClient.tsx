"use client";

import EditorialHeroFaixa from "@/components/landing/EditorialHeroFaixa";
import QuickShortcutsBar from "@/components/landing/QuickShortcutsBar";
import StartHereSection from "@/components/landing/StartHereSection";
import NewsCompactFeedSection from "@/components/landing/NewsCompactFeedSection";
import HowWeReportSection from "@/components/landing/HowWeReportSection";
import EditorialHubsSection from "@/components/landing/EditorialHubsSection";
import EditorialClosingSection, { type FaqItem } from "@/components/landing/EditorialClosingSection";
import LeadCaptureCard from "@/components/funnel/LeadCaptureCard";
import { blogPostsFromRegistry, type BlogRegistryPost } from "@/lib/editorial/registry";

export const EDITORIAL_PORTAL_FAQ: FaqItem[] = [
  {
    question: "Como vencer o preconceito de idade (filtro etarista) na triagem de vagas?",
    answer:
      "Para contornar filtros automáticos de idade e valorizar sua bagagem, foque nos últimos 10 a 15 anos de trajetória profissional. Apresente um resumo inicial evidenciando pontualidade, estabilidade, capacidade de resolver problemas práticos e domínio das ferramentas da sua área. Não é obrigatório incluir datas de formação antiga ou idade no cabeçalho do documento.",
  },
  {
    question: "Como colocar trabalho autônomo, diarista ou bicos no currículo?",
    answer:
      "Experiência prática sem carteira assinada tem valor real para os contratantes. Organize esse histórico sob o título 'Trabalhador Autônomo' ou 'Prestação de Serviços', informando o período de atuação, os tipos de clientes atendidos (como residências, lojas ou condomínios) e as principais tarefas executadas (manutenção, pintura, elétrica, cuidados ou transporte).",
  },
  {
    question: "Como mandar mensagem educada e profissional para vagas no WhatsApp?",
    answer:
      "Envie uma mensagem curta e respeitosa: dê 'Bom dia' ou 'Boa tarde', apresente seu nome completo, cite o nome da vaga e onde viu a divulgação. Destaque em uma frase seus anos de experiência no ofício e envie seu currículo em formato PDF com seu nome no arquivo (por exemplo: Curriculo-Carlos-Silva.pdf).",
  },
  {
    question: "Como enviar currículo em formato simples (Word ou PDF) sem ser travado por robôs (ATS)?",
    answer:
      "Sistemas de triagem como a Gupy leem com mais precisão arquivos limpos em formato Word (.docx) ou PDF de texto puro. Evite artes complexas feitas no Canva com caixas de texto sobrepostas, ícones gráficos no lugar de palavras ou fotos decorativas. Mantenha seções padrão: Dados de Contato, Objetivo, Experiência e Cursos.",
  },
  {
    question: "O Applin cobra por modelos de currículo ou serviços de revisão?",
    answer:
      "Não. O Applin opera 100% como portal editorial gratuito e aberto. Não comercializamos serviços de elaboração de currículo, não fazemos cobranças por PIX ou cartão e todos os nossos modelos e guias estão disponíveis livremente para leitura e cópia.",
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
    publishedPtPosts.find((p) => p.slug === "como-enviar-curriculo-pelo-whatsapp"),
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
