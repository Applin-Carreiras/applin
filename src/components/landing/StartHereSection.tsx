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
    title: "Currículo no Canva ou Word para ATS? O Que Usar",
    summary:
      "Descubra como os robôs de recrutamento fazem a triagem automática de palavras-chave e formatação para não ser desclassificado.",
    slug: "alternativa-ao-canva-para-curriculo-ats",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/canva-vs-ats-friendly-resume/cover-horizontal.webp",
    coverAlt: "Guia completo de formatação de currículo para robôs ATS e alternativas ao Canva",
    readingTime: "8 min",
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
    badge: "Modelo Pronto",
    title: "Como enviar currículo pelo WhatsApp com modelo pronto",
    summary:
      "Mensagens prontas para copiar e enviar seu currículo pelo WhatsApp com modelo limpo aprovado em ATS.",
    slug: "como-enviar-curriculo-pelo-whatsapp",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/como-enviar-curriculo-pelo-whatsapp/cover-horizontal.webp",
    coverAlt: "Como enviar currículo pelo WhatsApp com modelo pronto",
    readingTime: "7 min",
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
    title: "Perguntas comportamentais com método STAR",
    summary:
      "Respostas práticas para situações desafiadoras, liderança e trabalho em equipe estruturadas com método STAR.",
    slug: "perguntas-comportamentais-entrevista-metodo-star",
    coverHorizontal:
      "https://cdn.applin.com.br/blog/articles/perguntas-comportamentais-entrevista-metodo-star/cover-horizontal.webp",
    coverAlt: "Como responder perguntas comportamentais na entrevista com método STAR",
    readingTime: "8 min",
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
            <p className="mb-2 text-xs font-bold uppercase tracking-widest text-emerald-800">
              Trilhas Fundamentais
            </p>
            <h2
              id="comece-por-aqui-title"
              className="text-2xl font-extrabold tracking-tight text-zinc-950 sm:text-3xl md:text-4xl"
            >
              Comece por aqui: os 5 guias essenciais
            </h2>
            <p className="mt-2 text-sm text-zinc-800 sm:text-base max-w-2xl leading-relaxed">
              Se você não sabe por onde começar ou precisa destravar suas candidaturas com urgência, estes roteiros cobrem do ATS à entrevista.
            </p>
          </div>

          {/* Controles de Navegação com Área de Toque WCAG 2.2 AAA (size-11 / 44px) */}
          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => scroll("left")}
              disabled={!canScrollLeft}
              suppressHydrationWarning
              aria-label="Ver guias anteriores"
              className="inline-flex size-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-900 shadow-2xs transition-all duration-200 hover:border-zinc-400 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-zinc-300 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scroll("right")}
              disabled={!canScrollRight}
              suppressHydrationWarning
              aria-label="Ver próximos guias"
              className="inline-flex size-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-zinc-300 bg-white text-zinc-900 shadow-2xs transition-all duration-200 hover:border-zinc-400 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:border-zinc-300 disabled:hover:bg-white focus-visible:outline-2 focus-visible:outline-emerald-700"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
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
              <article className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xs transition-all duration-300 hover:border-emerald-600/50 hover:shadow-xs">
                <div>
                  {/* Capa Obrigatória em Alta Resolução */}
                  <Link
                    href={`/blog/${guide.slug}`}
                    tabIndex={-1}
                    aria-hidden="true"
                    className="relative block overflow-hidden bg-zinc-100"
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
                    <span className="absolute left-3 top-3 rounded-md bg-zinc-900 px-2 py-0.5 font-mono text-xs font-bold text-white shadow-xs">
                      {guide.number}
                    </span>
                  </Link>

                  <div className="p-5">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-950">
                        {guide.badge}
                      </span>
                      <span className="text-xs font-medium text-zinc-700">
                        {guide.readingTime}
                      </span>
                    </div>

                    <h3 className="line-clamp-2 text-base font-bold leading-snug tracking-tight text-zinc-950 transition-colors group-hover:text-emerald-800 sm:text-lg">
                      <Link href={`/blog/${guide.slug}`}>{guide.title}</Link>
                    </h3>

                    <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-zinc-800">
                      {guide.summary}
                    </p>
                  </div>
                </div>

                <div className="border-t border-zinc-200 p-5 pt-3.5 text-xs text-zinc-700">
                  <Link
                    href={`/blog/${guide.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1.5 font-bold text-emerald-800 transition-colors hover:text-emerald-950 hover:underline"
                    aria-label={`Acessar guia prático: ${guide.title}`}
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
