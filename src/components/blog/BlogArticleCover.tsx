import Image from "next/image";
import type { BlogArticleMedia } from "@/lib/editorial/types";
import { getBlurPlaceholder } from "@/lib/editorial/media";

interface BlogArticleCoverProps {
  media?: BlogArticleMedia;
  title: string;
  className?: string;
}

export default function BlogArticleCover({ media, title, className }: BlogArticleCoverProps) {
  if (!media?.coverHorizontal) {
    return null;
  }

  const hasPhotoCredit = Boolean(media.photographer || media.provider);
  const creditText = hasPhotoCredit
    ? media.photographer && media.provider
      ? `Foto: ${media.photographer} (${media.provider})`
      : media.photographer
        ? `Foto: ${media.photographer}`
        : `Foto: ${media.provider}`
    : "Imagem ilustrativa gerada por inteligência artificial";

  return (
    <figure className={className ? `w-full ${className}` : "w-full"}>
      <Image
        src={media.coverHorizontal}
        alt={media.coverAlt || title}
        width={1200}
        height={630}
        sizes="(min-width: 1024px) 768px, calc(100vw - 48px)"
        priority
        loading="eager"
        placeholder="blur"
        blurDataURL={getBlurPlaceholder(media.blurDataURL)}
        className="w-full rounded-xl object-cover aspect-[1200/630] border border-zinc-200 dark:border-zinc-800 shadow-sm max-h-[260px] sm:max-h-none"
      />
      <figcaption className="mt-2 text-xs sm:text-sm font-medium text-zinc-700 dark:text-zinc-300">
        {media.sourcePageUrl ? (
          <a
            href={media.sourcePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:underline hover:text-zinc-950 dark:hover:text-white transition-colors underline decoration-zinc-400"
          >
            {creditText}
          </a>
        ) : (
          <span>{creditText}</span>
        )}
      </figcaption>
    </figure>
  );
}
