import Image from "next/image";
import { Fragment, type ReactNode } from "react";
import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "@/components/blog/BlogContentBlocks";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import { getBlurPlaceholder } from "@/lib/editorial/media";

export function renderInlineContent(
  text: string,
  options?: { highlightPlaceholders?: boolean },
): ReactNode {
  if (!text) return "";
  const pattern = options?.highlightPlaceholders
    ? /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\)|\[[A-Za-z0-9À-ÿ][^\]\n]{0,50}\])/g
    : /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\([^)]+\))/g;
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
    if (
      options?.highlightPlaceholders &&
      part.startsWith("[") &&
      part.endsWith("]") &&
      part.length > 2
    ) {
      return (
        <span
          key={index}
          className="inline-block rounded-md bg-amber-100 dark:bg-amber-950/50 px-1.5 py-0.5 font-semibold text-amber-950 dark:text-amber-200 border border-amber-300/80 dark:border-amber-700/60 text-[0.92em]"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

export interface BlogBlockRendererProps {
  blocks: EditorialBlock[];
  leadCaptureSlot?: ReactNode;
  adSlot?: ReactNode;
}

/**
 * Determina o ponto ideal de injeção do LeadCaptureCard no miolo do artigo (~35% de profundidade).
 * Prioriza a divisão semântica logo após o segundo H2 (ou o primeiro H2 após 35% dos blocos),
 * garantindo que o card apareça no fluxo natural de leitura sem interromper tabelas ou exemplos.
 */
export function findLeadCaptureInsertionIndex(blocks: EditorialBlock[]): number {
  if (!blocks || blocks.length < 2) return blocks.length;

  const target35Index = Math.floor(blocks.length * 0.35);

  let h2Count = 0;
  let secondH2Index = -1;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      h2Count++;
      if (h2Count === 2) {
        secondH2Index = i;
      }
      // Se já alcançamos o segundo H2 e estamos na marca de 35% ou além,
      // insere exatamente antes deste H2 (fechando a seção anterior na marca de 35%)
      if (h2Count >= 2 && i >= target35Index) {
        return i;
      }
    }
  }

  // Fallback 1: se o segundo H2 existir (mesmo antes da marca de 35%),
  // insere após o primeiro bloco seguinte ao segundo H2
  if (secondH2Index !== -1) {
    return Math.min(blocks.length, secondH2Index + 2);
  }

  // Fallback 2: insere no índice calculado de 35%
  return Math.max(1, target35Index);
}

/**
 * Determina o ponto ideal de injeção do anúncio In-Article no miolo do artigo (~60% de profundidade).
 * Prioriza a divisão semântica antes de um H2 situado após a marca de 60% e com distância
 * mínima de pelo menos 3 blocos em relação ao card de captura de leads (para não poluir a leitura).
 */
export function findAdInsertionIndex(
  blocks: EditorialBlock[],
  leadIndex?: number
): number {
  if (!blocks || blocks.length < 6) return -1;

  const minGap = 3;
  const safeMinIndex = leadIndex !== undefined && leadIndex >= 0 ? leadIndex + minGap : 2;
  const target60Index = Math.floor(blocks.length * 0.6);
  const startSearchIndex = Math.max(safeMinIndex, target60Index);

  // Procura o primeiro H2 a partir de startSearchIndex
  for (let i = startSearchIndex; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      return i;
    }
  }

  // Fallback 1: se não houver H2 após a marca de 60%, procura qualquer H2 após safeMinIndex
  for (let i = safeMinIndex; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      return i;
    }
  }

  // Fallback 2: se não houver nenhum H2 adequado, usa o índice alvo de 60%
  if (target60Index >= safeMinIndex && target60Index < blocks.length) {
    return target60Index;
  }

  return -1;
}

export function renderEditorialBlock(block: EditorialBlock, idx: number): ReactNode {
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
        <p key={idx} className="text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100">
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
        <BlogExampleBox
          key={idx}
          title={block.title}
          copyText={(block.paragraphs || [])
            .filter((p): p is string => typeof p === "string")
            .map((p) =>
              p
                .replace(/\*\*([^*]+)\*\*/g, "$1")
                .replace(/\*([^*]+)\*/g, "$1")
                .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"),
            )
            .join("\n\n")}
        >
          {(block.paragraphs || [])
            .filter((p): p is string => typeof p === "string")
            .map((para, pIdx) => (
              <p key={pIdx}>
                {renderInlineContent(para, { highlightPlaceholders: true })}
              </p>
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
            className="my-6 list-decimal space-y-3.5 pl-6 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-900 dark:marker:text-zinc-100"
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
          className="my-6 list-disc space-y-3.5 pl-6 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-900 dark:marker:text-zinc-100"
        >
          {block.items.map((item, lIdx) => (
            <li key={lIdx}>{renderInlineContent(item)}</li>
          ))}
        </ul>
      );
    case "callout":
      return (
        <aside
          key={idx}
          className={`my-6 rounded-r-xl border-l-4 border-y border-r p-5 text-base sm:text-lg leading-[1.75] shadow-2xs ${
            block.variant === "warning"
              ? "border-amber-300 bg-amber-50/80 border-l-amber-600 text-zinc-900 dark:border-amber-800/50 dark:bg-amber-950/25 dark:text-zinc-100 dark:border-l-amber-500"
              : "border-emerald-300 bg-emerald-50/80 border-l-emerald-600 text-zinc-900 dark:border-emerald-800/50 dark:bg-emerald-950/25 dark:text-zinc-100 dark:border-l-emerald-500"
          }`}
          aria-label={block.variant === "warning" ? "Ponto de atenção" : "Dica prática"}
        >
          <div className="flex items-baseline gap-2 font-bold mb-1.5 text-zinc-900 dark:text-zinc-100">
            <span aria-hidden="true">{block.variant === "warning" ? "⚠️" : "💡"}</span>
            <span>{block.variant === "warning" ? "Fique Atento:" : "Dica Prática:"}</span>
          </div>
          <div>{renderInlineContent(block.text)}</div>
        </aside>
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
            <figcaption className="text-center text-sm sm:text-base text-zinc-700 dark:text-zinc-300">
              {renderInlineContent(block.caption)}
            </figcaption>
          )}
        </figure>
      );
    }
    case "whatsapp_message":
      return (
        <WhatsAppMessageCopyBox
          key={idx}
          title={block.title}
          roleContext={block.roleContext}
          messageText={block.messageText}
          instructions={block.instructions}
        />
      );
    case "commercial_cta":
      return null;
    default:
      return null;
  }
}

export default function BlogBlockRenderer({
  blocks,
  leadCaptureSlot,
  adSlot,
}: BlogBlockRendererProps) {
  const leadIndex = leadCaptureSlot ? findLeadCaptureInsertionIndex(blocks) : -1;
  const adIndex = adSlot ? findAdInsertionIndex(blocks, leadIndex) : -1;

  return (
    <div className="space-y-10 text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 w-full">
      {blocks.map((block, idx) => {
        const blockElement = renderEditorialBlock(block, idx);
        const isLead = idx === leadIndex && leadCaptureSlot;
        const isAd = idx === adIndex && adSlot;

        if (isLead || isAd) {
          return (
            <Fragment key={`block-group-${idx}`}>
              {isLead && (
                <div key="injected-lead-capture" className="my-10 not-prose">
                  {leadCaptureSlot}
                </div>
              )}
              {isAd && (
                <div key="injected-in-article-ad" className="my-10 not-prose">
                  {adSlot}
                </div>
              )}
              {blockElement}
            </Fragment>
          );
        }

        return blockElement;
      })}

      {leadIndex >= blocks.length && leadCaptureSlot && (
        <div key="injected-lead-capture-end" className="my-10 not-prose">
          {leadCaptureSlot}
        </div>
      )}

      {adIndex >= blocks.length && adSlot && (
        <div key="injected-ad-end" className="my-10 not-prose">
          {adSlot}
        </div>
      )}
    </div>
  );
}
