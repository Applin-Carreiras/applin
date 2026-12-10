"use client";

import { Pause, Play } from "lucide-react";
import {
  useGlobalPodcast,
  type GlobalPodcastEpisode,
} from "@/components/editorial/GlobalPodcastProvider";

interface HomePodcastPlayButtonProps {
  episode: GlobalPodcastEpisode;
}

export default function HomePodcastPlayButton({
  episode,
}: HomePodcastPlayButtonProps) {
  const globalPodcast = useGlobalPodcast();
  const isCurrentPlaying =
    Boolean(globalPodcast?.isPlaying) &&
    globalPodcast?.activeEpisode?.slug === episode.slug;

  return (
    <button
      type="button"
      onClick={() => globalPodcast?.playEpisode(episode)}
      aria-label={isCurrentPlaying ? `Pausar ${episode.title}` : `Ouvir ${episode.title}`}
      className={`mt-0.5 inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] ${
        isCurrentPlaying
          ? "bg-[#BA2221] text-white hover:bg-[#9d1a19]"
          : "bg-[#0A2540] text-white hover:bg-[#BA2221]"
      }`}
    >
      {isCurrentPlaying ? (
        <Pause className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      ) : (
        <Play className="h-3.5 w-3.5 fill-current ml-0.5" aria-hidden="true" />
      )}
    </button>
  );
}
