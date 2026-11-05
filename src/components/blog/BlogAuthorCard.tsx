import type { BlogLocale } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogAuthorUrl } from "@/lib/seo/blog";
import { resolveAuthorEntity } from "@/lib/editorial/authors";
import Link from "next/link";
import Image from "next/image";

interface BlogAuthorCardProps {
  authorName?: string;
  locale: BlogLocale;
  compact?: boolean;
}

export default function BlogAuthorCard({
  authorName = "Applin Editorial",
  locale,
  compact = false,
}: BlogAuthorCardProps) {
  const labels = BLOG_LOCALE_HUB_LABELS[locale];
  const author = resolveAuthorEntity(authorName);
  const authorImage = author.image?.startsWith("https://applin.com.br/")
    ? author.image.replace("https://applin.com.br", "")
    : author.image;

  if (compact) {
    return (
      <section aria-label={labels.authorAbout}>
        <div className="flex items-center gap-3">
          {author.image && (
            <Image
              src={authorImage}
              alt={author.name}
              width={44}
              height={44}
              className="size-11 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shadow-xs shrink-0"
            />
          )}
          <div className="min-w-0">
            <p className="text-base font-semibold">
              <Link
                href={getBlogAuthorUrl(author.name)}
                className="blog-link text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline"
              >
                {author.name}
              </Link>
            </p>
            {author.jobTitle && (
              <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-tight mt-0.5">
                {author.jobTitle}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-8" aria-label={labels.authorAbout}>
      <div className="flex flex-col sm:flex-row gap-4 items-start rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 p-5 sm:p-6 shadow-xs">
        {author.image && (
          <Image
            src={authorImage}
            alt={author.name}
            width={80}
            height={80}
            className="size-16 sm:size-20 rounded-full object-cover border border-zinc-300 dark:border-zinc-700 shadow-xs shrink-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                <Link
                  href={getBlogAuthorUrl(author.name)}
                  className="blog-link text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 hover:underline"
                >
                  {author.name}
                </Link>
              </p>
              {author.jobTitle && (
                <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300 mt-0.5">
                  {author.jobTitle}
                </p>
              )}
            </div>
            {author.socialLinks && author.socialLinks.length > 0 && (
              <div className="flex items-center gap-2">
                {author.socialLinks.map((link) => (
                  <a
                    key={link.href}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center rounded-lg border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-zinc-800 px-3 py-1.5 text-xs sm:text-sm font-semibold text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors shadow-2xs"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <p className="mt-3 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
            {author.bio || labels.authorBio}
          </p>
        </div>
      </div>
    </section>
  );
}
