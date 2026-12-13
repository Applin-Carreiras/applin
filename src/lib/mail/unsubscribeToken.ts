import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Resolve o segredo compartilhado entre `applin` e `applin-editorial`
 * para assinar/validar links de descadastro em 1 clique (RFC 8058).
 */
export function getUnsubscribeSecret(): string {
  return (
    process.env.NEWSLETTER_UNSUBSCRIBE_SECRET?.trim() ||
    process.env.REVALIDATION_SECRET?.trim() ||
    ""
  );
}

/**
 * Gera token HMAC-SHA256 determinístico (hex) para um e-mail normalizado.
 */
export function signUnsubscribeToken(email: string, secret: string): string {
  const cleanEmail = email.trim().toLowerCase();
  return createHmac("sha256", secret)
    .update(`applin-unsubscribe:${cleanEmail}`)
    .digest("hex");
}

/**
 * Valida token HMAC-SHA256 em tempo constante (proteção contra timing attacks).
 */
export function verifyUnsubscribeToken(
  email: string,
  token: string,
  secret: string,
): boolean {
  if (!email || !token || !secret) return false;
  const expected = signUnsubscribeToken(email, secret);
  const bufExpected = Buffer.from(expected, "utf8");
  const bufProvided = Buffer.from(token.trim().toLowerCase(), "utf8");
  if (bufExpected.length !== bufProvided.length) return false;
  return timingSafeEqual(bufExpected, bufProvided);
}
