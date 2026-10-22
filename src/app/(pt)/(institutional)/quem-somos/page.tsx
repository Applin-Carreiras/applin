import type { Metadata } from "next";
import Link from "next/link";
import StructuredData from "@/components/seo/StructuredData";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";

const pageUrl = "https://applin.com.br/quem-somos";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Quem Somos | Applin",
  description: "Conheça a Applin, plataforma de tecnologia para carreira e empregabilidade e portal editorial de apoio ao candidato no mercado de trabalho.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Quem Somos | Applin",
    description: "Conheça a Applin, plataforma de tecnologia para carreira e empregabilidade e portal editorial de apoio ao candidato no mercado de trabalho.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Quem Somos | Applin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quem Somos | Applin",
    description: "Conheça a Applin, plataforma de tecnologia para carreira e empregabilidade e portal editorial de apoio ao candidato.",
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    "max-image-preview": "large",
    "max-snippet": -1,
    "max-video-preview": -1,
  },
};

export default function QuemSomos() {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Quem Somos | Applin",
          description: "Conheça a Applin, plataforma de tecnologia para carreira e empregabilidade e portal editorial de apoio ao candidato no mercado de trabalho.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main id="main-content" className="flex-1 container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Institucional</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
          Quem Somos
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          A Applin é uma plataforma de tecnologia voltada para empregabilidade e desenvolvimento de carreira no mercado de trabalho privado. Desenvolvemos soluções com inteligência artificial para elaboração, diagnóstico e otimização de currículos profissionais, ajudando candidatos a superar a triagem automatizada (ATS) e avançar em processos seletivos.
        </p>

        <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Nossa Missão</h2>
            <p>
              Democratizar o acesso a ferramentas avançadas de carreira e à informação qualificada sobre recrutamento e seleção no Brasil. Acreditamos que todo profissional merece comunicar seu valor e suas conquistas de forma clara, técnica e competitiva, sem barreiras geradas por formatos inadequados ou filtros opacos de triagem.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Portal Editorial</h2>
            <p>
              Além de nossas ferramentas de tecnologia de currículo, mantemos uma publicação editorial independente com guias aprofundados, artigos técnicos e análises sobre o mercado corporativo. Nosso conteúdo é produzido sob critérios rigorosos de apuração, com uso ético de inteligência artificial supervisionada por revisão humana obrigatória. Saiba mais em nossa{" "}
              <Link href="/politica-editorial" className="font-semibold text-primary underline underline-offset-2">
                Política Editorial
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Fundador e Editor Responsável</h2>
            <p>
              A Applin foi fundada e é editada por <strong>Genildo Burgos</strong>, desenvolvedor de software, pesquisador de produto e especialista em tecnologia de recrutamento e sistemas ATS. Conheça sua trajetória e artigos na{" "}
              <Link href="/autor/genildo-burgos" className="font-semibold text-primary underline underline-offset-2">
                página do autor
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Sede Operacional</h2>
            <p>
              Salvador, Bahia — Brasil.
            </p>
          </section>

          <section className="pt-4 border-t border-[var(--editorial-card-border,#e5e7eb)]">
            <p className="text-xs text-muted-foreground">
              A Applin é uma empresa privada de tecnologia. Todos os nossos serviços comerciais e publicações editoriais operam em conformidade com as leis vigentes de proteção de dados (LGPD) e diretrizes éticas de transparência ao consumidor.
            </p>
          </section>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
