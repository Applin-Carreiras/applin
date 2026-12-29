import Image from "next/image";
import type { ReactNode } from "react";
import type { BlogArticleMedia } from "@/lib/editorial/types";
import { getBlurPlaceholder } from "@/lib/editorial/media";

interface BlogArticleCoverProps {
  media?: BlogArticleMedia;
  title: string;
  className?: string;
  creditNote?: ReactNode;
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

export default function BlogArticleCover({ media, title, className, creditNote }: BlogArticleCoverProps) {
  if (!media?.coverHorizontal) {
    return null;
  }

  const description = (media.coverAlt || title).trim();
  const creditText = resolveCreditText(media);

  return (
    <figure className={className ? `w-full ${className}` : "w-full"}>
      <div className="w-full overflow-hidden rounded-2xl border border-[#E2E8F0] dark:border-zinc-800">
        <Image
          src={media.coverHorizontal}
          alt={media.coverAlt || title}
          width={1200}
          height={630}
          sizes="(min-width: 1024px) 896px, calc(100vw - 48px)"
          priority
          fetchPriority="high"
          loading="eager"
          placeholder="blur"
          blurDataURL={getBlurPlaceholder(media.blurDataURL)}
          className="w-full object-cover aspect-[1200/630] max-h-[210px] sm:max-h-[280px] lg:max-h-[290px]"
        />
      </div>
      <figcaption className="mt-1.5 text-[11px] sm:text-xs font-normal text-zinc-500 dark:text-zinc-400 leading-snug [&_a]:!text-zinc-600 dark:[&_a]:!text-zinc-300 [&_a]:!font-normal [&_a]:underline [&_a]:decoration-zinc-400/70 [&_a]:underline-offset-2 [&_a]:hover:!text-zinc-900 dark:[&_a]:hover:!text-zinc-100">
        <span>{description} — </span>
        {creditNote ? (
          <span>{creditNote}</span>
        ) : media.sourcePageUrl ? (
          <a
            href={media.sourcePageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors"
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
