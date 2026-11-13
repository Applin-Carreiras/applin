import crypto from "node:crypto";
import { isSesConfigured, sendMail } from "@/lib/mail/sesClient";
import {
  buildMagicLinkEmailHtml,
  buildMagicLinkEmailText,
  getMagicLinkEmailSubject,
} from "@/lib/mail/templates/magicLink";
import { DEFAULT_WEBSITE_URL } from "@/lib/mail/constants";
import {
  isDynamoConfigured,
  saveUserToDynamo,
  getUserFromDynamo,
} from "@/lib/db/dynamo";
import {
  saveOtpToDynamo,
  getOtpFromDynamo,
  updateOtpAttemptsInDynamo,
  deleteOtpFromDynamo,
  type DynamoOtpRecord,
} from "@/lib/db/dynamoOtp";
import { createMagicLinkToken } from "@/lib/auth/magicLink";
import type { UserProfile } from "@/lib/auth/authStore";

const OTP_SECRET =
  process.env.AUTH_SECRET ||
  process.env.REVALIDATION_SECRET ||
  "applin-otp-salt-2026-production-guard";

// Fallback em memória para ambiente de testes e desenvolvimento local sem AWS
const inMemoryOtpStore = new Map<string, DynamoOtpRecord>();

/**
 * Gera um código numérico de 6 dígitos criptograficamente seguro (100000 a 999999).
 */
export function generateOtpCode(): string {
  const number = crypto.randomInt(100000, 1000000);
  return number.toString();
}

/**
 * Gera o hash HMAC-SHA256 do código para não persistir o código cru em banco de dados.
 */
export function hashOtpCode(code: string): string {
  return crypto.createHmac("sha256", OTP_SECRET).update(code.trim()).digest("hex");
}

export interface SaveOtpInput {
  email: string;
  code: string;
  name?: string;
  state?: string;
  city?: string;
  ttlMinutes?: number;
}

/**
 * Salva o registro de OTP ativo no DynamoDB (ou no store em memória em ambiente offline).
 */
export async function saveOtp(input: SaveOtpInput): Promise<boolean> {
  const cleanEmail = input.email.trim().toLowerCase();
  const codeHash = hashOtpCode(input.code);
  const ttlMinutes = input.ttlMinutes || 15;
  const now = Date.now();
  const expiresAt = now + ttlMinutes * 60 * 1000;
  const ttl = Math.floor(expiresAt / 1000);

  const recordData = {
    codeHash,
    email: cleanEmail,
    name: input.name?.trim() || undefined,
    state: input.state?.trim() || undefined,
    city: input.city?.trim() || undefined,
    attempts: 0,
    createdAt: new Date(now).toISOString(),
    expiresAt,
    ttl,
  };

  if (isDynamoConfigured()) {
    return await saveOtpToDynamo(recordData);
  }

  // Fallback em memória
  inMemoryOtpStore.set(cleanEmail, {
    PK: `OTP#${cleanEmail}`,
    SK: "CURRENT",
    ...recordData,
  });
  return true;
}

export interface VerifyOtpResult {
  success: boolean;
  error?: string;
  user?: UserProfile;
}

/**
 * Valida o código OTP de 6 dígitos informado pelo usuário.
 * Aplica proteção contra força bruta (máx 5 tentativas) e expiração de 15 minutos.
 */
export async function verifyOtp(
  email: string,
  inputCode: string
): Promise<VerifyOtpResult> {
  const cleanEmail = email.trim().toLowerCase();
  const cleanCode = inputCode.trim().replace(/\D/g, "");

  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { success: false, error: "E-mail inválido." };
  }

  if (cleanCode.length !== 6) {
    return { success: false, error: "O código deve conter exatamente 6 dígitos numéricos." };
  }

  let record: DynamoOtpRecord | null = null;

  if (isDynamoConfigured()) {
    record = await getOtpFromDynamo(cleanEmail);
  } else {
    record = inMemoryOtpStore.get(cleanEmail) || null;
  }

  if (!record) {
    return {
      success: false,
      error: "Código não encontrado ou já utilizado. Por favor, solicite um novo código.",
    };
  }

  // Verifica expiração
  if (Date.now() > record.expiresAt) {
    if (isDynamoConfigured()) {
      await deleteOtpFromDynamo(cleanEmail);
    } else {
      inMemoryOtpStore.delete(cleanEmail);
    }
    return {
      success: false,
      error: "Este código expirou (limite de 15 minutos). Por favor, solicite um novo código.",
    };
  }

  // Proteção contra brute force (máximo 5 tentativas)
  if (record.attempts >= 5) {
    if (isDynamoConfigured()) {
      await deleteOtpFromDynamo(cleanEmail);
    } else {
      inMemoryOtpStore.delete(cleanEmail);
    }
    return {
      success: false,
      error: "Limite de tentativas excedido por segurança. Solicite um novo código.",
    };
  }

  const expectedHash = record.codeHash;
  const actualHash = hashOtpCode(cleanCode);

  const isMatch =
    expectedHash.length === actualHash.length &&
    crypto.timingSafeEqual(Buffer.from(expectedHash), Buffer.from(actualHash));

  if (!isMatch) {
    const nextAttempts = record.attempts + 1;
    if (isDynamoConfigured()) {
      await updateOtpAttemptsInDynamo(cleanEmail, nextAttempts);
    } else {
      record.attempts = nextAttempts;
      inMemoryOtpStore.set(cleanEmail, record);
    }
    const remaining = 5 - nextAttempts;
    return {
      success: false,
      error: `Código incorreto. Você ainda tem ${remaining} tentativa${remaining === 1 ? "" : "s"}.`,
    };
  }

  // Código validado com sucesso! Invalida o OTP para prevenir reuso
  if (isDynamoConfigured()) {
    await deleteOtpFromDynamo(cleanEmail);
  } else {
    inMemoryOtpStore.delete(cleanEmail);
  }

  const safeEmailKey = cleanEmail.replace(/[^a-zA-Z0-9]/g, "_");
  const userId = `email-${safeEmailKey}`;

  let existing = null;
  if (isDynamoConfigured()) {
    existing = await getUserFromDynamo(userId);
  }

  const userName = record.name || existing?.name || cleanEmail.split("@")[0];
  const userState = record.state || existing?.state;
  const userCity = record.city || existing?.city;

  const userProfile: UserProfile = {
    id: userId,
    name: userName,
    email: cleanEmail,
    state: userState,
    city: userCity,
    avatarUrl: existing?.avatarUrl,
    provider: "email",
  };

  // Salva ou atualiza os dados do usuário no DynamoDB
  await saveUserToDynamo({
    id: userProfile.id,
    name: userProfile.name,
    email: userProfile.email,
    state: userProfile.state,
    city: userProfile.city,
    avatarUrl: userProfile.avatarUrl,
    provider: "email",
  }).catch((err) => {
    console.warn("[otp/verify] Aviso ao atualizar dados do usuário no DynamoDB:", err);
  });

  return {
    success: true,
    user: userProfile,
  };
}

export interface DispatchOtpInput {
  email: string;
  name?: string;
  state?: string;
  city?: string;
  origin?: string;
  redirectUrl?: string;
}

export interface DispatchOtpResult {
  success: boolean;
  code?: string;
  messageId?: string;
  error?: string;
}

/**
 * Esteira completa de autenticação:
 * 1. Gera o código OTP de 6 dígitos;
 * 2. Salva o registro seguro no DynamoDB;
 * 3. Gera o token assinado de Magic Link com suporte a estado e cidade;
 * 4. Despacha o e-mail transacional dual-mode (Código em destaque + Botão de 1 clique) via Amazon SES.
 */
export async function dispatchOtpAndMagicLink(
  input: DispatchOtpInput
): Promise<DispatchOtpResult> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@") || !cleanEmail.includes(".")) {
    return { success: false, error: "Por favor, digite um e-mail válido." };
  }

  const code = generateOtpCode();

  // Salva o registro de OTP
  await saveOtp({
    email: cleanEmail,
    code,
    name: input.name,
    state: input.state,
    city: input.city,
    ttlMinutes: 15,
  });

  // Gera o token de Magic Link
  const magicLinkToken = createMagicLinkToken(cleanEmail, input.name, input.state, input.city);
  const baseUrl = input.origin?.trim() || process.env.NEXT_PUBLIC_SITE_URL || DEFAULT_WEBSITE_URL;
  const redirectParam = input.redirectUrl
    ? `&redirect=${encodeURIComponent(input.redirectUrl)}`
    : "";
  const magicLinkUrl = `${baseUrl.replace(/\/$/, "")}/auth/confirm?token=${encodeURIComponent(magicLinkToken)}${redirectParam}`;

  if (!isSesConfigured()) {
    console.error(
      `[OTP] Tentativa de envio para ${cleanEmail}, porém Amazon SES não está configurado.`
    );
    return {
      success: false,
      error: "Serviço de envio de e-mails temporariamente indisponível no servidor.",
    };
  }

  const html = buildMagicLinkEmailHtml({
    name: input.name,
    code,
    magicLinkUrl,
  });

  const text = buildMagicLinkEmailText({
    name: input.name,
    code,
    magicLinkUrl,
  });

  const subject = getMagicLinkEmailSubject(code);

  const sesResult = await sendMail({
    to: cleanEmail,
    subject,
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
