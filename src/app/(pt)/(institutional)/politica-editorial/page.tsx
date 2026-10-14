import type { Metadata } from "next";
import Link from "next/link";
import StructuredData from "@/components/seo/StructuredData";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";

const pageUrl = "https://applin.com.br/politica-editorial";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Política Editorial | Applin",
  description: "Nossa política editorial e critérios de apuração jornalística e produção de conteúdo.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Política Editorial | Applin",
    description: "Nossa política editorial e critérios de apuração jornalística e produção de conteúdo.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Política editorial | Applin" }],
  },
  twitter: { card: "summary_large_image", title: "Política Editorial | Applin", description: "Nossa política editorial e critérios de apuração jornalística.", images: ["https://applin.com.br/opengraph-image"] },
  robots: { index: true, follow: true },
};

const sections = [
  {
    title: "Como escolhemos os temas",
    text: "Priorizamos dúvidas reais de candidatos, mudanças relevantes nos processos seletivos e temas que ajudam a construir currículos mais claros, objetivos e adequados a vagas reais.",
  },
  {
    title: "Como produzimos os conteúdos",
    text: "Cada artigo é estruturado a partir da intenção de busca, da pergunta principal do leitor e de exemplos aplicáveis. Quando usamos informações externas, registramos as fontes no próprio artigo, com link e data de acesso, para que o leitor possa consultá-las.",
  },
  {
    title: "Fontes e apuração",
    text: "Para notícias, priorizamos fontes primárias e identificáveis: estatísticas e pesquisas oficiais (IBGE, ministérios, órgãos de classe), comunicados de empresas e órgãos reguladores e a legislação vigente. Cada notícia indica a data do fato — distinta da data de publicação — e a fonte consultada.",
  },
  {
    title: "Revisão e atualização",
    text: "Todo conteúdo passa por revisão humana antes da publicação, com revisor identificado em cada artigo. Revisamos conteúdos quando informações, práticas de recrutamento ou recomendações importantes mudam. As datas de atualização e revisão ficam visíveis no artigo, e erros factuais são corrigidos de forma pública e registrada.",
  },
  {
    title: "Independência e transparência",
    text: "O portal editorial é publicado pela Applin, empresa que comercializa serviços de otimização de currículo com inteligência artificial. Os conteúdos editoriais são produzidos de forma independente dos serviços oferecidos. Quando um artigo apresenta um serviço da Applin, essa relação é identificada por meio de uma chamada clara e contextualizada.",
  },
  {
    title: "Diretrizes de Inteligência Artificial",
    text: "A inteligência artificial é utilizada como ferramenta auxiliar para pesquisa, síntese e geração de rascunhos. Todo conteúdo publicado passa por rigorosa checagem e edição humana (Human-in-the-Loop) antes da publicação.",
  },
  {
    title: "Limites do conteúdo",
    text: "Os artigos são informativos e não substituem orientação jurídica, contábil, médica ou profissional individualizada. O leitor deve avaliar sua situação antes de tomar decisões.",
  },
] as const;

export default function EditorialPolicyPage() {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Política Editorial | Applin",
          description: "Nossa política editorial e critérios de apuração jornalística e produção de conteúdo.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main id="main-content" className="flex-1 container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Sobre nós</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">Política Editorial</h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          O portal editorial da Applin produz notícias, guias práticos e análises para ajudar candidatos a se informarem sobre currículo, recrutamento e mercado de trabalho, e a comunicarem sua experiência com clareza.
        </p>

        <div className="mt-12 space-y-6 text-sm leading-relaxed text-muted-foreground md:text-base">
          {sections.map((section) => (
            <section key={section.title}>
              <h2 className="mb-2 text-lg font-semibold text-[var(--editorial-body-text)]">{section.title}</h2>
              <p>{section.text}</p>
            </section>
          ))}
          <section>
            <h2 className="mb-2 text-lg font-semibold text-[var(--editorial-body-text)]">Correções, erratas e canal com a redação</h2>
            <p>
              Prezamos pelo rigor factual e pela transparência em todas as publicações. Se você identificou alguma informação imprecisa, desatualizada ou deseja sugerir correções, consulte nossa{" "}
              <Link href="/politica-de-correcoes" className="font-semibold text-primary underline underline-offset-2">
                Política de Correções
              </Link>{" "}
              ou entre em contato diretamente através do canal oficial de{" "}
              <Link href="/contato-redacao" className="font-semibold text-primary underline underline-offset-2">
                Contato da Redação
              </Link>.
            </p>
          </section>
          <p>
            <strong className="font-semibold text-[var(--editorial-body-text)]">Última atualização desta política:</strong> 24 de setembro de 2026.
          </p>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
