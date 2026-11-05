import Link from "next/link";
import Image from "next/image";
import type { BlogCommercialTarget, BlogLocale, BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogPostUrl, getRecommendedBlogPosts, getRelatedBlogPosts } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";

type RelatedBlogPostsProps =
  | {
      currentPost: BlogPost & { slug: BlogPostSlug };
      currentSlug?: never;
      contextPath?: never;
      heading?: string;
    }
  | {
      currentPost?: never;
      currentSlug?: never;
      contextPath: BlogCommercialTarget;
      locale?: BlogLocale;
      heading?: string;
    };

export default function RelatedBlogPosts(props: RelatedBlogPostsProps) {
  const resolvedLocale: BlogLocale = props.currentPost ? props.currentPost.locale : props.locale ?? "pt-BR";
  const posts = props.currentPost ? getRelatedBlogPosts(props.currentPost) : getRecommendedBlogPosts(props.contextPath, resolvedLocale);
  const labels = BLOG_LOCALE_HUB_LABELS[resolvedLocale];
  const heading = props.heading;
  const resolvedHeading = heading ?? labels.related;

  if (posts.length === 0) {
    return null;
  }

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-8" aria-labelledby="related-blog-posts-title">
      <h2 id="related-blog-posts-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        {resolvedHeading}
      </h2>
      <div
        className={`mt-6 grid gap-6 ${
          posts.length === 1
            ? "max-w-md mx-auto"
            : posts.length === 2
              ? "sm:grid-cols-2 max-w-3xl mx-auto"
              : "sm:grid-cols-2 lg:grid-cols-3"
        }`}
      >
        {posts.map((post) => (
          <article
            key={post.slug}
            className="flex flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/50 p-4 sm:p-5 shadow-xs transition-all hover:border-zinc-400 dark:hover:border-zinc-700"
          >
            <div>
              {post.media?.coverHorizontal && (
                <Link
                  href={getBlogPostUrl(post)}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="group/image mb-4 block overflow-hidden rounded-lg border border-zinc-200 dark:border-zinc-800 aspect-[1200/630]"
                >
                  <Image
                    src={post.media.coverHorizontal}
                    alt={post.media.coverAlt || post.title}
                    width={1200}
                    height={630}
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="w-full h-full object-cover transition duration-300 group-hover/image:scale-[1.02]"
                    loading="lazy"
                    placeholder="blur"
                    blurDataURL={getBlurPlaceholder(post.media.blurDataURL)}
                  />
                </Link>
              )}
              <span className="inline-block text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                {post.category}
              </span>
              <h3 className="mt-2 text-lg sm:text-xl font-bold leading-snug text-zinc-900 dark:text-zinc-50">
                <Link
                  href={getBlogPostUrl(post)}
                  className="hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white"
                >
                  {post.title}
                </Link>
              </h3>
              <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                {post.excerpt}
              </p>
            </div>
            <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800">
              <Link
                href={getBlogPostUrl(post)}
                className="inline-flex min-h-[44px] items-center text-sm font-bold text-zinc-900 dark:text-zinc-100 hover:text-emerald-700 dark:hover:text-emerald-400 transition-colors"
                aria-label={`Ler artigo completo: ${post.title}`}
              >
                Ler artigo completo <span aria-hidden="true" className="ml-1.5">→</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
