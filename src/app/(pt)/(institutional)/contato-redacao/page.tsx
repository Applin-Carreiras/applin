import type { Metadata } from "next";
import Link from "next/link";
import StructuredData from "@/components/seo/StructuredData";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";

const pageUrl = "https://applin.com.br/contato-redacao";

export const metadata: Metadata = {
  metadataBase: new URL('https://applin.com.br'),
  title: 'Contato da Redação | Applin',
  description: 'Canal oficial de atendimento editorial da Applin para assessorias de imprensa, órgãos públicos, fontes e leitores.',
  alternates: { canonical: 'https://applin.com.br/contato-redacao' },
  openGraph: {
    title: 'Contato da Redação | Applin',
    description: 'Canal oficial de atendimento editorial da Applin para assessorias de imprensa, órgãos públicos, fontes e leitores.',
    url: 'https://applin.com.br/contato-redacao',
    type: 'website',
    siteName: 'Applin',
    locale: 'pt_BR',
    images: [{ url: 'https://applin.com.br/opengraph-image', width: 1200, height: 630, alt: 'Contato da Redação | Applin' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Contato da Redação | Applin',
    description: 'Canal oficial de atendimento editorial da Applin para assessorias, órgãos e leitores.',
    images: ['https://applin.com.br/opengraph-image'],
  },
  robots: {
    index: true,
    follow: true,
    'max-image-preview': 'large',
    'max-snippet': -1,
    'max-video-preview': -1,
  },
};

export default function ContatoRedacaoPage() {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Contato da Redação | Applin",
          description: "Canal oficial de atendimento editorial da Applin para assessorias de imprensa, órgãos públicos, fontes e leitores.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main id="main-content" className="flex-1 container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Atendimento Editorial</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
          Contato da Redação
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Este é o canal oficial de atendimento do portal editorial da Applin para envio de pautas, releases de imprensa, relatórios de mercado, dúvidas e pedidos de posicionamento institucional.
        </p>

        <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              1. Pautas e Assessoria de Imprensa
            </h2>
            <p>
              Recebemos releases, estudos salariais, pesquisas sobre mercado de trabalho e anúncios corporativos de relevância para candidatos e profissionais. Envie suas informações diretamente para a nossa redação:
            </p>
            <p className="mt-3 rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-sm text-foreground">
              redacao@applin.com.br
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              2. Pedidos de Retificação e Erratas
            </h2>
            <p>
              Para apontar incorreções de dados, alterações de prazos de editais ou retificações de reportagens, utilize o canal prioritário da nossa{" "}
              <Link href="/politica-de-correcoes" className="font-semibold text-primary underline underline-offset-2">
                Política de Correções
              </Link>{" "}
              ou escreva para <strong>correcoes@applin.com.br</strong>.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              3. Editor Responsável e Linha Editorial
            </h2>
            <p>
              O portal editorial da Applin tem como foco a educação profissional, processos seletivos e a empregabilidade no Brasil. Conheça detalhadamente nossos critérios na{" "}
              <Link href="/politica-editorial" className="font-semibold text-primary underline underline-offset-2">
                Política Editorial
              </Link>{" "}
              e acompanhe nossos profissionais nas redes oficiais:
            </p>
            <ul className="mt-3 list-disc list-inside space-y-1">
              <li>
                <a
                  href="https://www.linkedin.com/in/genildoburgos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  Perfil no LinkedIn do Editor
                </a>
              </li>
              <li>
                <a
                  href="https://github.com/genildoburgos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-primary hover:underline"
                >
                  Repositório e Governança do Projeto no GitHub
                </a>
              </li>
            </ul>
          </section>

          <p className="pt-4 border-t border-border/70 text-xs text-muted-foreground">
            <strong className="font-semibold text-[var(--editorial-body-text)]">Horário de atendimento:</strong> Segunda a sexta-feira, das 09h às 18h (horário de Brasília).
          </p>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
