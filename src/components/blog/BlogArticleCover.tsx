import Image from "next/image";
import type { BlogArticleMedia } from "@/lib/editorial/types";
import { getBlurPlaceholder } from "@/lib/editorial/media";

interface BlogArticleCoverProps {
  media?: BlogArticleMedia;
  title: string;
}

export default function BlogArticleCover({ media, title }: BlogArticleCoverProps) {
  if (!media?.coverHorizontal) {
    return null;
  }

  return (
    <div className="w-full">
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
        className="w-full rounded-xl object-cover aspect-[1200/630] border border-border shadow-sm"
      />
    </div>
  );
}
