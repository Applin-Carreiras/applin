import Image from "next/image";
import Link from "next/link";
import { getBlogPostUrlByArticleId, normalizeInternalContentLink, type BlogPost } from "@/lib/seo/blog";
import { blogPostsFromRegistry } from "@/lib/editorial/registry";
import { Fragment, type ReactNode } from "react";
import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink, type BlogExampleBoxProps } from "@/components/blog/BlogContentBlocks";
import { InlineReadAlsoCallout } from "@/components/blog/ContextualArticleCallout";
import EditorialCopyTracker from "@/components/blog/EditorialCopyTracker";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";
import type { EditorialBlock } from "@/lib/editorial/editorial-ast";
import { getBlurPlaceholder } from "@/lib/editorial/media";
import { EDITORIAL_TOOLS } from "@/lib/editorial/tools";
import { FALLBACK_INDICATORS } from "@/lib/editorial/indicators";
import { COPY_GENERATORS, getGeneratorResource, type GeneratorResource } from "@/lib/editorial/copy-resources";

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

export type ParagraphBoldStyle = "default" | "paragraph" | "paragraph-soft";

export interface ParagraphBoldDensityAnalysis {
  boldSpanCount: number;
  boldWords: number;
  totalWords: number;
  boldWordRatio: number;
  isHighDensity: boolean;
}

const PARAGRAPH_BOLD_RATIO_THRESHOLD = 0.25;
const PARAGRAPH_BOLD_SPAN_THRESHOLD = 3;

function countPlainWords(text: string): number {
  const cleaned = text
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*\*|__/g, "")
    .replace(/`+/g, "")
    .replace(/\*([^*]+)\*/g, "$1")
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Calcula a proporção de palavras destacadas (**...**) em um parágrafo comum.
 * Sinaliza excesso (>= 25% das palavras ou >= 3 trechos) apenas para suavização visual.
 */
export function analyzeParagraphBoldDensity(text: string): ParagraphBoldDensityAnalysis {
  if (!text || !text.trim()) {
    return { boldSpanCount: 0, boldWords: 0, totalWords: 0, boldWordRatio: 0, isHighDensity: false };
  }

  const boldMatches = text.match(/\*\*(?:(?!\*\*).)+\*\*/g) || [];
  const boldSpanCount = boldMatches.length;
  const boldWords = boldMatches.reduce((acc, span) => acc + countPlainWords(span.slice(2, -2)), 0);
  const totalWords = countPlainWords(text);
  const boldWordRatio = totalWords > 0 ? boldWords / totalWords : 0;
  const isHighDensity =
    boldSpanCount >= PARAGRAPH_BOLD_SPAN_THRESHOLD || boldWordRatio >= PARAGRAPH_BOLD_RATIO_THRESHOLD;

  return {
    boldSpanCount,
    boldWords,
    totalWords,
    boldWordRatio,
    isHighDensity,
  };
}

export function renderInlineContent(
  text: string,
  options?: { highlightPlaceholders?: boolean; boldStyle?: ParagraphBoldStyle; _insideBold?: boolean; _insideItalic?: boolean },
  posts?: readonly BlogPost[],
): ReactNode {
  if (!text) return "";
  const boldToken = options?._insideBold ? "" : "\\*\\*(?:(?!\\*\\*).)+\\*\\*";
  const italicToken = options?._insideItalic ? "" : "\\*[^\\s*](?:[^*\\n]*?[^\\s*])?\\*";
  const baseTokens = [boldToken, italicToken, "`[^`]+`", "\\[[^\\]]+\\]\\([^)]+\\)"]
    .filter(Boolean)
    .join("|");
  const pattern = options?.highlightPlaceholders
    ? new RegExp(`(${baseTokens}|\\[[A-Za-z0-9À-ÿ][^\\]\\n]{0,50}\\])`, "g")
    : new RegExp(`(${baseTokens})`, "g");
  const parts = text.split(pattern);

  return parts.map((part, index) => {
    if (!options?._insideBold && part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      const strongClassName =
        options?.boldStyle === "paragraph-soft"
          ? "font-medium text-inherit"
          : options?.boldStyle === "paragraph"
            ? "font-semibold text-inherit"
            : "text-foreground font-bold";
      return (
        <strong key={index} className={strongClassName}>
          {renderInlineContent(part.slice(2, -2), { ...options, _insideBold: true }, posts)}
        </strong>
      );
    }
    if (!options?._insideItalic && part.startsWith("*") && part.endsWith("*") && !part.startsWith("**") && part.length > 2) {
      return (
        <em key={index}>
          {renderInlineContent(part.slice(1, -1), { ...options, _insideItalic: true }, posts)}
        </em>
      );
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
          className="inline rounded bg-slate-100 dark:bg-zinc-800 px-1 py-0.5 font-semibold text-slate-900 dark:text-zinc-100 text-[0.94em]"
        >
          {part}
        </span>
      );
    }
    return part;
  });
}

export function sanitizeTableSourceNote(content: string): string {
  const trimmed = content.trim();
  const isWrappedItalic =
    trimmed.startsWith("*") && trimmed.endsWith("*") && !trimmed.startsWith("**") && trimmed.length > 2;
  const inner = isWrappedItalic ? trimmed.slice(1, -1).trim() : trimmed;
  const cleaned = inner
    .replace(/\s*\[[^\]]+\]\(https?:\/\/cdn\.applin\.com\.br\/dados\/[^)]+\.json\)\.?/gi, "")
    .replace(/\s*https?:\/\/cdn\.applin\.com\.br\/dados\/\S+\.json\.?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  if (!cleaned) return trimmed;
  return isWrappedItalic ? `*${cleaned}*` : cleaned;
}

export function extractTrailingCoverCreditNote(blocks: EditorialBlock[]): {
  blocks: EditorialBlock[];
  coverCreditNote?: string;
} {
  if (!blocks || blocks.length === 0) return { blocks };
  const lastIndex = blocks.length - 1;
  const lastBlock = blocks[lastIndex];
  if (
    lastBlock &&
    lastBlock.type === "paragraph" &&
    /^\*?foto\s+de\s+capa\b/i.test(lastBlock.content.trim())
  ) {
    return {
      blocks: blocks.slice(0, lastIndex),
      coverCreditNote: lastBlock.content.trim(),
    };
  }
  return { blocks };
}

function stripExperienceBeforePrefix(text: string): string {
  return text.trim().replace(/^(?:\*\*|__)?\s*em vez de escrever\s*:?\s*(?:\*\*|__)?\s*:?\s*/i, "");
}

function stripExperienceAfterPrefix(text: string): string {
  return text.trim().replace(/^(?:\*\*|__)?\s*escreva\s*:?\s*(?:\*\*|__)?\s*:?\s*/i, "");
}

function renderExampleParagraph(para: string, posts?: readonly BlogPost[]): ReactNode {
  const match = para.match(/^([A-ZÀ-Ý][A-Za-zÀ-ÿ0-9 /]{1,36})\s+—\s+([\s\S]+)$/);
  if (match) {
    const [, label, rest] = match;
    return (
      <>
        <strong className="font-semibold text-[#0A2540] dark:text-zinc-100">{label} — </strong>
        {renderInlineContent(rest, { highlightPlaceholders: true }, posts)}
      </>
    );
  }
  return renderInlineContent(para, { highlightPlaceholders: true }, posts);
}

export interface BlogBlockRendererProps {
  blocks: EditorialBlock[];
  posts?: readonly BlogPost[];
  article?: Pick<BlogPost, "slug" | "title" | "heroAnswer" | "keyTakeaways" | "faq">;
  videoSlot?: ReactNode;
  adSlot?: ReactNode;
  /** Factory para injeção escalonada de múltiplos blocos AdSenseInArticle (1 a 4 slots conforme extensão do artigo). */
  renderAdSlot?: (slotIndex: number) => ReactNode;
  contextualProfissaoSlot?: ReactNode;
  contextualArticleSlot?: ReactNode;
  contextualToolSlot?: ReactNode;
}

function isCopyableModelBlock(block: EditorialBlock | undefined): boolean {
  return block?.type === "example_box" || block?.type === "whatsapp_message";
}

/**
 * Determina o ponto ideal de injeção do vídeo "Applin Lê":
 * Logo após a primeira seção temática ("Resposta direta"), imediatamente antes do segundo H2.
 * Quando a segunda seção já traz modelos copiáveis (`example_box` ou `whatsapp_message`),
 * adia o player para o H2 seguinte (ou final do artigo) para não empurrar os modelos para baixo.
 * Se não houver um segundo H2, insere após o 3º bloco do artigo (ou após o primeiro modelo copiável).
 */
export function findVideoInsertionIndex(blocks: EditorialBlock[]): number {
  if (!blocks || blocks.length < 2) return blocks.length;

  const h2Indices: number[] = [];
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2) {
      h2Indices.push(i);
    }
  }

  if (h2Indices.length >= 2) {
    const secondH2 = h2Indices[1]!;
    const thirdH2 = h2Indices[2] ?? blocks.length;

    const secondSectionHasCopyableModel = blocks
      .slice(secondH2, thirdH2)
      .some((block) => isCopyableModelBlock(block));

    if (secondSectionHasCopyableModel) {
      return thirdH2;
    }

    return secondH2;
  }

  const fallbackIndex = Math.min(blocks.length, 3);
  const firstCopyableIndex = blocks.findIndex((block) => isCopyableModelBlock(block));
  if (firstCopyableIndex >= fallbackIndex) {
    return firstCopyableIndex + 1;
  }

  return fallbackIndex;
}

const AD_INSERTION_TARGET_RATIO = 0.35;
const MIN_BLOCKS_BEFORE_IN_ARTICLE_AD = 3;
const MIN_BLOCKS_BETWEEN_IN_ARTICLE_ADS = 4;

function isAdjacentToCopyableBlock(blocks: readonly EditorialBlock[], index: number): boolean {
  return isCopyableModelBlock(blocks[index]) || isCopyableModelBlock(blocks[index - 1]);
}

/**
 * Calcula múltiplos pontos seguros para injeção de anúncios In-Article conforme
 * o comprimento do conteúdo (1 a 4 slots), mantendo densidade mobile < 30%,
 * espaçamento mínimo entre anúncios e distância segura de blocos copiáveis.
 */
export function findAdInsertionIndices(
  blocks: EditorialBlock[],
  options?: { avoidIndices?: readonly number[]; maxAds?: number },
): number[] {
  if (!blocks || blocks.length < 6) return [];

  const total = blocks.length;
  let targetRatios: readonly number[];
  if (total < 12) {
    targetRatios = [0.35];
  } else if (total < 18) {
    targetRatios = [0.25, 0.68];
  } else if (total < 26) {
    targetRatios = [0.20, 0.50, 0.78];
  } else {
    targetRatios = [0.18, 0.40, 0.63, 0.84];
  }

  const maxAds = options?.maxAds ?? targetRatios.length;
  const avoidSet = new Set((options?.avoidIndices ?? []).filter((idx) => idx >= 0));
  const selected: number[] = [];

  const isValidCandidate = (candidate: number): boolean => {
    if (candidate < MIN_BLOCKS_BEFORE_IN_ARTICLE_AD || candidate >= total) return false;
    if (avoidSet.has(candidate)) return false;
    if (isAdjacentToCopyableBlock(blocks, candidate)) return false;
    return selected.every((prev) => Math.abs(candidate - prev) >= MIN_BLOCKS_BETWEEN_IN_ARTICLE_ADS);
  };

  for (const ratio of targetRatios) {
    if (selected.length >= maxAds) break;
    const ideal = Math.max(MIN_BLOCKS_BEFORE_IN_ARTICLE_AD, Math.floor(total * ratio));

    // 1. Preferência por um H2 próximo ao ponto ideal (janela ±3 blocos)
    let chosen = -1;
    for (let offset = 0; offset <= 3; offset++) {
      const forward = ideal + offset;
      if (forward < total && blocks[forward]?.type === "heading" && blocks[forward]?.level === 2 && isValidCandidate(forward)) {
        chosen = forward;
        break;
      }
      if (offset > 0) {
        const backward = ideal - offset;
        if (backward >= MIN_BLOCKS_BEFORE_IN_ARTICLE_AD && blocks[backward]?.type === "heading" && blocks[backward]?.level === 2 && isValidCandidate(backward)) {
          chosen = backward;
          break;
        }
      }
    }

    // 2. Fallback: bloco seguro mais próximo ao ponto ideal (janela ±3 blocos)
    if (chosen === -1) {
      for (let offset = 0; offset <= 3; offset++) {
        const forward = ideal + offset;
        if (isValidCandidate(forward)) {
          chosen = forward;
          break;
        }
        if (offset > 0) {
          const backward = ideal - offset;
          if (isValidCandidate(backward)) {
            chosen = backward;
            break;
          }
        }
      }
    }

    if (chosen !== -1) {
      selected.push(chosen);
    }
  }

  return selected.sort((a, b) => a - b);
}

/**
 * Prioriza o primeiro H2 a partir de 35% do artigo (com mínimo de 3 blocos de leitura
 * após o anúncio de topo) para maximizar viewability Mobile dentro do scroll depth real,
 * evitando colisão direta com o player de vídeo.
 */
export function findAdInsertionIndex(
  blocks: EditorialBlock[],
  options?: { avoidIndex?: number },
): number {
  if (!blocks || blocks.length < 6) return -1;

  const avoidIndex = options?.avoidIndex ?? -1;
  const minIndex = Math.max(
    MIN_BLOCKS_BEFORE_IN_ARTICLE_AD,
    Math.floor(blocks.length * AD_INSERTION_TARGET_RATIO),
  );

  for (let i = minIndex; i < blocks.length; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2 && i !== avoidIndex) {
      return i;
    }
  }

  for (let i = MIN_BLOCKS_BEFORE_IN_ARTICLE_AD; i < minIndex; i++) {
    const block = blocks[i];
    if (block && block.type === "heading" && block.level === 2 && i !== avoidIndex) {
      return i;
    }
  }

  if (minIndex === avoidIndex) {
    return Math.min(blocks.length - 1, minIndex + 2);
  }

  return minIndex;
}

type BlockPresentation = Pick<BlogExampleBoxProps, "model" | "headingId" | "articleSlug" | "resource"> & {
  experiencePair?: "before" | "after";
  hasSourceNote?: boolean;
};

function resolveCalloutContent(block: Extract<EditorialBlock, { type: "callout" }>) {
  let rawText =
    typeof block.text === "string"
      ? block.text
      : typeof block.content === "string"
        ? block.content
        : "";
  let inferredWarning = block.variant === "warning";
  let admonitionTitle: string | undefined;

  const admonitionMatch = rawText.match(/^\s*\[!(WARNING|CAUTION|TIP|NOTE|IMPORTANT)\]\s*/i);
  if (admonitionMatch) {
    const tag = admonitionMatch[1].toUpperCase();
    rawText = rawText.slice(admonitionMatch[0].length);
    if (tag === "WARNING" || tag === "CAUTION") {
      inferredWarning = true;
      admonitionTitle = "Fique atento";
    } else if (tag === "TIP") {
      admonitionTitle = "Dica prática";
    } else {
      admonitionTitle = "Importante";
    }
  }

  const explicitTitle = typeof block.title === "string" ? block.title.trim() : "";
  if (explicitTitle) {
    return { title: explicitTitle, body: rawText, isWarning: inferredWarning };
  }

  const fallback = admonitionTitle ?? (inferredWarning ? "Fique atento" : "Dica prática");
  const prefix = rawText.match(
    /^\s*(?:\*\*([^*\r\n]+?)(?::\*\*|\*\*[^\S\r\n]*:)|(fique atento|dica prática|ponto de atenção|atenção|alerta|cuidado|importante)[^\S\r\n]*:)\s*/i,
  );
  const title = (prefix?.[1] ?? prefix?.[2])?.trim();

  if (prefix && title && /^(?:alerta|atencao|cuidado|dica|fique atento|importante|ponto de atencao)\b/.test(normalizeHeadingForCompare(title))) {
    return { title, body: rawText.slice(prefix[0].length), isWarning: inferredWarning };
  }

  return { title: fallback, body: rawText, isWarning: inferredWarning };
}

export function renderEditorialBlock(
  block: EditorialBlock,
  idx: number,
  posts?: readonly BlogPost[],
  presentation?: BlockPresentation,
): ReactNode {
  const inline = (text: string, options?: { highlightPlaceholders?: boolean; boldStyle?: ParagraphBoldStyle }) =>
    renderInlineContent(text, options, posts);
  switch (block.type) {
    case "heading": {
      if (block.level === 2) {
        return (
          <h2
            key={idx}
            id={block.id}
            className="mt-6! mb-0! text-2xl font-bold tracking-tight text-foreground md:text-[28px] leading-snug"
          >
            {block.text}
          </h2>
        );
      }
      return (
        <h3
          key={idx}
          id={block.id}
          className="mt-4! mb-0! font-heading text-xl sm:text-[22px] font-bold leading-snug text-zinc-950 dark:text-zinc-50"
        >
          {block.text}
        </h3>
      );
    }
    case "paragraph": {
      const trimmedParagraph = block.content.trim();
      const readAlsoMatch = trimmedParagraph.match(
        /^(?:\*\*|__)?\s*(?:>>|»|👉)?\s*(Leia também|Leia mais|Veja também|Veja mais)\s*:?\s*(?:\*\*|__)?\s*:?\s*(?:\*\*|__)?\[([^\]]+)\]\(([^)]+)\)(?:\*\*|__)?\s*\.?$/i,
      );
      if (readAlsoMatch) {
        const [, rawPrefix, rawLabel, rawTarget] = readAlsoMatch;
        const normalizedPrefix = `${rawPrefix.charAt(0).toUpperCase()}${rawPrefix.slice(1).toLowerCase()}:`;
        const resolvedLabel = resolveLinkLabel(rawLabel, rawTarget, posts);
        const internalTarget = rawTarget.replace(/^https:\/\/(?:www\.)?applin\.com\.br(?=\/)/i, "");
        const catalog = posts && posts.length > 0 ? posts : blogPostsFromRegistry;
        const resolvedHref = rawTarget.startsWith("article:")
          ? getBlogPostUrlByArticleId(rawTarget.slice("article:".length), "pt-BR", catalog)
          : internalTarget.startsWith("/")
            ? normalizeInternalContentLink(internalTarget, "pt-BR", catalog)
            : rawTarget;

        if (resolvedHref) {
          const isExternal = /^https?:\/\//i.test(resolvedHref);
          return (
            <InlineReadAlsoCallout
              key={idx}
              href={resolvedHref}
              title={resolvedLabel}
              prefix={normalizedPrefix}
              external={isExternal}
            />
          );
        }
      }

      const isStandaloneCode = /^`[^`\n]+`$/.test(trimmedParagraph);
      if (presentation?.experiencePair === "after") {
        const cleaned = stripExperienceAfterPrefix(block.content);
        return (
          <div
            key={idx}
            className="not-prose mt-2 mb-6 border-l-[3px] border-[#0A2540] pl-4 py-1.5 text-base sm:text-lg leading-[1.7] text-zinc-900 dark:border-zinc-300 dark:text-zinc-100"
          >
            <strong className="font-bold text-[#0A2540] dark:text-zinc-100">Melhor: </strong>
            <span>{inline(cleaned)}</span>
          </div>
        );
      }
      const boldDensity = analyzeParagraphBoldDensity(block.content);
      const boldStyle: ParagraphBoldStyle = boldDensity.isHighDensity ? "paragraph-soft" : "paragraph";
      return (
        <p
          key={idx}
          data-bold-density={boldDensity.isHighDensity ? "high" : undefined}
          className={`text-lg leading-[1.68] text-zinc-900 dark:text-zinc-100 ${isStandaloneCode ? "[&_code]:bg-transparent [&_code]:p-0" : ""}`}
        >
          {inline(block.content, { boldStyle })}
        </p>
      );
    }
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

      return <BlogComparisonTable key={idx} rows={normalizedRows} hasSourceNote={presentation?.hasSourceNote} />;
    }
    case "table": {
      const headers = (block as unknown as { headers?: string[] }).headers || [];
      const rows = (block as unknown as { rows?: string[][] }).rows || [];
      if (!Array.isArray(rows) || rows.length === 0) {
        return null;
      }
      return (
        <div key={idx} className={`not-prose ${presentation?.hasSourceNote ? "mt-2 mb-0" : "my-2"} overflow-x-auto`}>
          <table className="w-full border-collapse border border-[#CBD5E1] bg-[#FFFFFF] text-left text-sm md:text-base leading-relaxed dark:border-zinc-700 dark:bg-zinc-950">
            {headers.length > 0 && (
              <thead className="bg-[#F8FAFC] text-[#0C2340] dark:bg-zinc-900 dark:text-zinc-100">
                <tr className="border-b-2 border-[#0C2340] dark:border-zinc-600">
                  {headers.map((h, hIdx) => (
                    <th key={hIdx} scope="col" className="border border-[#CBD5E1] py-3 px-3.5 font-bold tracking-wide dark:border-zinc-700">
                      {inline(h)}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="text-zinc-900 dark:text-zinc-100">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="align-top">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`border border-[#E2E8F0] py-3 px-3.5 dark:border-zinc-800 ${cIdx === 0 ? "font-semibold text-zinc-900 dark:text-zinc-100" : ""}`}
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
          model={presentation?.model}
          headingId={presentation?.headingId}
          articleSlug={presentation?.articleSlug}
          resource={presentation?.resource}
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
                {renderExampleParagraph(para, posts)}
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
            className="my-1 list-decimal list-outside space-y-2.5 pl-6 text-[17px] sm:text-lg leading-[1.68] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-700 dark:marker:text-zinc-300"
          >
            {block.items.map((item, lIdx) => (
              <li key={lIdx}>{inline(item)}</li>
            ))}
          </ol>
        );
      }
      if (presentation?.experiencePair === "before") {
        const cleaned = stripExperienceBeforePrefix(block.items[0]);
        return (
          <div
            key={idx}
            className="not-prose mt-3 mb-1 border-l-[3px] border-[#BA2221] pl-4 py-1.5 text-base sm:text-lg leading-[1.68] text-zinc-900 dark:border-red-400 dark:text-zinc-100"
          >
            <strong className="font-bold text-[#BA2221] dark:text-red-400">Fraca: </strong>
            <span>{inline(cleaned)}</span>
          </div>
        );
      }
      return (
        <ul
          key={idx}
          className="my-1 list-disc list-outside space-y-2.5 pl-6 text-[17px] sm:text-lg leading-[1.68] text-zinc-900 dark:text-zinc-100 marker:font-bold marker:text-zinc-700 dark:marker:text-zinc-300"
        >
          {block.items.map((item, lIdx) => (
            <li key={lIdx}>{inline(item)}</li>
          ))}
        </ul>
      );
    case "callout": {
      const { title, body, isWarning } = resolveCalloutContent(block);
      const titleId = `article-callout-title-${idx}`;
      return (
        <aside
          key={idx}
          className={`not-prose my-2 border-l-[3px] pl-4 py-1 text-base leading-[1.68] text-zinc-900 sm:text-lg dark:text-zinc-100 ${
            isWarning
              ? "border-[#C92A2A] dark:border-red-400"
              : "border-[#0C2340] dark:border-zinc-300"
          }`}
          aria-labelledby={titleId}
        >
          <div
            id={titleId}
            className={`mb-1.5 font-bold ${
              isWarning
                ? "text-[#C92A2A] dark:text-red-400"
                : "text-[#0C2340] dark:text-zinc-100"
            }`}
          >
            {inline(title)}
          </div>
          {body && <div>{inline(body)}</div>}
        </aside>
      );
    }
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
            className="mx-auto h-auto w-auto max-w-full rounded-lg object-contain"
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
          articleSlug={presentation?.articleSlug}
          headingId={presentation?.headingId}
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

function inspectCopyBlocks(blocks: EditorialBlock[], article?: BlogBlockRendererProps["article"]) {
  const modelsBySection = new Map<number, number[]>();
  const presentations = new Map<number, BlockPresentation>();
  const generatorLocations = new Map<GeneratorResource, number>();
  let section = -1;
  let sectionTitle = "";

  blocks.forEach((block, index) => {
    if (block.type === "heading" && block.level === 2) {
      section = index;
      sectionTitle = block.text;
    }
    if (block.type === "example_box") {
      const numbered = /^modelo\s+\d+\b/i.test(block.title.trim());
      const isResume = numbered
        ? /\bcurr[ií]culo\b/i.test(`${sectionTitle} ${article?.title ?? ""} ${block.title}`)
          && !/\b(?:mensagem|mensagens|whatsapp)\b/i.test(`${sectionTitle} ${block.title}`)
        : /\bmodelo\s+de\s+curr[ií]culo\b/i.test(block.title);
      presentations.set(index, { articleSlug: article?.slug, resource: isResume ? "resume" : "example" });
      if (isResume) generatorLocations.set("resume", index);
      if (numbered && section >= 0) {
        const models = modelsBySection.get(section) ?? [];
        models.push(index);
        modelsBySection.set(section, models);
      }
    }
    if (block.type === "whatsapp_message") {
      presentations.set(index, { articleSlug: article?.slug });
      if (!generatorLocations.has("whatsapp")) generatorLocations.set("whatsapp", index);
    }
  });

  for (const models of modelsBySection.values()) {
    if (models.length < 2) continue;
    models.forEach((index, position) => {
      const presentation = presentations.get(index);
      if (presentation) {
        presentation.model = { initiallyOpen: position === 0, compactAfter: position < models.length - 1 };
      }
    });
  }

  if (generatorLocations.size) {
    const text = JSON.stringify([blocks, article?.heroAnswer, article?.keyTakeaways, article?.faq]);
    for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      const resource = getGeneratorResource(match[1]);
      if (resource) generatorLocations.delete(resource);
    }
  }

  return { presentations, generatorLocations };
}

function isExperiencePair(before?: EditorialBlock, after?: EditorialBlock): boolean {
  return before?.type === "list"
    && !before.ordered
    && before.items.length === 1
    && /^(?:\*\*|__)?\s*em vez de escrever\s*:?\s*(?:\*\*|__)?\s*:?/i.test(before.items[0].trim())
    && after?.type === "paragraph"
    && /^(?:\*\*|__)?\s*escreva\s*:?\s*(?:\*\*|__)?\s*:?/i.test(after.content.trim());
}

function isTableSourceNoteText(trimmedText: string): boolean {
  if (!trimmedText) return false;
  if (/^\*?fonte\b/i.test(trimmedText)) return true;
  return (
    trimmedText.length <= 280 &&
    /\[[^\]]+\]\([^)]+\)/.test(trimmedText) &&
    /^\*?(?:as datas constam|os dados (?:constam|são|foram|vêm)|base legal\b|refer[eê]ncia(?:s)?\b|elabora[cç][aã]o\b|valores? (?:oficiais|constam|segundo|conforme))/i.test(
      trimmedText,
    )
  );
}

function isTableSourceNoteBlock(prevBlock: EditorialBlock | undefined, block: EditorialBlock | undefined): boolean {
  if (!prevBlock || !block) return false;
  if (prevBlock.type !== "table" && prevBlock.type !== "comparison_table") return false;
  if (block.type !== "paragraph") return false;
  return isTableSourceNoteText(block.content.trim());
}

function avoidTableSourceNoteIndex(blocks: readonly EditorialBlock[], index: number): number {
  if (index <= 0 || index >= blocks.length) return index;
  return isTableSourceNoteBlock(blocks[index - 1], blocks[index]) ? index + 1 : index;
}

export default function BlogBlockRenderer({
  blocks,
  posts,
  article,
  videoSlot,
  adSlot,
  renderAdSlot,
  contextualProfissaoSlot,
  contextualArticleSlot,
  contextualToolSlot,
}: BlogBlockRendererProps) {
  const videoIndex = videoSlot ? avoidTableSourceNoteIndex(blocks, findVideoInsertionIndex(blocks)) : -1;
  const contextualProfissaoIndex = contextualProfissaoSlot ? avoidTableSourceNoteIndex(blocks, findNthH2InsertionIndex(blocks, 1)) : -1;
  const contextualArticleIndex = contextualArticleSlot ? avoidTableSourceNoteIndex(blocks, findNthH2InsertionIndex(blocks, 2)) : -1;
  const contextualToolIndex = contextualToolSlot ? avoidTableSourceNoteIndex(blocks, findNthH2InsertionIndex(blocks, 4)) : -1;
  const adIndices: number[] = renderAdSlot
    ? Array.from(
        new Set(
          findAdInsertionIndices(blocks, {
            avoidIndices: [videoIndex, contextualProfissaoIndex, contextualArticleIndex, contextualToolIndex],
          }).map((idx) => avoidTableSourceNoteIndex(blocks, idx)),
        ),
      )
    : adSlot
      ? (() => {
          const single = avoidTableSourceNoteIndex(blocks, findAdInsertionIndex(blocks, { avoidIndex: videoIndex }));
          return single >= 0 ? [single] : [];
        })()
      : [];
  const adIndexToSlotNumber = new Map(adIndices.map((blockIdx, slotNumber) => [blockIdx, slotNumber]));
  const { presentations, generatorLocations } = inspectCopyBlocks(blocks, article);
  const generatorByIndex = new Map(Array.from(generatorLocations, ([resource, index]) => [index, COPY_GENERATORS[resource]]));

  return (
    <div className="flex flex-col gap-4 sm:gap-[18px] text-lg leading-[1.68] text-zinc-900 dark:text-zinc-100 w-full">
      {article && presentations.size > 0 && <EditorialCopyTracker key={article.slug} slug={article.slug} />}
      {blocks.map((block, idx) => {
        const nextBlock = blocks[idx + 1];
        const prevBlock = blocks[idx - 1];
        const matchingBox = nextBlock?.type === "paragraph" && presentations.get(idx + 2)?.model
          ? blocks[idx + 2]
          : nextBlock;
        const isDuplicateBoxHeading =
          block.type === "heading" &&
          block.level === 3 &&
          (matchingBox?.type === "example_box" || matchingBox?.type === "whatsapp_message") &&
          Boolean(matchingBox.title) &&
          normalizeHeadingForCompare(block.text) === normalizeHeadingForCompare(matchingBox.title!);
        if (isDuplicateBoxHeading && block.id) {
          const matchingPresentation = presentations.get(nextBlock === matchingBox ? idx + 1 : idx + 2);
          if (matchingPresentation) matchingPresentation.headingId = block.id;
        }
        const presentation = presentations.get(idx);
        const isPairBefore = isExperiencePair(block, nextBlock);
        const isPairAfter = isExperiencePair(prevBlock, block);

        const isTableSourceNote = isTableSourceNoteBlock(prevBlock, block);
        const nextIsTableSourceNote = isTableSourceNoteBlock(block, nextBlock);

        const resolvedPresentation: BlockPresentation | undefined = nextIsTableSourceNote
          ? { ...presentation, hasSourceNote: true }
          : presentation;

        const blockElement = isDuplicateBoxHeading || isPairAfter
          ? null
          : isPairBefore && block.type === "list" && nextBlock?.type === "paragraph"
            ? (
                <div
                  key={idx}
                  className="not-prose my-3 space-y-3 text-[15px] sm:text-base leading-relaxed"
                >
                  <div className="border-l-[3px] border-[#BA2221] bg-red-50/40 dark:bg-red-950/15 rounded-r-md pl-3.5 pr-3 py-2 dark:border-red-400">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                      <span aria-hidden="true" className="font-bold">✕</span>
                      <span>Fraca</span>
                    </div>
                    <div className="mt-0.5 text-zinc-800 dark:text-zinc-200">
                      {renderInlineContent(stripExperienceBeforePrefix(block.items[0]), undefined, posts)}
                    </div>
                  </div>
                  <div className="border-l-[3px] border-[#0A2540] bg-slate-50/70 dark:bg-zinc-900/50 rounded-r-md pl-3.5 pr-3 py-2 dark:border-zinc-300">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A2540] dark:text-zinc-200">
                      <span aria-hidden="true" className="font-bold">✓</span>
                      <span>Melhor</span>
                    </div>
                    <div className="mt-0.5 text-zinc-800 dark:text-zinc-200">
                      {renderInlineContent(stripExperienceAfterPrefix(nextBlock.content), undefined, posts)}
                    </div>
                  </div>
                </div>
              )
          : isTableSourceNote && block.type === "paragraph"
            ? (
                <p
                  key={idx}
                  className="not-prose -mt-2 mb-2 text-xs leading-snug text-zinc-500 dark:text-zinc-400 [&_a]:!text-zinc-600 dark:[&_a]:!text-zinc-300 [&_a]:!font-medium [&_a]:underline [&_a]:decoration-zinc-400/70 [&_a]:underline-offset-2 [&_a]:hover:!text-zinc-900 dark:[&_a]:hover:!text-zinc-100"
                >
                  {renderInlineContent(sanitizeTableSourceNote(block.content), undefined, posts)}
                </p>
              )
            : renderEditorialBlock(block, idx, posts, resolvedPresentation);
        const generator = generatorByIndex.get(idx);
        const isVideo = idx === videoIndex && videoSlot;
        const adSlotNumber = adIndexToSlotNumber.get(idx);
        const resolvedAdElement =
          adSlotNumber !== undefined
            ? (renderAdSlot ? renderAdSlot(adSlotNumber) : adSlot)
            : null;
        const isAd = Boolean(resolvedAdElement);
        const isContextualProfissao = idx === contextualProfissaoIndex && contextualProfissaoSlot;
        const isContextualArticle = idx === contextualArticleIndex && contextualArticleSlot;
        const isContextualTool = idx === contextualToolIndex && contextualToolSlot;

        if (isVideo || isAd || isContextualProfissao || isContextualArticle || isContextualTool || generator) {
          return (
            <Fragment key={`block-group-${idx}`}>
              {isVideo && (
                <div key="injected-applin-le-video" className="my-8 not-prose empty:hidden">
                  {videoSlot}
                </div>
              )}
              {isAd && (
                <div key={`injected-in-article-ad-${adSlotNumber}`} className="my-6 not-prose empty:hidden">
                  {resolvedAdElement}
                </div>
              )}
              {isContextualProfissao && (
                <div key="injected-contextual-profissao" className="not-prose">
                  {contextualProfissaoSlot}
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
              {generator && (
                <p className="mt-0! mb-6!">
                  <BlogInlineLink href={generator.href}>{generator.label}</BlogInlineLink>
                </p>
              )}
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
    </div>
  );
}
