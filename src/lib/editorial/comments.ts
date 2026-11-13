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

export interface CommentValidationInput {
  authorName: string;
  authorEmail?: string;
  authorId?: string;
  text: string;
  articleSlug: string;
}

/**
 * Expressões regulares para detecção de dados sensíveis (LGPD / PII).
 * Impede que candidatos exponham CPF ou telefone em fórum público.
 */
const CPF_REGEX = /\b\d{3}\.?\d{3}\.?\d{3}[-\s]?\d{2}\b/;
const PHONE_REGEX = /(?:\+?55\s?)?(?:\(?([1-9]{2})\)?\s?)(?:9\s?[1-9]\d{3}|[2-8]\d{3})[-\s]?\d{4}\b/;

/**
 * Expressões regulares para detecção e bloqueio estrito de links externos e encurtadores.
 */
const LINK_PATTERNS = [
  /https?:\/\/[^\s]+/i,
  /\bwww\.[a-z0-9-]+\.[a-z]{2,}/i,
  /\b(bit\.ly|t\.me|wa\.me|tinyurl\.com|cutt\.ly|linktr\.ee)\/[^\s]+/i,
  /\b[a-z0-9-]+\.(com|com\.br|net|org|xyz|io|site|online)\/[^\s]*/i,
];

/**
 * Padrões proibidos de apostas, cassinos, fraudes financeiras e leetspeak.
 */
const FORBIDDEN_PATTERNS = [
  /\b(viagra|cialis)\b/i,
  /\b(bet365|blaze|betfair|betano|sportingbet|pixbet|kto|estrelabet|1xbet)\b/i,
  /\b(tigrinho|jogo do tigre|fortune tiger|fortune ox|fortune mouse)\b/i,
  /\b(cassino|casino|roleta|caça-níquel|slots?|apostas? online)\b/i,
  /\b(cripto|bitcoin|forex|lucro garantido|renda extra fácil|renda passiva garantida)\b/i,
  /\b(hackear|spyware|whatsapp clonado|clonar whatsapp|clonar celular)\b/i,
  /c[\s._-]*a[\s._-]*s[\s._-]*s[\s._-]*i[\s._-]*n[\s._-]*o/i,
  /t[\s._-]*i[\s._-]*g[\s._-]*r[\s._-]*i[\s._-]*n[\s._-]*h[\s._-]*o/i,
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
 * Validador rigoroso e instantâneo para comentários de leitores.
 * Garante:
 * 1. Autenticação obrigatória (leitor precisa estar conectado)
 * 2. Proteção LGPD contra vazamento de CPF ou telefone
 * 3. Zero links externos (blindagem anti-link farming)
 * 4. Bloqueio determinístico de spam, apostas e leetspeak
 * 5. Qualidade mínima textual e anti-flood
 */
export function validateCommentSubmission(
  input: CommentValidationInput
): { valid: boolean; error?: string } {
  const sanitizedAuthor = sanitizeAuthorName(input.authorName);
  const sanitizedText = sanitizeCommentText(input.text);

  if (!input.articleSlug || input.articleSlug.trim().length === 0) {
    return { valid: false, error: "Artigo inválido ou não informado." };
  }

  // 1. Exige autenticação
  const email = (input.authorEmail || "").trim();
  const authorId = (input.authorId || "").trim();
  if (!email && !authorId) {
    return {
      valid: false,
      error: "É necessário acessar sua conta para publicar um comentário no Applin.",
    };
  }

  if (sanitizedAuthor.length < 2) {
    return { valid: false, error: "O nome deve ter pelo menos 2 caracteres." };
  }

  // 2. Comprimento e relevância mínima
  if (sanitizedText.length < 15) {
    return {
      valid: false,
      error: "O comentário deve ter pelo menos 15 caracteres para contextualizar sua dúvida.",
    };
  }

  // 3. Anti-Flood: Repetição exagerada de caracteres (ex: 'aaaaaaa', 'kkkkkkk')
  if (/(.)\1{5,}/.test(sanitizedText)) {
    return {
      valid: false,
      error: "O comentário contém repetições excessivas de caracteres.",
    };
  }

  // 4. Proteção LGPD / PII: Detecção de CPF
  if (CPF_REGEX.test(sanitizedText)) {
    return {
      valid: false,
      error: "Por segurança e privacidade (LGPD), não é permitido divulgar CPF nos comentários.",
    };
  }

  // 5. Proteção LGPD / PII: Detecção de número de telefone / WhatsApp
  if (PHONE_REGEX.test(sanitizedText)) {
    return {
      valid: false,
      error: "Por motivos de segurança, não divulgue números de telefone ou WhatsApp nos comentários.",
    };
  }

  // 6. Zero Links Externos: Bloqueio estrito de URLs e encurtadores
  for (const pattern of LINK_PATTERNS) {
    if (pattern.test(sanitizedText)) {
      return {
        valid: false,
        error: "Por segurança, links ou endereços de sites externos não são permitidos nos comentários.",
      };
    }
  }

  // 7. Termos proibidos: Apostas, cassinos, fraudes, pornografia, leetspeak
  for (const pattern of FORBIDDEN_PATTERNS) {
    if (pattern.test(sanitizedText)) {
      return {
        valid: false,
        error: "O comentário contém termos promocionais ou não permitidos pelas diretrizes editoriais.",
      };
    }
  }

  return { valid: true };
}
