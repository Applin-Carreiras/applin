"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { motion } from "framer-motion";
import { DEFAULT_BLUR_DATA_URL } from "@/lib/editorial/media";

interface PillarGuide {
  number: string;
  badge: string;
  title: string;
  summary: string;
  slug: string;
  readingTime: string;
  coverHorizontal: string;
  coverAlt: string;
}

const PILLAR_GUIDES: readonly PillarGuide[] = [
  {
    number: "01",
    badge: "Leitura Obrigatória",
    title: "Currículo ATS: o que é e como preparar o seu",
    summary:
      "Descubra como os robôs de recrutamento fazem a triagem automática de palavras-chave e formatação para não ser desclassificado.",
    slug: "curriculo-ats-o-que-e",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/ats-resume-basics/cover-horizontal.webp",
    coverAlt: "Guia completo de currículo compatível com sistemas ATS",
    readingTime: "7 min",
  },
  {
    number: "02",
    badge: "Mais Buscado",
    title: "Como passar na Gupy: dicas práticas para o currículo",
    summary:
      "Técnicas de preenchimento, testes de aderência e palavras-chave para aumentar seu score no principal sistema de vagas do país.",
    slug: "como-passar-na-gupy-dicas-curriculo",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/gupy-resume-screening/cover-horizontal.webp",
    coverAlt: "Dicas práticas para aprovação na triagem de currículo da Gupy",
    readingTime: "8 min",
  },
  {
    number: "03",
    badge: "Início de Carreira",
    title: "Primeiro emprego: currículo sem experiência",
    summary:
      "Como estruturar projetos escolares, cursos livres, trabalho voluntário e qualidades pessoais mesmo sem carteira assinada.",
    slug: "curriculo-primeiro-emprego-sem-experiencia",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/first-job-resume/cover-horizontal.webp",
    coverAlt: "Modelo e orientações para primeiro emprego e estágio",
    readingTime: "6 min",
  },
  {
    number: "04",
    badge: "Trajetória Sênior",
    title: "Currículo para profissionais acima de 50 anos",
    summary:
      "Como resumir décadas de atuação, combater o etarismo na triagem e evidenciar domínio técnico e capacidade de adaptação.",
    slug: "curriculo-para-profissionais-acima-de-50-anos",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/curriculo-para-profissionais-acima-de-50-anos/cover-horizontal.webp",
    coverAlt: "Estratégias de currículo para profissionais acima de 50 anos",
    readingTime: "7 min",
  },
  {
    number: "05",
    badge: "Entrevistas",
    title: "Treinar entrevistas de emprego com IA e método STAR",
    summary:
      "Prompts estruturados e simulações para responder com clareza sobre situações desafiadoras, ações e resultados quantificáveis.",
    slug: "como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/como-usar-inteligencia-artificial-para-treinar-entrevistas-de-emprego/cover-horizontal.jpg",
    coverAlt: "Preparação para entrevistas de emprego com inteligência artificial e método STAR",
    readingTime: "9 min",
  },
];

export default function StartHereSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  const checkScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    checkScroll();
    el.addEventListener("scroll", checkScroll, { passive: true });
    window.addEventListener("resize", checkScroll);
    return () => {
      el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;
    const amount = Math.max(280, el.clientWidth * 0.7);
    el.scrollBy({
      left: direction === "left" ? -amount : amount,
      behavior: "smooth",
    });
  };

  return (
    <section
      id="comece-por-aqui"
      aria-labelledby="comece-por-aqui-title"
      className="py-14 sm:py-20"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">
              Trilhas Fundamentais
            </p>
            <h2
              id="comece-por-aqui-title"
              className="text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl md:text-4xl"
            >
              Comece por aqui: os 5 guias essenciais
            </h2>
            <p className="mt-2 text-sm text-muted-foreground sm:text-base max-w-2xl">
              Se você não sabe por onde começar ou precisa destravar suas candidaturas com urgência, estes roteiros cobrem do ATS à entrevista.
            </p>
          </div>

          {/* Controles de Navegação Minimalistas */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              suppressHydrationWarning
              aria-label="Ver guias anteriores"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-card text-foreground transition-all duration-200 hover:border-primary/50 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border/70 disabled:hover:bg-card focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              suppressHydrationWarning
              aria-label="Ver próximos guias"
              className="inline-flex size-9 items-center justify-center rounded-full border border-border/70 bg-card text-foreground transition-all duration-200 hover:border-primary/50 hover:bg-muted disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-border/70 disabled:hover:bg-card focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Carrossel Dinâmico Minimalista com Capas Obrigatórias */}
        <div
          ref={scrollRef}
          className="flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 pt-1 scrollbar-none [scrollbar-width:none] [-ms-overflow-style:none]"
        >
          {PILLAR_GUIDES.map((guide) => (
            <motion.div
              key={guide.slug}
              whileHover={{ y: -3 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="w-[280px] shrink-0 snap-start sm:w-[320px] md:w-[340px]"
            >
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border/80 bg-card shadow-xs transition-all duration-300 hover:border-primary/50 hover:shadow-md">
                <div>
                  {/* Capa Obrigatória em Alta Resolução */}
                  <Link
                    href={`/blog/${guide.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block overflow-hidden bg-muted/40"
                  >
                    <Image
                      src={guide.coverHorizontal}
                      alt={guide.coverAlt}
                      width={640}
                      height={336}
                      placeholder="blur"
                      blurDataURL={DEFAULT_BLUR_DATA_URL}
                      className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="(min-width: 1024px) 340px, (min-width: 640px) 320px, 280px"
                    />
                    <span className="absolute left-3 top-3 rounded-md bg-background/85 px-2 py-0.5 font-mono text-xs font-black text-foreground shadow-xs backdrop-blur-xs">
                      {guide.number}
                    </span>
                  </Link>

                  <div className="p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                        {guide.badge}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {guide.readingTime}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-lg">
                      <Link href={`/blog/${guide.slug}`}>{guide.title}</Link>
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                      {guide.summary}
                    </p>
                  </div>
                </div>

                <div className="border-t border-border/60 p-5 pt-3.5 text-xs text-muted-foreground">
                  <Link
                    href={`/blog/${guide.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-primary transition-colors group-hover:text-primary/80"
                    aria-label={`Acessar guia: ${guide.title}`}
                  >
                    Acessar guia prático
                    <ArrowRight className="size-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
