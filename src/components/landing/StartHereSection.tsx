import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface PillarGuide {
  number: string;
  badge: string;
  title: string;
  summary: string;
  slug: string;
  readingTime: string;
}

const PILLAR_GUIDES: readonly PillarGuide[] = [
  {
    number: "01",
    badge: "Leitura Obrigatória",
    title: "Currículo ATS: o que é e como preparar o seu",
    summary:
      "Descubra como os robôs de recrutamento fazem a triagem automática de palavras-chave e formatação para não ser desclassificado.",
    slug: "curriculo-ats-o-que-e",
    readingTime: "7 min",
  },
  {
    number: "02",
    badge: "Mais Buscado",
    title: "Como passar na Gupy: dicas práticas para o currículo",
    summary:
      "Técnicas de preenchimento, testes de aderência e palavras-chave para aumentar seu score no principal sistema de vagas do país.",
    slug: "como-passar-na-gupy-dicas-curriculo",
    readingTime: "8 min",
  },
  {
    number: "03",
    badge: "Início de Carreira",
    title: "Primeiro emprego: currículo sem experiência",
    summary:
      "Como estruturar projetos escolares, cursos livres, trabalho voluntário e qualidades pessoais mesmo sem carteira assinada.",
    slug: "curriculo-primeiro-emprego-sem-experiencia",
    readingTime: "6 min",
  },
  {
    number: "04",
    badge: "Trajetória Sênior",
    title: "Currículo para profissionais acima de 50 anos",
    summary:
      "Como resumir décadas de atuação, combater o etarismo na triagem e evidenciar domínio técnico e capacidade de adaptação.",
    slug: "curriculo-para-profissionais-acima-de-50-anos",
    readingTime: "7 min",
  },
  {
    number: "05",
    badge: "Entrevistas",
    title: "Treinar entrevistas de emprego com IA e método STAR",
    summary:
      "Prompts estruturados e simulações para responder com clareza sobre situações desafiadoras, ações e resultados quantificáveis.",
    slug: "como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego",
    readingTime: "9 min",
  },
];

export default function StartHereSection() {
  return (
    <section
      id="comece-por-aqui"
      aria-labelledby="comece-por-aqui-title"
      className="py-14 sm:py-20"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-10 max-w-3xl text-center sm:mb-14">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">
            Trilhas Fundamentais
          </p>
          <h2
            id="comece-por-aqui-title"
            className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl"
          >
            Comece por aqui: os 5 guias essenciais
          </h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Se você não sabe por onde começar ou precisa destravar suas candidaturas com urgência, estes roteiros cobrem do ATS à entrevista.
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
          {PILLAR_GUIDES.map((guide) => (
            <article
              key={guide.slug}
              className="group flex flex-col justify-between rounded-xl border border-border bg-card p-6 shadow-xs transition-all hover:-translate-y-1 hover:border-primary/50 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-mono text-2xl font-black text-primary/70 group-hover:text-primary transition-colors">
                    {guide.number}
                  </span>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                    {guide.badge}
                  </span>
                </div>

                <h3 className="text-base font-bold leading-snug tracking-tight text-foreground group-hover:text-primary transition-colors">
                  <Link
                    href={`/blog/${guide.slug}`}
                    className="focus-visible:outline-none focus-visible:underline"
                  >
                    {guide.title}
                  </Link>
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  {guide.summary}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-border/60 flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  {guide.readingTime} de leitura
                </span>
                <Link
                  href={`/blog/${guide.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-1 text-xs font-bold text-primary group-hover:translate-x-1 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded"
                  aria-label={`Ler o guia ${guide.title}`}
                >
                  Ler guia
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
