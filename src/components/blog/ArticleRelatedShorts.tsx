"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import ShortsCarouselSection from "@/components/editorial/ShortsCarouselSection";

const ShortsLightboxModal = dynamic(
  () => import("@/components/editorial/ShortsLightboxModal"),
  { ssr: false },
);

interface ArticleRelatedShortsProps {
  shorts: readonly EditorialVideoItem[];
}

export default function ArticleRelatedShorts({
  shorts,
}: ArticleRelatedShortsProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  if (shorts.length === 0) return null;

  return (
    <section
      aria-label="Dicas rápidas em vídeo relacionadas a este guia"
      className="not-prose border-t border-zinc-200 dark:border-zinc-800 pt-6"
    >
      <ShortsCarouselSection
        title="Dicas rápidas em vídeo"
        description="Assista a orientações curtas ligadas a este tema sem sair da página."
        shorts={shorts}
        onOpenShort={(idx) => setActiveIndex(idx)}
        showClusterLabel={false}
        allHref="/videos"
        allLabel="Ver todos os vídeos"
        compact
      />

      {activeIndex !== null && (
        <ShortsLightboxModal
          shorts={shorts}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChangeIndex={(idx) => setActiveIndex(idx)}
        />
      )}
    </section>
  );
}
