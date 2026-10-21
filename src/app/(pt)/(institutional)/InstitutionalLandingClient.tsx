"use client";

import Footer from "@/components/layout/Footer";
import RootHeader from "@/components/layout/RootHeader";
import BeforeAfterComparison from "@/components/landing/BeforeAfterComparison";
import FaqSection from "@/components/landing/FaqSection";
import HeroSection from "@/components/landing/HeroSection";
import EditorialHubsSection from "@/components/landing/EditorialHubsSection";
import TestimonialsSection from "@/components/landing/Testimonials";
import TrustSection from "@/components/landing/TrustSection";
import BlogPreviewSection from "@/components/landing/BlogPreviewSection";
import FinalCtaSection from "@/components/landing/FinalCtaSection";
import type { FaqItem } from "@/components/landing/FaqSection";

const EDITORIAL_PORTAL_FAQ: FaqItem[] = [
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

export default function InstitutionalLandingClient() {
  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
      <RootHeader />

      <main id="main-content">
        <HeroSection
          variant="A"
          landingVersion="editorial_pivot_v1"
          title={
            <>
              <span className="block">Guias práticos de currículo</span>
              <span className="block">e aprovação em vagas reais</span>
            </>
          }
          subtitle="Aprenda a estruturar seu currículo para sistemas de triagem ATS, destacar suas melhores experiências e avançar nos processos seletivos mais disputados do mercado."
          ctaLabel="Explorar guias e tutoriais"
          ctaHref="/blog"
          subCta="Conteúdo editorial independente • Foco em triagem ATS e Gupy • 100% gratuito"
          secondaryLink={{ label: "Guias para ATS", href: "/blog/curriculo" }}
          showBadge={false}
          backgroundImage="/images/landing/candidates/hero-grupo-profissoes-01.webp"
          centered
        />

        <EditorialHubsSection />
        <BlogPreviewSection />
        <BeforeAfterComparison />
        <TestimonialsSection audienceMode="worker-first" />
        <TrustSection />
        <FaqSection questions={EDITORIAL_PORTAL_FAQ} />
        <FinalCtaSection />
      </main>

      <Footer />
    </div>
  );
}
