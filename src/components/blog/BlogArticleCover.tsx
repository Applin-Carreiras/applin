import Image from "next/image";
import type { BlogArticleMedia } from "@/lib/editorial/types";
import { getBlurPlaceholder } from "@/lib/editorial/media";

interface BlogArticleCoverProps {
  media?: BlogArticleMedia;
  title: string;
  className?: string;
}

function resolveCreditText(media?: BlogArticleMedia): string {
  if (!media) return "Arte: Applin Editorial";

  const photographer = media.photographer?.trim();
  const rawProvider = media.provider?.trim();
  const isInternalOrAi =
    !rawProvider ||
    ["antigravity", "applin", "ia", "ai", "midjourney", "editorial"].includes(
      rawProvider.toLowerCase()
    );

  if (photographer && rawProvider && !isInternalOrAi) {
    return `Foto: ${photographer} (${rawProvider})`;
  }

  if (photographer) {
    return `Foto: ${photographer}`;
  }

  if (rawProvider && !isInternalOrAi) {
    return `Foto: ${rawProvider}`;
  }

  return "Arte: Applin Editorial";
}

export default function BlogArticleCover({ media, title, className }: BlogArticleCoverProps) {
  if (!media?.coverHorizontal) {
    return null;
  }

  const description = (media.coverAlt || title).trim();
  const creditText = resolveCreditText(media);

  return (
    <figure className={className ? `w-full ${className}` : "w-full"}>
      <div className="w-full overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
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
          className="w-full object-cover aspect-[1200/630] max-h-[260px] sm:max-h-none"
        />
      </div>
      <figcaption className="mt-2.5 text-xs sm:text-sm font-normal text-zinc-600 dark:text-zinc-400 leading-relaxed">
        <span>{description} — </span>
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
