/**
 * Tipagens e utilitários para moderação e estruturação de comentários no Applin.
 * Garante conformidade com diretrizes E-E-A-T do Google e proteção anti-spam.
 */

export interface ArticleComment {
  id: string;
  articleSlug: string;
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
  createdAt: string; // ISO 8601
  status: "approved" | "pending" | "rejected";
  upvoteCount?: number;
  isEditorial?: boolean;
}

export interface NewCommentInput {
  articleSlug: string;
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
}

const FORBIDDEN_WORDS = [
  "viagra",
  "cassino",
  "bet365",
  "blaze",
  "apostas",
  "cripto",
  "bitcoin",
  "forex",
  "empréstimo fácil",
  "hackear",
  "spyware",
  "whatsapp clonado",
];

/**
 * Sanitiza o texto do comentário removendo injeções de script/HTML e truncando.
 */
export function sanitizeCommentText(raw: string): string {
  if (!raw) return "";
  return raw
    .replace(/<[^>]*>?/gm, "") // remove tags HTML
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 800);
}

/**
 * Sanitiza o nome do autor do comentário.
 */
export function sanitizeAuthorName(raw: string): string {
  if (!raw) return "Leitor";
  return raw
    .replace(/<[^>]*>?/gm, "")
    .replace(/[<>]/g, "")
    .trim()
    .slice(0, 60);
}

/**
 * Validador anti-spam para comentários de leitores.
 */
export function validateCommentSubmission(input: {
  authorName: string;
  text: string;
  articleSlug: string;
}): { valid: boolean; error?: string } {
  const sanitizedAuthor = sanitizeAuthorName(input.authorName);
  const sanitizedText = sanitizeCommentText(input.text);

  if (!input.articleSlug || input.articleSlug.trim().length === 0) {
    return { valid: false, error: "Artigo inválido ou não informado." };
  }

  if (sanitizedAuthor.length < 2) {
    return { valid: false, error: "O nome deve ter pelo menos 2 caracteres." };
  }

  if (sanitizedText.length < 5) {
    return { valid: false, error: "O comentário deve ter pelo menos 5 caracteres." };
  }

  const lower = sanitizedText.toLowerCase();

  // Verifica palavras estritamente proibidas
  for (const word of FORBIDDEN_WORDS) {
    if (lower.includes(word)) {
      return { valid: false, error: "O comentário contém termos não permitidos." };
    }
  }

  // Verifica excesso de links (máximo 1 link permitido para evitar link farms)
  const urlMatches = sanitizedText.match(/https?:\/\/[^\s]+/gi) || [];
  if (urlMatches.length > 1) {
    return { valid: false, error: "Não são permitidos múltiplos links no comentário." };
  }

  return { valid: true };
}
