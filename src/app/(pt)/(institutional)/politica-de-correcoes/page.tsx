import type { Metadata } from "next";
import Link from "next/link";
import StructuredData from "@/components/seo/StructuredData";
import RootHeader from "@/components/layout/RootHeader";
import Footer from "@/components/layout/Footer";
import FloatingAction from "@/components/common/FloatingAction";

const pageUrl = "https://applin.com.br/politica-de-correcoes";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Política de Correções e Retificações | Applin",
  description: "Nossa política de correções, erratas, transparência e rigor factual em conformidade com a Lei 13.188/2015.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Política de Correções e Retificações | Applin",
    description: "Nossa política de correções, erratas, transparência e rigor factual em conformidade com a Lei 13.188/2015.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Política de Correções | Applin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Política de Correções e Retificações | Applin",
    description: "Nossa política de correções, erratas e rigor factual.",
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

export default function PoliticaCorrecoesPage() {
  return (
    <div className="editorial flex min-h-screen flex-col bg-[var(--editorial-bg)] text-[var(--editorial-body-text)]">
      <RootHeader variant="blog" />
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Política de Correções e Retificações | Applin",
          description: "Nossa política de correções, erratas e rigor factual em conformidade com a Lei 13.188/2015.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main id="main-content" className="flex-1 container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Transparência e Rigor</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
          Política de Correções e Erratas
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          O portal editorial da Applin preza pelo compromisso inegociável com a exatidão, rigor factual e transparência com seus leitores, em plena consonância com a legislação brasileira (Lei nº 13.188/2015).
        </p>

        <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              1. Compromisso com a Verdade e Retificação Pública
            </h2>
            <p>
              Reconhecemos que equívocos podem ocorrer em apurações dinâmicas. Sempre que um erro factual, imprecisão de dados ou falha de interpretação for identificada em nossos artigos ou matérias, nossa equipe atua prontamente para retificar o conteúdo de forma transparente, registrando a correção no próprio texto.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              2. Metas e Prazos de Resposta
            </h2>
            <p>
              Nossa equipe editorial estabelece a meta de apurar e retificar matérias em até <strong>2 horas úteis</strong> após a verificação e confirmação oficial da fonte — seja sobre prazos de processos seletivos, cronogramas de editais, erratas de órgãos públicos ou informações corporativas.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              3. Como Sinalizamos Correções nos Artigos
            </h2>
            <p>
              As correções factuais são acompanhadas de notas de rodapé ou avisos no topo do artigo, indicando a data e horário da retificação e a informação corrigida. Não apagamos o histórico de forma velada: a transparência com o leitor é a prioridade.
            </p>
          </section>

          <section>
            <h2 className="mb-3 text-xl font-semibold text-[var(--editorial-body-text)]">
              4. Canal Oficial para Envio de Correções
            </h2>
            <p>
              Se você é leitor, fonte, representante institucional ou assessoria de imprensa e identificou alguma inconsistência em nossos conteúdos, envie sua solicitação fundamentada para o nosso e-mail dedicado:
            </p>
            <p className="mt-3 rounded-lg border border-border/80 bg-muted/40 p-4 font-mono text-sm text-foreground">
              correcoes@applin.com.br
            </p>
            <p className="mt-4">
              Você também pode consultar nossos canais institucionais na página de{" "}
              <Link href="/contato-redacao" className="font-semibold text-primary underline underline-offset-2">
                Contato da Redação
              </Link>{" "}
              ou ler nossas diretrizes completas na{" "}
              <Link href="/politica-editorial" className="font-semibold text-primary underline underline-offset-2">
                Política Editorial
              </Link>.
            </p>
          </section>

          <p className="pt-4 border-t border-border/70 text-xs text-muted-foreground">
            <strong className="font-semibold text-[var(--editorial-body-text)]">Última atualização desta política:</strong> 24 de setembro de 2026.
          </p>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
