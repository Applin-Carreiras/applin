import crypto from "node:crypto";
import { isSesConfigured, sendMail } from "@/lib/mail/sesClient";
import {
  buildMagicLinkEmailHtml,
  buildMagicLinkEmailText,
  MAGIC_LINK_EMAIL_SUBJECT,
} from "@/lib/mail/templates/magicLink";
import { DEFAULT_WEBSITE_URL } from "@/lib/mail/constants";

const MAGIC_LINK_SECRET =
  process.env.AUTH_SECRET ||
  process.env.REVALIDATION_SECRET ||
  "applin-magic-link-salt-2026-production-guard";

export interface MagicLinkPayload {
  email: string;
  name?: string;
  state?: string;
  city?: string;
  exp: number; // Unix timestamp em ms
}

/**
 * Gera um token assinado criptograficamente com HMAC SHA256 válido por 15 minutos.
 */
export function createMagicLinkToken(
  email: string,
  name?: string,
  state?: string,
  city?: string
): string {
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name?.trim() || cleanEmail.split("@")[0];
  const exp = Date.now() + 15 * 60 * 1000; // 15 minutos

  const payload: MagicLinkPayload = {
    email: cleanEmail,
    name: cleanName,
    state: state?.trim() || undefined,
    city: city?.trim() || undefined,
    exp,
  };

  const payloadStr = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const signature = crypto
    .createHmac("sha256", MAGIC_LINK_SECRET)
    .update(payloadStr)
    .digest("base64url");

  return `${payloadStr}.${signature}`;
}

/**
 * Valida a integridade da assinatura criptográfica e a expiração do token de Magic Link.
 */
export function verifyMagicLinkToken(token: string): {
  email: string;
  name: string;
  state?: string;
  city?: string;
} | null {
  if (!token || typeof token !== "string" || !token.includes(".")) {
    return null;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return null;
  }

  const [payloadStr, signature] = parts;
  if (!payloadStr || !signature) {
    return null;
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", MAGIC_LINK_SECRET)
      .update(payloadStr)
      .digest("base64url");

    if (signature.length !== expectedSignature.length) {
      return null;
    }

    const isMatch = crypto.timingSafeEqual(
      Buffer.from(signature),
      Buffer.from(expectedSignature)
    );
    if (!isMatch) {
      return null;
    }

    const rawPayload = Buffer.from(payloadStr, "base64url").toString("utf-8");
    const payload = JSON.parse(rawPayload) as MagicLinkPayload;

    if (!payload.email || typeof payload.email !== "string" || !payload.exp) {
      return null;
    }

    if (Date.now() > payload.exp) {
      return null; // Link expirado
    }

    return {
      email: payload.email,
      name: payload.name || payload.email.split("@")[0],
      state: payload.state,
      city: payload.city,
    };
  } catch {
    return null;
  }
}

export interface DispatchMagicLinkInput {
  email: string;
  name?: string;
  state?: string;
  city?: string;
  origin?: string;
  redirectUrl?: string;
}

export interface DispatchMagicLinkResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

/**
 * Gera o token e despacha o e-mail transacional via Amazon SES.
 * O acesso só é liberado para quem abrir o link real enviado para a caixa postal.
 */
export async function dispatchMagicLinkEmail(
  input: DispatchMagicLinkInput
): Promise<DispatchMagicLinkResult> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return { success: false, error: "Por favor, digite um e-mail válido." };
  }

  const token = createMagicLinkToken(cleanEmail, input.name, input.state, input.city);
  const baseUrl = input.origin?.trim() || process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_WEBSITE_URL;
  const redirectParam = input.redirectUrl ? `&redirect=${encodeURIComponent(input.redirectUrl)}` : "";
  const magicLinkUrl = `${baseUrl.replace(/\/$/, "")}/auth/confirm?token=${encodeURIComponent(token)}${redirectParam}`;

  if (!isSesConfigured()) {
    console.error(`[MagicLink] Tentativa de envio para ${cleanEmail}, porém Amazon SES não está configurado.`);
    return {
      success: false,
      error: "Serviço de envio de e-mails temporariamente indisponível no servidor.",
    };
  }

  const html = buildMagicLinkEmailHtml({
    name: input.name,
    magicLinkUrl,
  });

  const text = buildMagicLinkEmailText({
    name: input.name,
    magicLinkUrl,
  });

  const sesResult = await sendMail({
    to: cleanEmail,
    subject: MAGIC_LINK_EMAIL_SUBJECT,
    html,
    text,
  });

  if (!sesResult.success) {
    return {
      success: false,
      error: sesResult.error || "Não foi possível enviar o e-mail no momento.",
    };
  }

  return {
    success: true,
    messageId: sesResult.messageId,
  };
}
