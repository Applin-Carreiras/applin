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
    <article className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs">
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
        <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
          {featured.category}
        </span>
        <HeadingTag className="mt-2 text-3xl font-black leading-tight sm:text-4xl text-zinc-900 dark:text-zinc-50">
          <Link href={getBlogPostUrl(featured)} className="hover:underline hover:text-emerald-800 dark:hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-zinc-900">
            {featured.title}
          </Link>
        </HeadingTag>
        <p className="mt-4 max-w-3xl text-base sm:text-lg leading-relaxed text-zinc-700 dark:text-zinc-300">
          {featured.excerpt}
        </p>
      </div>
    </article>
  );
}
