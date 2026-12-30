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

export interface InlineReadAlsoCalloutProps {
  href: string;
  title: string;
  prefix?: string;
  external?: boolean;
}

/**
 * Bloco inline editorial limpo (estilo RD Station) para interlinkagem in-article.
 * Sem caixa pesada: barra lateral esquerda carmim + rótulo + link de alto contraste (WCAG AAA).
 */
export function InlineReadAlsoCallout({
  href,
  title,
  prefix = "Leia também:",
  external = false,
}: InlineReadAlsoCalloutProps) {
  const linkClassName =
    "font-semibold text-[#0A2540] underline decoration-[#0A2540]/35 underline-offset-4 transition-colors hover:text-[#BA2221] hover:decoration-[#BA2221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:text-zinc-100 dark:decoration-zinc-400/50 dark:hover:text-red-400";

  return (
    <aside
      aria-label="Leia também"
      className="not-prose my-6 border-l-[3px] border-[#BA2221] pl-4 py-1.5 dark:border-red-400"
    >
      <p className="text-base sm:text-lg leading-relaxed text-zinc-900 dark:text-zinc-100">
        <span className="font-bold text-[#BA2221] dark:text-red-400">{prefix} </span>
        {external ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={linkClassName}
          >
            {title}
          </a>
        ) : (
          <Link href={href} className={linkClassName}>
            {title}
          </Link>
        )}
      </p>
    </aside>
  );
}

/**
 * Callout editorial enxuto para interlinkagem contextual in-article.
 * Server Component puro, sem JS no cliente e sem badges genéricos.
 */
export default function ContextualArticleCallout(props: ContextualArticleCalloutProps) {
  if (props.variant === "article") {
    const { post } = props;
    return (
      <InlineReadAlsoCallout
        href={getBlogPostUrl(post)}
        title={post.title}
        prefix="Leia também:"
      />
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
        <p className="font-heading text-lg sm:text-xl font-bold text-slate-950 dark:text-zinc-50 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors leading-snug">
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
