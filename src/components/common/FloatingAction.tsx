"use client";

import { ArrowUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useGlobalPodcast } from "@/components/editorial/GlobalPodcastProvider";

export interface FloatingActionProps {
  /** Mode preserved for backward compatibility; always behaves as 'top' scroll. */
  mode?: "top" | "whatsapp";
}

export default function FloatingAction({ mode: _mode }: FloatingActionProps = {}) {
  const [visible, setVisible] = useState(false);
  const globalPodcast = useGlobalPodcast();
  const hasPodcastBar = Boolean(globalPodcast?.activeEpisode && globalPodcast?.isVisible);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Voltar ao topo"
      className={`fixed right-4 z-40 inline-flex h-[38px] w-[38px] items-center justify-center rounded-full border border-[#E2E8F0] bg-[#FFFFFF] text-[#0C2340] shadow-sm transition hover:-translate-y-0.5 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0C2340] focus-visible:ring-offset-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${
        hasPodcastBar ? "bottom-20 sm:bottom-22" : "bottom-4"
      }`}
    >
      <ArrowUp className="size-4" aria-hidden="true" />
    </button>
  );
}
