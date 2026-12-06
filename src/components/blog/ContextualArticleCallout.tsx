import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getBlogPostUrl, type BlogPost } from "@/lib/seo/blog";
import type { EditorialTool } from "@/lib/editorial/tools";
import TrackedToolCtaLink from "@/components/editorial/TrackedToolCtaLink";

type ContextualArticleCalloutProps =
  | {
      variant: "article";
      post: BlogPost;
    }
  | {
      variant: "tool";
      tool: EditorialTool;
      cluster?: string;
    };

/**
 * Callout editorial enxuto para interlinkagem contextual in-article.
 * Server Component puro, sem JS no cliente e sem badges genéricos.
 */
export default function ContextualArticleCallout(props: ContextualArticleCalloutProps) {
  if (props.variant === "article") {
    const { post } = props;
    return (
      <aside
        aria-label="Leia também"
        className="my-8 rounded-r-xl border-l-4 border-[#0A2540] bg-slate-50/80 px-5 py-4 sm:px-6 sm:py-5 transition-colors hover:bg-slate-100/80"
      >
        <p className="text-xs font-bold uppercase tracking-wider text-[#0A2540] mb-1">
          Leia também
        </p>
        <Link
          href={getBlogPostUrl(post)}
          className="group block focus:outline-none"
        >
          <p className="font-serif text-lg sm:text-xl font-bold text-slate-950 group-hover:text-[#0A2540] transition-colors leading-snug">
            {post.title}
          </p>
          <span className="mt-2 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] group-hover:underline">
            <span>Ler guia completo</span>
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
      </aside>
    );
  }

  const { tool, cluster } = props;
  return (
    <aside
      aria-label="Ferramenta gratuita relacionada"
      className="my-6 rounded-r-xl border-l-4 border-[#BA2221] bg-slate-50/80 dark:bg-zinc-900/50 px-5 py-4 sm:px-6 sm:py-5 transition-colors hover:bg-slate-100/80 dark:hover:bg-zinc-900/80"
    >
      <p className="text-xs font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400 mb-1">
        Ferramenta gratuita do Applin
      </p>
      <TrackedToolCtaLink
        href={`/ferramentas/${tool.slug}`}
        toolName={tool.slug}
        ctaText={tool.name}
        cluster={cluster}
        className="group block focus:outline-none"
      >
        <p className="font-serif text-lg sm:text-xl font-bold text-slate-950 dark:text-zinc-50 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug">
          {tool.name}
        </p>
        <p className="mt-1 text-sm text-slate-600 dark:text-zinc-300 line-clamp-2 leading-relaxed">
          {tool.shortDescription}
        </p>
        <span className="mt-2.5 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#BA2221] dark:text-red-400 group-hover:underline">
          <span>Acessar ferramenta agora</span>
          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </TrackedToolCtaLink>
    </aside>
  );
}
