"use client";

import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

export default function FinalCtaSection() {
  return (
    <section className="bg-background px-4 pb-20 pt-4 sm:px-8 md:pb-28 md:pt-8">
      <div className="mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[#071427] px-6 py-12 text-center shadow-xl sm:px-12 md:px-20 md:py-16">
        <div className="mx-auto max-w-3xl">
          <span className="mb-4 inline-flex rounded-full bg-[#fbbd08]/15 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-[#fbbd08]">
            Próximo passo
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white md:text-5xl">
            Pronto para transformar sua candidatura profissional?
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
            Acesse nossos guias completos sobre triagem ATS, modelos práticos de currículo e técnicas reais para se destacar nas entrevistas.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/blog"
              onClick={() => trackEvent("landing_cta_clicked", { click_location: "final_cta_blog", landingVersion: "editorial_pivot" })}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#fbbd08] px-6 py-3 text-sm font-bold text-[#071427] transition hover:bg-[#ffd34d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fbbd08] focus-visible:ring-offset-2 focus-visible:ring-offset-[#071427] sm:w-auto"
            >
              Explorar todos os artigos
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <Link
              href="/blog/curriculo"
              onClick={() => trackEvent("landing_cta_clicked", { click_location: "final_cta_curriculo", landingVersion: "editorial_pivot" })}
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg border border-white/20 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40 focus-visible:ring-offset-2 focus-visible:ring-offset-[#071427] sm:w-auto"
            >
              <BookOpen className="h-4 w-4 text-[#fbbd08]" aria-hidden="true" />
              Guias de Currículo ATS
            </Link>
          </div>

          <p className="mt-6 text-xs text-white/50">
            Conteúdo editorial apurado • Metodologia baseada em dados • 100% gratuito
          </p>
        </div>
      </div>
    </section>
  );
}
