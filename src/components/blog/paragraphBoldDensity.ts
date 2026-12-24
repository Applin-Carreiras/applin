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
