import Image from "next/image";
import Link from "next/link";
import { getBlogPostUrlByArticleId, normalizeInternalContentLink, type BlogPost } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { Fragment, type ReactNode } from "react";
import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "@/components/blog/BlogContentBlocks";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { FALLBACK_INDICATORS } from "@/lib/editorial/indicators";

function isPathLikeLabel(label: string, target: string): boolean {
  const cleanLabel = label.trim();
  const cleanTarget = target.trim();
  if (!cleanLabel) return true;
  if (cleanLabel === cleanTarget) return true;
  if (/^\/(?:blog|noticias|ferramentas|indicadores)(?:\/|$)/i.test(cleanLabel)) return true;
  return /^https?:\/\/(?:www\.)?applin\.com\.br\//i.test(cleanLabel);
}

function humanizeSlug(slugOrPath: string): string {
  const segment = slugOrPath.split(/[?#]/)[0].split("/").filter(Boolean).pop() ?? slugOrPath;
  const words = segment.replace(/-/g, " ").trim();
  if (!words) return slugOrPath;
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function resolveLinkLabel(label: string, target: string, posts?: readonly BlogPost[]): string {
  if (!isPathLikeLabel(label, target)) return label;

  const internal = target.replace(/^https?:\/\/(?:www\.)?applin\.com\.br(?=\/)/i, "");
  const cleanPath = internal.split(/[?#]/)[0].replace(/\/+$/, "");
  const catalog = posts && posts.length > 0 ? posts : blogPostsFromRegistry;

  if (target.startsWith("article:")) {
    const articleId = target.slice("article:".length);
    const found =
      catalog.find((p) => p.articleId === articleId) ??
      blogPostsFromRegistry.find((p) => p.articleId === articleId);
    if (found?.title) return found.title;
  }

  if (cleanPath.startsWith("/ferramentas/")) {
    const slug = cleanPath.slice("/ferramentas/".length);
    const tool = EDITORIAL_TOOLS.find((t) => t.slug === slug);
    return tool?.name ?? humanizeSlug(slug);
  }

  if (cleanPath.startsWith("/indicadores/")) {
    const slug = cleanPath.slice("/indicadores/".length);
    const indicator = FALLBACK_INDICATORS.find((ind) => ind.slug === slug);
    return indicator?.label ?? humanizeSlug(slug);
  }

  if (cleanPath.startsWith("/blog/") || cleanPath.startsWith("/noticias/")) {
    const slug = cleanPath.split("/").filter(Boolean).pop() ?? "";
    const found =
      catalog.find((p) => p.slug === slug) ??
      blogPostsFromRegistry.find((p) => p.slug === slug);
    return found?.title ?? humanizeSlug(slug);
  }

  return cleanPath.startsWith("/") ? humanizeSlug(cleanPath) : label;
}

export function renderInlineContent(
  text: string,
  options?: { highlightPlaceholders?: boolean; _insideBold?: boolean },
  posts?: readonly BlogPost[],
): ReactNode {
  if (!text) return "";
  const boldToken = options?._insideBold ? "" : "\\*\\*(?:(?!\\*\\*).)+\\*\\*|";
  const italicToken = "\\*[^\\s*](?:[^*\\n]*?[^\\s*])?\\*";
  const baseTokens = `${boldToken}${italicToken}|\`[^\`]+\`|\\[[^\\]]+\\]\\([^)]+\\)`;
  const pattern = options?.highlightPlaceholders
    ? new RegExp(`(${baseTokens}|\\[[A-Za-z0-9À-ÿ][^\\]\\n]{0,50}\\])`, "g")
    : new RegExp(`(${baseTokens})`, "g");
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (!options?._insideBold && part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={index} className="text-foreground font-bold">
          {renderInlineContent(part.slice(2, -2), { ...options, _insideBold: true }, posts)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && !part.startsWith("**") && part.length > 2) {
      return <em key={index}>{part.slice(1, -1)}</em>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-zinc-100 dark:bg-zinc-800 px-1.5 py-0.5 font-mono text-[0.9em] text-zinc-900 dark:text-zinc-100"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, rawLabel, target] = linkMatch;
      const label = resolveLinkLabel(rawLabel, target, posts);
      const internal = target.replace(/^https:\/\/(?:www\.)?applin\.com\.br(?=\/)/i, "");
      if (posts) {
        const href = target.startsWith("article:")
          ? getBlogPostUrlByArticleId(target.slice("article:".length), "pt-BR", posts)
          : internal.startsWith("/") ? normalizeInternalContentLink(internal, "pt-BR", posts) : undefined;
        if (href) return <Link key={index} href={href} className="blog-link font-semibold">{label}</Link>;
      }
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
  posts?: readonly BlogPost[];
  videoSlot?: ReactNode;
  leadCaptureSlot?: ReactNode;
  adSlot?: ReactNode;
  contextualArticleSlot?: ReactNode;
  contextualToolSlot?: ReactNode;
}

/**
 * Determina o ponto ideal de injeção do vídeo "Applin Lê":
 * Logo após a primeira seção temática ("Resposta direta"), imediatamente antes do segundo H2.
 * Se não houver um segundo H2, insere após o 3º bloco do artigo.
 */
export function findVideoInsertionIndex(blocks: EditorialBlock[]): number {
  if (!blocks || blocks.length < 2) return blocks.length;

  let h2Count = 0;
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      h2Count++;
      if (h2Count === 2) {
        return i;
      }
    }
  }

  return Math.min(blocks.length, 3);
}

/**
 * Determina o ponto ideal de injeção do LeadCaptureCard no miolo do artigo (~35% de profundidade).
 * Prioriza a divisão semântica logo após o segundo H2 (ou o terceiro H2 quando há vídeo no segundo H2),
 * garantindo que o card apareça no fluxo natural de leitura sem interromper tabelas ou exemplos.
 */
export function findLeadCaptureInsertionIndex(
  blocks: EditorialBlock[],
  videoIndex?: number
): number {
  if (!blocks || blocks.length < 2) return blocks.length;

  const target35Index = Math.floor(blocks.length * 0.35);
  const minGapFromVideo = 2;
  const safeMinIndex =
    videoIndex !== undefined && videoIndex >= 0
      ? Math.max(videoIndex + minGapFromVideo, target35Index)
      : target35Index;

  let h2Count = 0;
  let secondH2Index = -1;
  let thirdH2Index = -1;

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      h2Count++;
      if (h2Count === 2) {
        secondH2Index = i;
      }
      if (h2Count === 3) {
        thirdH2Index = i;
      }

      // Se há vídeo inserido no 2º H2, priorizamos o 3º H2 ou posterior para o lead capture
      const requiredH2 = videoIndex !== undefined && videoIndex >= 0 ? 3 : 2;
      if (h2Count >= requiredH2 && i >= safeMinIndex) {
        return i;
      }
    }
  }

  // Fallback quando há vídeo: usa o 3º H2 se existir, ou safeMinIndex
  if (videoIndex !== undefined && videoIndex >= 0) {
    if (thirdH2Index !== -1) {
      return thirdH2Index;
    }
    return Math.min(blocks.length, safeMinIndex);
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

export function renderEditorialBlock(block: EditorialBlock, idx: number, posts?: readonly BlogPost[]): ReactNode {
  const inline = (text: string, options?: { highlightPlaceholders?: boolean }) =>
    renderInlineContent(text, options, posts);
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
          className="mt-6 font-heading text-xl sm:text-[22px] font-bold leading-snug text-zinc-950 dark:text-zinc-50"
        >
          {block.text}
        </h3>
      );
    }
    case "paragraph":
      return (
        <p key={idx} className="text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100">
          {inline(block.content)}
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
              keyText: label,
              label: label ? inline(label) : "",
              recommended: inline(recommended),
              avoid: inline(avoid),
            };
          }
          if (row && typeof row === "object") {
            const r = row as { label?: string; recommended?: string; avoid?: string };
            const label = String(r.label ?? "").trim();
            const recommended = String(r.recommended ?? "").trim();
            const avoid = String(r.avoid ?? "").trim();
            return {
              keyText: label,
              label: label ? inline(label) : "",
              recommended: inline(recommended),
              avoid: inline(avoid),
            };
          }
          return null;
        })
        .filter((row): row is { keyText: string; label: ReactNode; recommended: ReactNode; avoid: ReactNode } => {
          if (!row) return false;
          const hasLabel = Boolean(row.keyText);
          const hasRec = Boolean(row.recommended);
          const hasAvoid = Boolean(row.avoid);
          return (hasLabel && (hasRec || hasAvoid)) || (hasRec && hasAvoid);
        });

      if (normalizedRows.length === 0) {
        return null;
      }

      return <BlogComparisonTable key={idx} rows={normalizedRows} />;
    }
    case "table": {
      const headers = (block as unknown as { headers?: string[] }).headers || [];
      const rows = (block as unknown as { rows?: string[][] }).rows || [];
      if (!Array.isArray(rows) || rows.length === 0) {
        return null;
      }
      return (
        <div key={idx} className="my-8 overflow-x-auto rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-2xs">
          <table className="w-full border-collapse text-left text-sm md:text-base leading-relaxed">
            {headers.length > 0 && (
              <thead className="bg-[#0A2540] text-white">
                <tr className="divide-x divide-zinc-700">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} scope="col" className="py-3.5 px-4 font-bold text-white tracking-wide">
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-900 dark:text-zinc-100">
              {rows.map((row, rIdx) => (
                <tr
                  key={rIdx}
                  className="align-top divide-x divide-zinc-200 dark:divide-zinc-800 even:bg-zinc-50/70 dark:even:bg-zinc-900/40 transition-colors hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50"
                >
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-3.5 px-4 ${cIdx === 0 ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}
                    >
                      {inline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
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
                {inline(para, { highlightPlaceholders: true })}
              </p>
            ))}
        </BlogExampleBox>
      );
    case "checklist":
      return (
        <BlogChecklist
          key={idx}
          items={block.items.map((item) => inline(item))}
        />
      );
    case "list":
      if (block.ordered) {
        return (
          <ol
            key={idx}
            className="my-6 list-decimal list-outside space-y-3.5 pl-6 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-700 dark:marker:text-zinc-300"
          >
            {block.items.map((item, lIdx) => (
              <li key={lIdx}>{inline(item)}</li>
            ))}
          </ol>
        );
      }
      return (
        <ul
          key={idx}
          className="my-6 list-disc list-outside space-y-3.5 pl-6 text-base sm:text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-700 dark:marker:text-zinc-300"
        >
          {block.items.map((item, lIdx) => (
            <li key={lIdx}>{inline(item)}</li>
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
          <div>{inline(block.text)}</div>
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
            className="mx-auto h-auto w-auto max-w-full rounded-xl border border-border/40 bg-white object-contain shadow-sm"
          />
          {block.caption && (
            <figcaption className="text-center text-sm sm:text-base text-zinc-700 dark:text-zinc-300">
              {inline(block.caption)}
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

function findNthH2InsertionIndex(blocks: EditorialBlock[], targetH2Count: number): number {
  let h2Count = 0;
  for (let i = 0; i < blocks.length; i++) {
    const b = blocks[i];
    if (b.type === "heading" && b.level === 2) {
      h2Count++;
      if (h2Count === targetH2Count) {
        return Math.min(i + 2, blocks.length - 1);
      }
    }
  }
  return -1;
}

function normalizeHeadingForCompare(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export default function BlogBlockRenderer({
  blocks,
  posts,
  videoSlot,
  leadCaptureSlot,
  adSlot,
  contextualArticleSlot,
  contextualToolSlot,
}: BlogBlockRendererProps) {
  const videoIndex = videoSlot ? findVideoInsertionIndex(blocks) : -1;
  const leadIndex = leadCaptureSlot ? findLeadCaptureInsertionIndex(blocks, videoIndex) : -1;
  const adIndex = adSlot ? findAdInsertionIndex(blocks, leadIndex) : -1;
  const contextualArticleIndex = contextualArticleSlot ? findNthH2InsertionIndex(blocks, 2) : -1;
  const contextualToolIndex = contextualToolSlot ? findNthH2InsertionIndex(blocks, 4) : -1;

  return (
    <div className="space-y-10 text-lg leading-[1.75] text-zinc-900 dark:text-zinc-100 w-full">
      {blocks.map((block, idx) => {
        const nextBlock = blocks[idx + 1];
        const prevBlock = blocks[idx - 1];
        const isDuplicateBoxHeading =
          block.type === "heading" &&
          block.level === 3 &&
          nextBlock &&
          (nextBlock.type === "example_box" || nextBlock.type === "whatsapp_message") &&
          Boolean(nextBlock.title) &&
          normalizeHeadingForCompare(block.text) === normalizeHeadingForCompare(nextBlock.title!);

        const isTableSourceNote =
          block.type === "paragraph" &&
          prevBlock &&
          (prevBlock.type === "table" || prevBlock.type === "comparison_table") &&
          /^\*?fonte\b/i.test(block.content.trim());

        const blockElement = isDuplicateBoxHeading
          ? null
          : isTableSourceNote
            ? (
                <p key={idx} className="!mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {renderInlineContent(block.content, undefined, posts)}
                </p>
              )
            : renderEditorialBlock(block, idx, posts);
        const isVideo = idx === videoIndex && videoSlot;
        const isLead = idx === leadIndex && leadCaptureSlot;
        const isAd = idx === adIndex && adSlot;
        const isContextualArticle = idx === contextualArticleIndex && contextualArticleSlot;
        const isContextualTool = idx === contextualToolIndex && contextualToolSlot;

        if (isVideo || isLead || isAd || isContextualArticle || isContextualTool) {
          return (
            <Fragment key={`block-group-${idx}`}>
              {isVideo && (
                <div key="injected-applin-le-video" className="my-10 not-prose">
                  {videoSlot}
                </div>
              )}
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
              {isContextualArticle && (
                <div key="injected-contextual-article" className="not-prose">
                  {contextualArticleSlot}
                </div>
              )}
              {isContextualTool && (
                <div key="injected-contextual-tool" className="not-prose">
                  {contextualToolSlot}
                </div>
              )}
              {blockElement}
            </Fragment>
          );
        }

        return blockElement;
      })}

      {videoIndex >= blocks.length && videoSlot && (
        <div key="injected-applin-le-video-end" className="my-10 not-prose">
          {videoSlot}
        </div>
      )}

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
