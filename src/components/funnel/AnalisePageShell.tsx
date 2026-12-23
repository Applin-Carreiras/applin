"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import AnaliseHeroExperience from "./AnaliseHeroExperience";

interface AnalisePageShellProps {
  children: ReactNode;
}

/**
 * Separa o estado pré-upload (landing SEO completa renderizada no SSR)
 * do estado pós-upload (foco direto no resultado e checkout Pix R$ 9,90).
 */
export default function AnalisePageShell({ children }: AnalisePageShellProps) {
  const [isPostUpload, setIsPostUpload] = useState(false);

  return (
    <div className="font-sans">
      <section className="relative overflow-hidden bg-gradient-to-br from-[#071A2F] via-[#0D2B4E] to-[#1A2456] px-4 pb-16 pt-10 text-white sm:px-6 sm:pb-20 sm:pt-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-cyan-400/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-emerald-400/15 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl">
          {!isPostUpload && (
            <div className="mx-auto max-w-3xl text-center">
              <nav
                aria-label="Breadcrumb"
                className="mb-3 flex items-center justify-center gap-1.5 text-xs font-medium text-slate-300"
              >
                <Link href="/" className="hover:text-white underline-offset-2 hover:underline">
                  Início
                </Link>
                <span aria-hidden="true">›</span>
                <span className="text-slate-100">Análise de currículo</span>
              </nav>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-slate-100">
                Análise de Currículo Applin · Pix único R$ 9,90
              </span>

              <h1 className="mt-4 font-serif text-3xl font-extrabold leading-[1.12] tracking-tight text-white sm:text-5xl">
                Análise de currículo online
              </h1>

              <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
                Confira grátis se o texto do seu PDF ou Word pode ser lido. Por{" "}
                <strong className="text-emerald-300">R$ 9,90 no Pix</strong>,
                receba a nota Applin, 3 ajustes prioritários e a comparação com
                a vaga (você informa a vaga na etapa seguinte).
              </p>
              <p className="mt-2 text-xs font-semibold text-slate-300">
                Sem assinatura. 7 dias para pedir reembolso.
              </p>
            </div>
          )}

          <div className={isPostUpload ? "mx-auto max-w-5xl" : "mx-auto mt-8 max-w-3xl"}>
            <AnaliseHeroExperience
              onStageChange={(nextStage) =>
                setIsPostUpload(nextStage !== "idle")
              }
            />
          </div>
        </div>
      </section>

      {!isPostUpload && children}
    </div>
  );
}
