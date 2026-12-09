"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import type { EditorialVideoItem } from "@/lib/editorial/videos";
import ShortsCarouselSection from "./ShortsCarouselSection";

const ShortsLightboxModal = dynamic(() => import("./ShortsLightboxModal"), {
  ssr: false,
});

interface HomeVideosSectionProps {
  videos: readonly EditorialVideoItem[];
}

export default function HomeVideosSection({ videos }: HomeVideosSectionProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const onlyShorts = videos.filter((v) => v.isShort);
  const featuredShorts = (onlyShorts.length > 0 ? onlyShorts : videos).slice(0, 8);

  if (featuredShorts.length === 0) return null;

  return (
    <div className="my-10 sm:my-14 border-t border-zinc-200 dark:border-zinc-800 pt-8 sm:pt-10">
      <ShortsCarouselSection
        title="Vídeos curtos do Applin"
        description="Dicas práticas de até 1 minuto sobre currículo, WhatsApp, entrevistas e recolocação."
        shorts={featuredShorts}
        onOpenShort={(idx) => setActiveIndex(idx)}
        showClusterLabel
        allHref="/videos"
        allLabel="Ver todos os vídeos"
      />

      {activeIndex !== null && (
        <ShortsLightboxModal
          shorts={featuredShorts}
          activeIndex={activeIndex}
          onClose={() => setActiveIndex(null)}
          onChangeIndex={(idx) => setActiveIndex(idx)}
        />
      )}
    </div>
  );
}
