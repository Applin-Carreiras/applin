import Image from "next/image";
import Link from "next/link";
import type { BlogRegistryPost } from "@/lib/editorial/registry";
import { getBlogPostUrl } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";

type HeroHeadingLevel = "h1" | "h2";

export default function HeroFeatureSection({
  featured,
  headingLevel = "h1",
}: {
  featured: BlogRegistryPost | null;
  headingLevel?: HeroHeadingLevel;
}) {
  if (!featured) return null;
  const HeadingTag = headingLevel;
  const altText =
    featured.media?.coverAlt ||
    (featured.title
      ? `Ilustração do artigo de destaque: ${featured.title}`
      : "Ilustração do artigo em destaque");

  return (
    <article className="overflow-hidden rounded-[var(--editorial-radius)] border border-[var(--editorial-border)] bg-[var(--editorial-surface)]">
      {featured.media?.coverHorizontal && (
        <Image
          priority
          loading="eager"
          placeholder="blur"
          blurDataURL={getBlurPlaceholder(featured.media.blurDataURL)}
          src={featured.media.coverHorizontal}
          alt={altText}
          width={1200}
          height={630}
          className="aspect-[40/21] w-full object-cover"
          sizes="(min-width: 1024px) 66vw, 100vw"
        />
      )}
      <div className="p-5 sm:p-7">
        <p className="font-bold text-gray-800 dark:text-gray-200">{featured.category}</p>
        <HeadingTag className="mt-2 text-3xl font-black leading-tight sm:text-4xl">
          <Link href={getBlogPostUrl(featured)} className="hover:underline">
            {featured.title}
          </Link>
        </HeadingTag>
        <p className="mt-4 max-w-3xl text-base leading-7 text-gray-800 dark:text-gray-200">
          {featured.excerpt}
        </p>
      </div>
    </article>
  );
}
