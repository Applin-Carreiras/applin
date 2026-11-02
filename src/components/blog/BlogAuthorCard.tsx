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
              width={40}
              height={40}
              className="size-10 rounded-full object-cover border border-border/80 shadow-xs shrink-0"
            />
          )}
          <div className="min-w-0">
            <p className="text-base font-semibold leading-tight">
              <Link
                href={getBlogAuthorUrl(author.name)}
                className="blog-link hover:text-primary hover:underline"
              >
                {author.name}
              </Link>
            </p>
            {author.jobTitle && (
              <p className="text-xs text-muted-foreground leading-tight mt-0.5">
                {author.jobTitle}
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="border-t border-border pt-8" aria-label={labels.authorAbout}>
      <div className="flex flex-col sm:flex-row gap-4 items-start">
        {author.image && (
          <Image
            src={authorImage}
            alt={author.name}
            width={80}
            height={80}
            className="size-16 sm:size-20 rounded-full object-cover border border-border shadow-xs shrink-0"
          />
        )}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-base font-semibold">
                <Link
                  href={getBlogAuthorUrl(author.name)}
                  className="blog-link hover:text-primary hover:underline"
                >
                  {author.name}
                </Link>
              </p>
              {author.jobTitle && (
                <p className="text-xs sm:text-sm text-primary font-medium mt-0.5">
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
                    className="inline-flex items-center rounded-md border border-border/70 bg-muted/40 px-2 py-0.5 text-xs font-medium text-foreground hover:bg-muted transition-colors"
                  >
                    {link.label}
                  </a>
                ))}
              </div>
            )}
          </div>
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
            {author.bio || labels.authorBio}
          </p>
        </div>
      </div>
    </section>
  );
}
