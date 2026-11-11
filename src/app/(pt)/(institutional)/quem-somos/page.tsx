import type { Metadata } from "next";
import Link from "next/link";
import StructuredData from "@/components/seo/StructuredData";

const pageUrl = "https://applin.com.br/quem-somos";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Quem Somos | Applin",
  description: "Conheça o Applin, portal editorial independente dedicado a guias práticos de carreira, empregabilidade e formatação de currículo para sistemas ATS no Brasil.",
  alternates: {
    canonical: pageUrl,
    types: {
      "application/rss+xml": "https://applin.com.br/feed.xml",
    },
  },
  openGraph: {
    title: "Quem Somos | Applin",
    description: "Conheça o Applin, portal editorial independente dedicado a guias práticos de carreira, empregabilidade e formatação de currículo para sistemas ATS no Brasil.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Quem Somos | Applin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quem Somos | Applin",
    description: "Conheça o Applin, portal editorial independente de carreira, empregabilidade e currículo ATS.",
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
    <>
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Quem Somos | Applin",
          description: "Conheça o Applin, portal editorial independente dedicado a guias práticos de carreira, empregabilidade e formatação de currículo para sistemas ATS no Brasil.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <div className="container mx-auto max-w-4xl px-4 pb-24 pt-12 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Institucional</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
          Quem Somos
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          O Applin é um portal editorial independente voltado para empregabilidade, desenvolvimento de carreira e orientação prática no mercado de trabalho privado brasileiro. Publicamos análises, pesquisas e guias práticos sobre triagem automatizada (ATS) para que profissionais de diferentes gerações e ofícios alcancem mais entrevistas e oportunidades reais.
        </p>

        <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Nossa Missão</h2>
            <p>
              Democratizar o acesso a orientações qualificadas sobre recrutamento e seleção no Brasil. Acreditamos que todo profissional merece comunicar seu valor e suas conquistas de forma clara, técnica e competitiva, superando barreiras geradas por formatações incompatíveis ou filtros de triagem opacos.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Portal Editorial</h2>
            <p>
              Mantemos uma publicação editorial independente com guias aprofundados, artigos técnicos e análises sobre o mercado corporativo. Nosso conteúdo é produzido sob critérios rigorosos de apuração, com uso ético de inteligência artificial supervisionada por revisão humana obrigatória. Saiba mais em nossa{" "}
              <Link href="/politica-editorial" className="font-semibold text-primary underline underline-offset-2">
                Política Editorial
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Fundador e Editor Responsável</h2>
            <p>
              O Applin foi fundado e é editado por <strong>Genildo Burgos</strong>, pesquisador de ergonomia digital, especialista em arquitetura de software e tecnologia de recrutamento (sistemas ATS), e articulista convidado em portais de referência em Recursos Humanos e Carreira, incluindo o portal RH Pra Você (Grupo TopRH). Conheça sua trajetória e artigos na{" "}
              <Link href="/autor/genildo-burgos" className="font-semibold text-primary underline underline-offset-2">
                página do autor
              </Link>.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">Equipe Editorial e Autoria</h2>
            <p>
              As publicações do Applin contam com a apuração técnica da <strong>Applin Editorial</strong> e de especialistas convidados, com fundamentação em normas do Ministério do Trabalho e Emprego (MTE) e dados públicos de empregabilidade. Conheça nossa linha e acervo na{" "}
              <Link href="/autor/applin-editorial" className="font-semibold text-primary underline underline-offset-2">
                página de autoria editorial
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
              O Applin é uma publicação editorial independente dedicada à orientação de carreira, empregabilidade e tecnologia de recrutamento. Todas as nossas iniciativas e publicações editoriais operam em conformidade com as leis vigentes de proteção de dados (LGPD) e diretrizes éticas de transparência e livre acesso ao público.
            </p>
          </section>
        </div>
      </div>
    </>
  );
}
