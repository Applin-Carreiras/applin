"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useSafeTranslation } from "@/hooks/useSafeTranslation";

const containerVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      when: "beforeChildren",
      staggerChildren: 0.15,
    },
  },
};

const itemVariants: import("framer-motion").Variants = {
  hidden: { opacity: 0, x: 15 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export default function BeforeAfterComparison() {
  const { t } = useSafeTranslation();

  return (
    <section id="antes-depois" className="py-20 md:py-28 bg-muted/40">
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto mb-12 max-w-3xl text-center md:mb-16">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-primary">
            Educação prática
          </p>
          <h2 className="text-3xl font-extrabold tracking-tight text-foreground md:text-4xl">
            A diferença de um currículo estruturado para ATS
          </h2>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">
            Veja na prática como nossos guias ensinam a transformar descrições vagas em realizações com impacto real que os recrutadores e robôs valorizam.
          </p>
        </div>
        <motion.div
          variants={containerVariants}
          initial={false}
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="mx-auto grid max-w-6xl grid-cols-1 items-stretch gap-4 md:grid-cols-[1fr_auto_1.35fr] md:gap-6"
        >
          <motion.div variants={itemVariants} className="overflow-hidden rounded-lg border border-border bg-card text-left">
            <Image
              src="/images/landing/candidates/hero-curriculo-03.webp"
              alt="Pessoa organizando informações profissionais em um notebook"
              width={1200}
              height={800}
              className="h-40 w-full object-cover md:h-44"
              loading="lazy"
            />
            <div className="p-6 md:p-8">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.05em] text-muted-foreground">Antes</p>
              <p className="text-base leading-relaxed text-foreground/80 md:text-lg">
                &ldquo;{t("beforeAfter.beforeBullet1")}&rdquo;
              </p>
            </div>
          </motion.div>

          <div className="flex items-center justify-center text-xl text-muted-foreground md:px-1">→</div>

          <motion.div variants={itemVariants} className="overflow-hidden rounded-lg border border-border bg-muted/30 text-left">
            <Image
              src="/images/landing/candidates/profissional-eletricista-01.webp"
              alt="Eletricista trabalhando em um painel elétrico"
              width={1200}
              height={800}
              className="h-40 w-full object-cover md:h-44"
              loading="lazy"
            />
            <div className="p-6 md:p-8">
              <p className="mb-5 text-xs font-bold uppercase tracking-[0.05em] text-muted-foreground">Depois</p>
              <p className="text-base font-semibold leading-relaxed text-foreground md:text-lg">
                &ldquo;{t("beforeAfter.afterBullet1")}&rdquo;
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
