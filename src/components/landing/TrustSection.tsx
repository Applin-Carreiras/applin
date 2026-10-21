"use client";

import Link from "next/link";
import {
  ShieldCheck,
  Lock,
  FileCheck2,
  BookOpen,
  ArrowRight,
} from "lucide-react";

interface TrustItem {
  icon: React.ReactNode;
  title: string;
  description: React.ReactNode;
}

const TRUST_ITEMS: TrustItem[] = [
  {
    icon: <FileCheck2 className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Apuração e Checagem Humana",
    description:
      "Nossos artigos combinam análise de dados do mercado com rigorosa revisão humana e factual antes de qualquer publicação.",
  },
  {
    icon: <ShieldCheck className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Independência Editorial",
    description: (
      <>
        Conteúdo orientado exclusivamente à capacitação do candidato e evolução de carreira.{" "}
        <Link
          href="/politica-editorial"
          className="inline-flex items-center gap-0.5 text-foreground underline-offset-2 hover:underline"
        >
          Conheça nossa política
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </>
    ),
  },
  {
    icon: <Lock className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Acesso Livre e Sem Barreiras",
    description:
      "Você não precisa criar conta, cadastrar cartões ou memorizar senhas para acessar 100% dos guias, modelos e análises do portal.",
  },
  {
    icon: <BookOpen className="size-5 shrink-0 text-foreground/70" strokeWidth={1.5} />,
    title: "Transparência e Correções",
    description: (
      <>
        Mantemos canal aberto com nossos leitores para atualizações factuais e sugestões de pauta.{" "}
        <Link
          href="/politica-de-correcoes"
          className="inline-flex items-center gap-0.5 text-foreground underline-offset-2 hover:underline"
        >
          Política de correções
          <ArrowRight className="size-3" aria-hidden="true" />
        </Link>
      </>
    ),
  },
];

export default function TrustSection() {
  return (
    <section
      id="autoridade"
      className="bg-background py-20 md:py-28"
      aria-labelledby="trust-section-title"
    >
      <div className="container mx-auto max-w-screen-2xl px-4 sm:px-8 lg:px-12">
        <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-16 lg:items-start">
          {/* Lado esquerdo — headline */}
          <div>
            <div className="mb-4 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <ShieldCheck className="size-4 text-foreground/50" strokeWidth={1.5} />
              Rigor e transparência
            </div>
            <h2
              id="trust-section-title"
              className="text-3xl font-extrabold leading-tight tracking-tight text-foreground md:text-4xl"
            >
              Informação profissional com{" "}
              <span className="text-[#fbbd08]">rigor factual.</span>
            </h2>
            <p className="mt-4 text-base leading-relaxed text-muted-foreground">
              Acreditamos que todo profissional merece ter acesso a dados reais de mercado e instruções claras sobre como superar filtros automatizados de recrutamento.
            </p>
          </div>

          {/* Lado direito — itens de confiança */}
          <div className="grid gap-6 sm:grid-cols-2">
            {TRUST_ITEMS.map((item) => (
              <div
                key={item.title}
                className="rounded-xl border border-border/70 bg-card p-6 shadow-xs"
              >
                <div className="mb-3 flex items-center gap-3">
                  <div className="flex size-9 items-center justify-center rounded-lg bg-muted">
                    {item.icon}
                  </div>
                  <h3 className="text-base font-semibold text-foreground">
                    {item.title}
                  </h3>
                </div>
                <div className="text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
