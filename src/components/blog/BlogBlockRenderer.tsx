import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "@/components/blog/BlogContentBlocks";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import { getBlurPlaceholder } from "@/lib/editorial/media";

export function renderInlineContent(text: string): ReactNode {
  if (!text) return "";
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return (
        <strong key={index} className="text-foreground font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*")) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, target] = linkMatch;
      if (target.startsWith("article:")) {
        return (
          <BlogInlineLink key={index} articleId={target.slice("article:".length)}>
            {label}
          </BlogInlineLink>
        );
      }
      if (target.startsWith("/")) {
        return (
          <BlogInlineLink key={index} href={target as `/${string}`}>
            {label}
          </BlogInlineLink>
        );
      }
      return (
        <a
          key={index}
          href={target}
          target="_blank"
          rel="noopener noreferrer"
          className="blog-link font-semibold underline underline-offset-4"
        >
          {label}
        </a>
      );
    }
    return part;
  });
}

export interface BlogBlockRendererProps {
  blocks: EditorialBlock[];
}

export default function BlogBlockRenderer({ blocks }: BlogBlockRendererProps) {
  return (
    <div className="space-y-10 text-lg leading-[1.75] text-gray-800 dark:text-gray-200 max-w-[68ch]">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading": {
            if (block.level === 2) {
              return (
                <h2
                  key={idx}
                  id={block.id}
                  className="text-2xl font-bold tracking-tight text-foreground md:text-3xl"
                >
                  {block.text}
                </h2>
              );
            }
            return (
              <h3
                key={idx}
                id={block.id}
                className="text-base font-semibold text-foreground"
              >
                {block.text}
              </h3>
            );
          }
          case "paragraph":
            return (
              <p key={idx} className="text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
                {renderInlineContent(block.content)}
              </p>
            );
          case "comparison_table": {
            const rawRows = (block as unknown as { rows?: unknown[] }).rows;
            if (!rawRows || !Array.isArray(rawRows) || rawRows.length === 0) {
              return null;
            }
            const normalizedRows = rawRows
              .map((row) => {
                if (Array.isArray(row)) {
                  const [col1, col2, col3] = row;
                  const label = String(col1 ?? "").trim();
                  const recommended = String(col2 ?? "").trim();
                  const avoid = String(col3 ?? "").trim();
                  return {
                    label,
                    recommended: renderInlineContent(recommended),
                    avoid: renderInlineContent(avoid),
                  };
                }
                if (row && typeof row === "object") {
                  const r = row as { label?: string; recommended?: string; avoid?: string };
                  const label = String(r.label ?? "").trim();
                  const recommended = String(r.recommended ?? "").trim();
                  const avoid = String(r.avoid ?? "").trim();
                  return {
                    label,
                    recommended: renderInlineContent(recommended),
                    avoid: renderInlineContent(avoid),
                  };
                }
                return null;
              })
              .filter((row): row is { label: string; recommended: ReactNode; avoid: ReactNode } => {
                if (!row) return false;
                const hasLabel = Boolean(row.label);
                const hasRec = Boolean(row.recommended);
                const hasAvoid = Boolean(row.avoid);
                return (hasLabel && (hasRec || hasAvoid)) || (hasRec && hasAvoid);
              });

            if (normalizedRows.length === 0) {
              return null;
            }

            return <BlogComparisonTable key={idx} rows={normalizedRows} />;
          }
          case "example_box":
            return (
              <BlogExampleBox key={idx} title={block.title} copyText={(block.paragraphs || []).filter((p): p is string => typeof p === "string").map((p) => p.replace(/\*\*([^*]+)\*\*/g, "$1").replace(/\*([^*]+)\*/g, "$1").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")).join("\n\n")}>
                {(block.paragraphs || []).filter((p): p is string => typeof p === "string").map((para, pIdx) => (
                  <p key={pIdx}>{renderInlineContent(para)}</p>
                ))}
              </BlogExampleBox>
            );
          case "checklist":
            return (
              <BlogChecklist
                key={idx}
                items={block.items.map((item) => renderInlineContent(item))}
              />
            );
          case "list":
            if (block.ordered) {
              return (
                <ol
                  key={idx}
                  className="my-6 list-decimal space-y-2 pl-6 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200"
                >
                  {block.items.map((item, lIdx) => (
                    <li key={lIdx}>{renderInlineContent(item)}</li>
                  ))}
                </ol>
              );
            }
            return (
              <ul
                key={idx}
                className="my-6 list-disc space-y-2 pl-6 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200"
              >
                {block.items.map((item, lIdx) => (
                  <li key={lIdx}>{renderInlineContent(item)}</li>
                ))}
              </ul>
            );
          case "callout":
            return (
              <div
                key={idx}
                className={`my-6 rounded-lg border p-4 ${
                  block.variant === "warning"
                    ? "border-amber-500/30 bg-amber-500/10 text-amber-900 dark:text-amber-200"
                    : "border-primary/20 bg-primary/5 text-foreground"
                }`}
              >
                {renderInlineContent(block.text)}
              </div>
            );
          case "image": {
            const imageSrc = block.src || block.url;
            if (!imageSrc) return null;
            return (
              <figure key={idx} className="my-8 space-y-2">
                <Image
                  src={imageSrc}
                  alt={block.alt || "Ilustração editorial contextual"}
                  width={block.width || 1200}
                  height={block.height || 630}
                  sizes="(min-width: 1024px) 768px, calc(100vw - 48px)"
                  loading="lazy"
                  placeholder="blur"
                  blurDataURL={getBlurPlaceholder(block.blurDataURL)}
                  className="mx-auto h-auto max-w-full rounded-xl border border-border/40 object-cover shadow-sm aspect-[1200/630]"
                />
                {block.caption && (
                  <figcaption className="text-center text-sm text-gray-700 dark:text-gray-300">
                    {renderInlineContent(block.caption)}
                  </figcaption>
                )}
              </figure>
            );
          }
          case "commercial_cta":
            return (
              <div
                key={idx}
                className="my-8 rounded-xl border border-primary/20 bg-primary/5 p-6"
              >
                <div className="mb-2 inline-flex items-center rounded-md bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  Serviço Comercial
                </div>
                <h4 className="text-xl font-semibold text-foreground">
                  {block.title}
                </h4>
                <p className="mt-2 text-base text-gray-800 dark:text-gray-200">
                  {block.description}
                </p>
                <Link
                  href={block.targetPath}
                  className="mt-4 inline-flex rounded-md bg-primary px-4 py-2 text-sm font-bold text-primary-foreground hover:bg-primary/90"
                >
                  {block.label}
                </Link>
              </div>
            );
          default:
            return null;
        }
      })}
    </div>
  );
}
