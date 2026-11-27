import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ShieldCheck, BarChart3, Users, Newspaper, Calculator } from "lucide-react";
import StructuredData from "@/components/seo/StructuredData";
import { EDITORIAL_AUTHORS } from "@/lib/editorial/authors";

const pageUrl = "https://applin.com.br/quem-somos";

export const metadata: Metadata = {
  metadataBase: new URL("https://applin.com.br"),
  title: "Quem Somos | Applin Carreiras",
  description:
    "Conheça o Applin Carreiras, portal editorial brasileiro independente de trabalho, carreira, negócios MEI, direitos CLT e dados do mercado com fontes oficiais.",
  alternates: {
    canonical: pageUrl,
    types: {
      "application/rss+xml": "https://applin.com.br/feed.xml",
    },
  },
  openGraph: {
    title: "Quem Somos | Applin Carreiras",
    description:
      "Conheça o Applin Carreiras, portal editorial brasileiro independente de trabalho, carreira, negócios MEI, direitos CLT e dados do mercado com fontes oficiais.",
    url: pageUrl,
    type: "website",
    siteName: "Applin Carreiras",
    images: [{ url: "https://applin.com.br/opengraph-image", width: 1200, height: 630, alt: "Quem Somos | Applin Carreiras" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Quem Somos | Applin Carreiras",
    description:
      "Portal editorial independente de carreira, mercado de trabalho, negócios MEI e direitos no Brasil.",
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

const COVERAGE_PILLARS = [
  {
    title: "Notícias & Mercado de Trabalho",
    description: "Cobertura diária de vagas formais (Novo Caged), desemprego (IBGE) e mudanças nas leis trabalhistas.",
    href: "/noticias",
    icon: Newspaper,
  },
  {
    title: "Indicadores do Brasil",
    description: "Painel ao vivo com Salário Mínimo, PNAD/IBGE, IPCA e Selic explicados para o bolso do trabalhador.",
    href: "/indicadores",
    icon: BarChart3,
  },
  {
    title: "Carreira, Ofícios & 50+",
    description: "Guias práticos para profissionais experientes, ofícios essenciais, trabalho autônomo e abordagem direta.",
    href: "/?categoria=maturidade-45",
    icon: Users,
  },
  {
    title: "Ferramentas Gratuitas",
    description: "Calculadoras de rescisão CLT e geradores práticos sem cadastro e sem cobrança.",
    href: "/ferramentas",
    icon: Calculator,
  },
] as const;

export default function QuemSomos() {
  const institutionalAuthor = EDITORIAL_AUTHORS.find((a) => a.slug === "applin-editorial");
  const specialistAuthors = EDITORIAL_AUTHORS.filter((a) => a.type === "Person");

  return (
    <main className="min-h-screen pb-20 bg-white dark:bg-zinc-950">
      <StructuredData
        data={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          "@id": `${pageUrl}#webpage`,
          url: pageUrl,
          name: "Quem Somos | Applin Carreiras",
          description:
            "Conheça o Applin Carreiras, portal editorial brasileiro independente de trabalho, carreira, negócios MEI, direitos CLT e dados do mercado com fontes oficiais.",
          isPartOf: { "@id": "https://applin.com.br/#website" },
          publisher: { "@id": "https://applin.com.br/#organization" },
        }}
      />

      {/* ─── Topo Editorial Institucional ─── */}
      <section className="bg-[#0A2540] text-white py-12 sm:py-16 px-4 sm:px-6 lg:px-8 border-b border-white/10">
        <div className="mx-auto max-w-5xl">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-300">
            Institucional · Applin Carreiras
          </p>
          <h1 className="mt-3 font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white">
            Quem Somos
          </h1>
          <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-slate-300">
            O <strong>Applin Carreiras</strong> é um portal editorial brasileiro independente dedicado a carreiras, mercado de trabalho, negócios reais (MEI/autônomos) e direitos do trabalhador — com linguagem direta, respeito à experiência de quem trabalha e checagem rigorosa em dados oficiais do Brasil.
          </p>
        </div>
      </section>

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-10 space-y-12">
        {/* ─── Missão e Posicionamento ─── */}
        <section className="grid gap-8 md:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-serif text-xl font-bold text-[#0A2540] dark:text-white">
              Nossa Missão
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Traduzir a economia real, as leis trabalhistas e as transformações do emprego no Brasil para quem sustenta a família com trabalho honesto — especialmente profissionais maduros (45+), trabalhadores operacionais, autônomos e pequenos empreendedores.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 bg-white dark:bg-zinc-900">
            <h2 className="font-serif text-xl font-bold text-[#0A2540] dark:text-white">
              Compromisso com Dados e Isenção
            </h2>
            <p className="mt-3 text-sm sm:text-base text-zinc-600 dark:text-zinc-300 leading-relaxed">
              Não vendemos cursos milagrosos nem serviços pagos de currículo. Todo conteúdo nasce de fontes primárias verificáveis (IBGE, Banco Central, MTE/CBO, CLT e Planalto) e passa por revisão humana antes de ir ao ar.
            </p>
          </div>
        </section>

        {/* ─── Pilares de Cobertura ─── */}
        <section aria-label="Pilares editoriais do Applin">
          <h2 className="font-serif text-2xl font-bold text-[#0A2540] dark:text-white mb-4">
            O que cobrimos
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            {COVERAGE_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.href}
                  href={pillar.href}
                  className="group flex items-start gap-4 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-[#0A2540] dark:hover:border-zinc-600 transition-colors"
                >
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#0A2540]/10 text-[#0A2540] dark:bg-white/10 dark:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-serif text-base font-bold text-[#0A2540] dark:text-white group-hover:text-[#BA2221] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="mt-1 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ─── Redação e Autores (Modelo Híbrido: Redação + Especialistas) ─── */}
        <section aria-label="Equipe editorial e autores" className="space-y-5">
          <div>
            <h2 className="font-serif text-2xl font-bold text-[#0A2540] dark:text-white">
              Equipe Editorial e Autoria
            </h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Combinamos a assinatura coletiva da <strong>Applin Editorial</strong> em boletins e guias de serviço com a autoria nominal de especialistas em análises de carreira, RH e legislação.
            </p>
          </div>

          {institutionalAuthor && (
            <div className="rounded-xl border-2 border-[#0A2540]/20 dark:border-zinc-700 bg-slate-50/70 dark:bg-zinc-900 p-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#BA2221]">
                    Redação Institucional
                  </span>
                  <h3 className="mt-1 font-serif text-xl font-bold text-[#0A2540] dark:text-white">
                    {institutionalAuthor.name}
                  </h3>
                  <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                    {institutionalAuthor.jobTitle}
                  </p>
                </div>
                <Link
                  href={`/autor/${institutionalAuthor.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#0A2540] hover:bg-[#061526] px-4 py-2 text-xs font-bold text-white transition-colors min-h-[40px]"
                >
                  <span>Ver publicações da redação</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
              <p className="mt-3 text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {institutionalAuthor.bio}
              </p>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {specialistAuthors.map((author) => (
              <Link
                key={author.id}
                href={`/autor/${author.slug}`}
                className="flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-5 hover:border-[#0A2540] dark:hover:border-zinc-600 transition-colors"
              >
                <div>
                  <h3 className="font-serif text-base font-bold text-[#0A2540] dark:text-white">
                    {author.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-semibold text-[#BA2221]">
                    {author.jobTitle}
                  </p>
                  <p className="mt-2.5 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed line-clamp-3">
                    {author.shortBio || author.bio}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold text-[#0A2540] dark:text-zinc-200">
                  <span>Ver perfil e artigos</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* ─── Transparência, Sede e Políticas ─── */}
        <section className="rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#0A2540] dark:text-white">
            <ShieldCheck className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            <h2 className="font-serif text-xl font-bold">
              Transparência, Governança e Sede
            </h2>
          </div>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            O Applin Carreiras opera a partir de <strong>Salvador, Bahia — Brasil</strong>, em conformidade com a Lei Geral de Proteção de Dados (LGPD) e com compromisso público de correção factual ágil.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Link
              href="/politica-editorial"
              className="inline-flex items-center rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-bold text-[#0A2540] dark:text-zinc-200 hover:border-[#0A2540] transition-colors min-h-[40px]"
            >
              Política Editorial
            </Link>
            <Link
              href="/politica-de-correcoes"
              className="inline-flex items-center rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-bold text-[#0A2540] dark:text-zinc-200 hover:border-[#0A2540] transition-colors min-h-[40px]"
            >
              Política de Correções
            </Link>
            <Link
              href="/contato-redacao"
              className="inline-flex items-center rounded-full border border-zinc-300 dark:border-zinc-700 px-4 py-2 text-xs font-bold text-[#0A2540] dark:text-zinc-200 hover:border-[#0A2540] transition-colors min-h-[40px]"
            >
              Contato da Redação
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
