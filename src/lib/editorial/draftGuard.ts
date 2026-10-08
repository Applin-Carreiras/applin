import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export const DRAFT_SESSION_COOKIE_NAME = "applin_draft_session";

/**
 * Retorna a chave secreta configurada no ambiente.
 */
export function getDraftsSecret(): string {
  const secret =
    process.env.EDITORIAL_DRAFTS_SECRET ||
    process.env.APPLIN_PROJECT_API_KEY ||
    "applin_drafts_preview_gate";
  return secret.trim();
}

/**
 * Gera a assinatura SHA-256 esperada para o cookie de sessão com base no segredo atual.
 * Utiliza crypto.subtle para compatibilidade universal (Node.js e Edge Runtime).
 */
export async function computeSessionSignature(
  secret: string = getDraftsSecret()
): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`applin_draft_session_v1:${secret}`);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Compara duas strings em tempo constante para mitigar timing attacks.
 */
export function safeEqual(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) {
    result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return result === 0;
}

export type SearchParamsInput =
  | { [key: string]: string | string[] | undefined }
  | Promise<{ [key: string]: string | string[] | undefined }>
  | undefined;

/**
 * Verifica se a requisição possui permissão (via cookie válido ou chave no searchParams).
 */
export async function hasDraftAccess(
  searchParams?: SearchParamsInput
): Promise<boolean> {
  const secret = getDraftsSecret();
  const expectedSignature = await computeSessionSignature(secret);

  // 1. Verifica cookie de sessão
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(DRAFT_SESSION_COOKIE_NAME)?.value;
    if (sessionCookie && safeEqual(sessionCookie, expectedSignature)) {
      return true;
    }
  } catch {
    // Caso invocado em contexto onde cookies() não está disponível
  }

  // 2. Verifica se a chave foi passada via query string
  if (searchParams) {
    const resolvedParams = await searchParams;

    const candidate =
      resolvedParams?.key ||
      resolvedParams?.token ||
      resolvedParams?.draft_key ||
      resolvedParams?.secret;

    const candidateStr = Array.isArray(candidate) ? candidate[0] : candidate;

    if (candidateStr && safeEqual(candidateStr.trim(), secret)) {
      return true;
    }
  }

  return false;
}

/**
 * Exige autorização estrita. Se não autorizado, interrompe a execução com notFound() (HTTP 404).
 */
export async function assertDraftAccess(
  searchParams?: SearchParamsInput
): Promise<void> {
  const isAuthorized = await hasDraftAccess(searchParams);
  if (!isAuthorized) {
    notFound();
  }
}

/**
 * Revoga a sessão de rascunhos removendo o cookie.
 */
export async function revokeDraftAccess(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(DRAFT_SESSION_COOKIE_NAME);
}
