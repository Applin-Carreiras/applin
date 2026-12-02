import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { getPostKicker } from "@/lib/editorial/taxonomy";

export default function BlogArchiveGrid({ posts }: { posts: readonly BlogPost[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {posts.map((post) => {
        const displayDate = formatEditorialDate(post.updatedAt || post.publishedAt, "short");
        const coverUrl = post.media?.coverHorizontal;
        const altText =
          post.media?.coverAlt ||
          (post.title ? `Capa de: ${post.title}` : "Capa do artigo");
        const articleUrl = getBlogPostUrl(post);

        return (
          <article
            key={post.articleId || post.slug}
            className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs transition-all hover:border-zinc-400 dark:hover:border-zinc-700 hover:shadow-sm"
          >
            <div>
              {/* Capa Obrigatória */}
              <Link
                href={articleUrl}
                tabIndex={-1}
                aria-hidden="true"
                className="block overflow-hidden bg-zinc-100 dark:bg-zinc-800"
              >
                {coverUrl ? (
                  <Image
                    src={coverUrl}
                    alt={altText}
                    width={640}
                    height={336}
                    placeholder="blur"
                    blurDataURL={getBlurPlaceholder(post.media?.blurDataURL)}
                    className="aspect-[40/21] w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  />
                ) : (
                  <div className="flex aspect-[40/21] w-full items-center justify-center bg-zinc-100 dark:bg-zinc-800 p-4 text-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-700 dark:text-zinc-300">
                      {getPostKicker(post) || "Applin Editorial"}
                    </span>
                  </div>
                )}
              </Link>

              <div className="p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-emerald-100 dark:bg-emerald-950/40 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                    {getPostKicker(post)}
                  </span>
                  {post.readingTime && (
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {post.readingTime}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-xl font-bold leading-snug text-zinc-900 dark:text-zinc-50 transition-colors group-hover:text-emerald-800 dark:group-hover:text-emerald-400">
                  <Link href={articleUrl} className="hover:underline focus-visible:outline-2 focus-visible:outline-zinc-900 dark:focus-visible:outline-white">
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-3 line-clamp-3 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300">
                  {post.excerpt}
                </p>
              </div>
            </div>

            <div className="border-t border-zinc-100 dark:border-zinc-800 p-5 pt-3.5 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
              <div className="flex items-center justify-between">
                <span>
                  Por{" "}
                  <Link
                    href={getBlogAuthorUrl(post.authorName)}
                    className="font-semibold text-zinc-900 dark:text-zinc-100 hover:text-emerald-800 dark:hover:text-emerald-400 hover:underline"
                  >
                    {post.authorName}
                  </Link>
                </span>
                {displayDate && (
                  <time dateTime={post.updatedAt || post.publishedAt}>
                    Atualizado em {displayDate}
                  </time>
                )}
              </div>
            </div>
          </article>
        );
      })}
    </div>
  );
}
