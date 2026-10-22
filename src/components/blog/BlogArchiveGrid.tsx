import Image from "next/image";
import Link from "next/link";
import type { BlogPost } from "@/lib/seo/blog";
import { getBlogPostUrl, getBlogAuthorUrl } from "@/lib/seo/blog";
import { formatEditorialDate } from "@/lib/editorial/formatDate";
import { getBlurPlaceholder } from "@/lib/editorial/media";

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
            className="group flex h-full flex-col justify-between overflow-hidden rounded-xl border border-border bg-card shadow-xs transition-all hover:border-primary/40 hover:shadow-sm"
          >
            <div>
              {/* Capa Obrigatória */}
              <Link
                href={articleUrl}
                tabIndex={-1}
                aria-hidden="true"
                className="block overflow-hidden bg-muted/40"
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
                  <div className="flex aspect-[40/21] w-full items-center justify-center bg-gradient-to-br from-muted via-muted/60 to-primary/10 p-4 text-center">
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                      {post.category || "Applin Editorial"}
                    </span>
                  </div>
                )}
              </Link>

              <div className="p-5">
                <div className="mb-2 flex items-center justify-between">
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                    {post.category}
                  </span>
                  {post.readingTime && (
                    <span className="text-xs text-muted-foreground">
                      {post.readingTime}
                    </span>
                  )}
                </div>

                <h2 className="mt-2 text-xl font-semibold leading-7 text-foreground transition-colors group-hover:text-primary">
                  <Link href={articleUrl} className="hover:underline">
                    {post.title}
                  </Link>
                </h2>

                <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {post.excerpt}
                </p>
              </div>
            </div>

            <div className="border-t border-border/60 p-5 pt-3.5 text-xs text-muted-foreground">
              <div className="flex items-center justify-between">
                <span>
                  Por{" "}
                  <Link
                    href={getBlogAuthorUrl(post.authorName)}
                    className="font-medium text-foreground hover:text-primary hover:underline"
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
