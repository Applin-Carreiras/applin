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
  description: "Diretrizes de apuração, critérios editoriais, uso ético de inteligência artificial e transparência comercial da Applin.",
  alternates: { canonical: pageUrl },
  openGraph: {
    title: "Política Editorial | Applin",
    description: "Diretrizes de apuração, critérios editoriais, uso ético de inteligência artificial e transparência comercial da Applin.",
    url: pageUrl,
    type: "website",
    siteName: "Applin",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Política editorial | Applin" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Política Editorial | Applin",
    description: "Diretrizes de apuração, critérios editoriais, uso ético de IA e transparência comercial.",
    images: ["https://applin.com.br/opengraph-image"],
  },
  robots: { index: true, follow: true },
};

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
          description: "Diretrizes de apuração, critérios editoriais, uso ético de inteligência artificial e transparência comercial da Applin.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />
      <main id="main-content" className="flex-1 container mx-auto max-w-4xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-primary">Transparência e Governança</p>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[var(--editorial-body-text)] md:text-4xl">
          Política Editorial
        </h1>
        <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground md:text-lg">
          O portal editorial e blog da Applin produz guias práticos, análises aprofundadas e orientações técnicas de carreira para apoiar profissionais em busca de recolocação ou avanço no mercado de trabalho privado brasileiro.
        </p>

        <div className="mt-12 space-y-8 text-sm leading-relaxed text-muted-foreground md:text-base">
          {/* Seção 1 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              1. Quem somos e nosso propósito
            </h2>
            <p>
              A Applin nasceu com a missão de transformar a forma como candidatos se apresentam profissionalmente. Nosso propósito editorial é desmistificar o recrutamento moderno, oferecendo informações acessíveis, técnicas e confiáveis sobre estruturação curricular, plataformas de seleção e estratégias reais de contratação corporativa no Brasil.
            </p>
          </section>

          {/* Seção 2 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              2. Como escolhemos pautas e temas
            </h2>
            <p>
              Nossa grade editorial é guiada pelas dúvidas e dificuldades reais dos candidatos: triagem por sistemas automatizados (Applicant Tracking Systems - ATS), adequação do currículo às descrições de vagas corporativas, transição de carreira, regras trabalhistas sob a Consolidação das Leis do Trabalho (CLT) e dinâmicas de entrevista no setor privado. Não publicamos conteúdos sensacionalistas, especulações sem embasamento ou promessas enganosas de aprovação imediata.
            </p>
          </section>

          {/* Seção 3 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              3. Rigor de fontes e apuração
            </h2>
            <p>
              Prezamos pelo compromisso estrito com fontes primárias, verificáveis e idôneas:
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-6">
              <li>
                <strong>Órgãos oficiais e estatísticas públicas:</strong> Ministério do Trabalho e Emprego (MTE), Instituto Brasileiro de Geografia e Estatística (IBGE) e dados consolidados do CAGED.
              </li>
              <li>
                <strong>Legislação vigente:</strong> Textos oficiais da CLT e normas regulamentadoras do trabalho no Brasil.
              </li>
              <li>
                <strong>Mercado e tecnologia de recrutamento:</strong> Relatórios consolidados, documentações técnicas de plataformas de ATS líderes de mercado e pesquisas de associações profissionais de Recursos Humanos.
              </li>
            </ul>
            <p className="mt-2">
              Todas as referências externas recebem links de atribuição e indicação de contexto para que o leitor possa checar as informações na origem.
            </p>
          </section>

          {/* Seção 4 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              4. Uso ético e assistido de Inteligência Artificial (Human-in-the-Loop)
            </h2>
            <p>
              Adotamos inteligência artificial exclusivamente como ferramenta complementar de apoio à pesquisa exploratória, organização estrutural e geração de rascunhos preliminares. É terminantemente vedada a publicação automática ou não supervisionada de conteúdos por IA.
            </p>
            <p className="mt-2">
              Todo artigo passa obrigatoriamente por curadoria, checagem factual e revisão textual aprofundada por profissionais humanos antes da publicação. Cada publicação identifica claramente seu autor e revisor responsável.
            </p>
          </section>

          {/* Seção 5 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              5. Política de correções, erratas e canal com a redação
            </h2>
            <p>
              Prezamos pelo rigor factual inegociável. Caso identifiquemos qualquer imprecisão, ambiguidade ou informação desatualizada, efetuamos a devida correção com transparência, registrando a data de atualização. Leitores e profissionais podem consultar detalhadamente nossa{" "}
              <Link href="/politica-de-correcoes" className="font-semibold text-primary underline underline-offset-2">
                Política de Correções
              </Link>{" "}
              ou enviar sugestões e pedidos de retificação diretamente pelo{" "}
              <Link href="/contato-redacao" className="font-semibold text-primary underline underline-offset-2">
                Contato da Redação
              </Link>.
            </p>
          </section>

          {/* Seção 6 */}
          <section>
            <h2 className="mb-2 text-xl font-semibold text-[var(--editorial-body-text)]">
              6. Transparência comercial e relação com os serviços pagos da Applin
            </h2>
            <p>
              O portal editorial e blog é de titularidade e mantido pela <strong>Applin</strong>, uma empresa de tecnologia que desenvolve e comercializa soluções de software para diagnóstico, elaboração e otimização profissional de currículos com suporte de inteligência artificial.
            </p>
            <p className="mt-2">
              A equipe de produção editorial atua com total independência nas análises e orientações de carreira: nossas recomendações sobre mercado de trabalho visam exclusivamente capacitar o candidato de forma isenta. Sempre que um artigo apresentar ou sugerir a utilização de um produto ou serviço pago da Applin, essa relação comercial é informada de maneira explícita, destacada e contextualizada ao leitor.
            </p>
          </section>

          {/* Limites e aviso */}
          <section className="rounded-lg border border-[var(--editorial-card-border,#e5e7eb)] bg-[var(--editorial-card-bg,#f9fafb)] p-4 text-xs text-muted-foreground">
            <p>
              <strong>Aviso legal:</strong> Os artigos e guias publicados neste portal possuem caráter puramente educativo e informativo. Não substituem consultoria jurídica trabalhista, orientação contábil individualizada ou decisões de recrutadores soberanos em seus respectivos processos seletivos.
            </p>
          </section>

          <p className="pt-2">
            <strong className="font-semibold text-[var(--editorial-body-text)]">Última atualização desta política:</strong> 21 de outubro de 2026.
          </p>
        </div>
      </main>
      <Footer />
      <FloatingAction mode="top" />
    </div>
  );
}
