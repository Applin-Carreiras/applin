import Link from "next/link";
import Image from "next/image";
import type { BlogCommercialTarget, BlogLocale, BlogPost, BlogPostSlug } from "@/lib/seo/blog";
import { BLOG_LOCALE_HUB_LABELS, getBlogPostUrl, getRecommendedBlogPosts, getRelatedBlogPosts } from "@/lib/seo/blog";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import LoadMoreArticleList from "@/components/editorial/LoadMoreArticleList";
import { getPostKicker } from "@/lib/editorial/taxonomy";

type RelatedBlogPostsProps =
  | {
      currentPost: BlogPost & { slug: BlogPostSlug };
      currentSlug?: never;
      contextPath?: never;
      heading?: string;
      initialVisible?: number;
      pageSize?: number;
    }
  | {
      currentPost?: never;
      currentSlug?: never;
      contextPath: BlogCommercialTarget;
      locale?: BlogLocale;
      heading?: string;
      initialVisible?: number;
      pageSize?: number;
    };

export default function RelatedBlogPosts(props: RelatedBlogPostsProps) {
  const resolvedLocale: BlogLocale = props.currentPost ? props.currentPost.locale : props.locale ?? "pt-BR";
  const posts = props.currentPost
    ? getRelatedBlogPosts(props.currentPost, undefined, 15)
    : getRecommendedBlogPosts(props.contextPath, resolvedLocale);
  const labels = BLOG_LOCALE_HUB_LABELS[resolvedLocale];
  const heading = props.heading;
  const resolvedHeading = heading ?? labels.related;
  const initialVisible = props.initialVisible ?? 5;
  const pageSize = props.pageSize ?? 5;

  if (posts.length === 0) {
    return null;
  }

  const items = posts.map((post) => {
    const coverImage = post.media?.coverHorizontal || post.media?.coverSquare;
    const altText = post.media?.coverAlt || post.title;

    return (
      <article
        key={post.slug}
        className="group/item flex items-center gap-4 sm:gap-5 py-4 first:pt-2 last:pb-2"
      >
        {coverImage && (
          <Link
            href={getBlogPostUrl(post)}
            tabIndex={-1}
            aria-hidden="true"
            className="group/thumb relative shrink-0 overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 w-24 sm:w-36 md:w-40 aspect-[16/10] bg-zinc-100 dark:bg-zinc-800 shadow-2xs"
          >
            <Image
              src={coverImage}
              alt={altText}
              width={320}
              height={200}
              sizes="(min-width: 640px) 160px, 96px"
              className="h-full w-full object-cover transition-transform duration-300 group-hover/thumb:scale-105"
              loading="lazy"
              placeholder="blur"
              blurDataURL={getBlurPlaceholder(post.media?.blurDataURL)}
            />
          </Link>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300 mb-1">
            <span>{getPostKicker(post)}</span>
            {post.readingTime && (
              <>
                <span aria-hidden="true" className="text-zinc-400">·</span>
                <span className="text-zinc-500 dark:text-zinc-400 normal-case tracking-normal">
                  {post.readingTime} de leitura
                </span>
              </>
            )}
          </div>

          <h3 className="text-base sm:text-lg font-bold leading-snug text-zinc-900 dark:text-zinc-100">
            <Link
              href={getBlogPostUrl(post)}
              className="hover:underline hover:text-emerald-800 dark:hover:text-emerald-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-zinc-100 transition-colors"
            >
              {post.title}
            </Link>
          </h3>
        </div>
      </article>
    );
  });

  return (
    <section className="border-t border-zinc-200 dark:border-zinc-800 pt-8" aria-labelledby="related-blog-posts-title">
      <div className="mb-4 space-y-1">
        <h2 id="related-blog-posts-title" className="text-2xl sm:text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
          {resolvedHeading}
        </h2>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400">
          Recomendações editoriais selecionadas para complementar sua leitura.
        </p>
      </div>

      <LoadMoreArticleList
        items={items}
        initialVisible={initialVisible}
        pageSize={pageSize}
        listTag="div"
        listClassName="divide-y divide-zinc-200 dark:divide-zinc-800"
      />
    </section>
  );
}
