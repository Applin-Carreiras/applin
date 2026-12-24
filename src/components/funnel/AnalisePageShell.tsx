"use client";

import Image from "next/image";
import { useState, type ReactNode } from "react";
import AnaliseHeroExperience from "./AnaliseHeroExperience";

export default function AnalisePageShell({
  children,
}: {
  children: ReactNode;
}) {
  const [isPostUpload, setIsPostUpload] = useState(false);

  return (
    <div className="font-sans text-[#0A2540]">
      <section className="bg-[#0A2540] px-5 py-10 text-white sm:px-8 lg:py-16">
        <div
          className={
            isPostUpload
              ? "mx-auto max-w-5xl"
              : "mx-auto grid max-w-6xl items-center gap-6 md:grid-cols-2 lg:gap-12"
          }
        >
          <div className="min-w-0">
            {!isPostUpload && (
              <>
                <p className="flex items-center gap-3 text-sm text-white font-bold uppercase tracking-[0.12em]">
                  <span aria-hidden className="h-1 w-8 bg-[#ef5751]" />
                  Verificação gratuita
                </p>
                <h1 className="mt-5 text-[clamp(2.25rem,4.4vw,3.875rem)] leading-[1.02] font-bold tracking-tight text-white">
                  Análise de <br />
                  currículo online
                </h1>
                <p className="mt-5 max-w-lg text-lg leading-relaxed text-[#e0ebf4] sm:text-xl">
                  Confira se o texto do currículo está legível. A verificação é feita no seu navegador, sem cadastro. O relatório completo é opcional e custa{" "}
                  <strong className="whitespace-nowrap text-white">
                    R$ 9,90 no Pix.
                  </strong>
                </p>
              </>
            )}
            <AnaliseHeroExperience
              onStageChange={(stage) => setIsPostUpload(stage !== "idle")}
            />
          </div>
          {!isPostUpload && (
            <Image
              src="/images/analise-curriculo.svg"
              width={560}
              height={504}
              alt=""
              loading="eager"
              className="mx-auto w-64 sm:w-80 md:w-full"
            />
          )}
        </div>
      </section>
      {!isPostUpload && children}
    </div>
  );
}
