import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  escapeHtml,
} from "../masterLayout";
import { DEFAULT_BRAND_NAME, DEFAULT_WEBSITE_URL } from "../constants";

export interface MagicLinkEmailInput {
  name?: string | null;
  magicLinkUrl: string;
  code?: string;
}

export const MAGIC_LINK_EMAIL_SUBJECT = "Seu link seguro de acesso ao Applin Carreiras (sem senha)";

export function getMagicLinkEmailSubject(code?: string): string {
  if (code) {
    return `${code} é o seu código de acesso ao Applin Carreiras`;
  }
  return MAGIC_LINK_EMAIL_SUBJECT;
}

export function buildMagicLinkEmailHtml(input: MagicLinkEmailInput): string {
  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${escapeHtml(firstName)}!` : "Olá!";

  const codeBox = input.code
    ? `
    <div style="background-color: #f8fafc; border: 2px dashed #94a3b8; border-radius: 12px; padding: 20px 16px; margin: 24px 0; text-align: center;">
      <p style="font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #475569; margin: 0 0 8px 0;">
        Seu código de acesso:
      </p>
      <div style="font-family: ui-monospace, Menlo, Monaco, 'Courier New', monospace; font-size: 34px; font-weight: 800; letter-spacing: 0.22em; color: #0f172a; margin: 0; padding: 4px 0;">
        ${escapeHtml(input.code)}
      </div>
      <p style="font-size: 13px; color: #64748b; margin: 8px 0 0 0;">
        Digite este código na página aberta do Applin Carreiras ou clique no botão direto abaixo:
      </p>
    </div>
    `
    : "";

  const bodyContent = `
    <h2 style="font-size: 20px; font-weight: 700; color: #112640; margin: 0 0 16px 0; line-height: 1.3;">
      ${greeting}
    </h2>

    <p style="font-size: 15px; color: #334155; margin: 0 0 16px 0; line-height: 1.6;">
      Você solicitou acesso à sua conta no <strong>${DEFAULT_BRAND_NAME}</strong>. Para entrar com segurança e sem precisar memorizar senhas complicadas, use o código ou o botão abaixo:
    </p>

    ${codeBox}

    <div style="margin: 28px 0 24px 0; text-align: center;">
      ${buildBrandedCta(input.magicLinkUrl, "🔐 Entrar no Applin Carreiras com 1 clique")}
    </div>

    <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0 0 16px 0;">
      Se o botão acima não funcionar, você também pode copiar e colar o seguinte endereço no seu navegador:<br>
      <a href="${input.magicLinkUrl}" style="color: #2563eb; word-break: break-all;">
        ${input.magicLinkUrl}
      </a>
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
      <p style="font-size: 13px; color: #475569; margin: 0; line-height: 1.5;">
        ⏱ <strong>Validade:</strong> Este código e link são válidos por <strong>15 minutos</strong> e só podem ser utilizados uma vez.<br>
        Caso você não tenha solicitado este acesso, pode desconsiderar esta mensagem com tranquilidade.
      </p>
    </div>
  `;

  return buildMasterLayoutHtml({
    preheader: input.code
      ? `Seu código de acesso é ${input.code}. Toque para entrar no Applin Carreiras.`
      : "Toque para acessar sua conta gratuita no Applin Carreiras com segurança.",
    bodyContent,
    footerExplanation: `Você recebeu este e-mail porque solicitou acesso com link seguro no portal ${DEFAULT_BRAND_NAME}.`,
    layoutMode: "BRANDED_TRANSACTIONAL",
  });
}

export function buildMagicLinkEmailText(input: MagicLinkEmailInput): string {
  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${firstName}!` : "Olá!";
  const codeSection = input.code
    ? `\nSeu código de acesso é: ${input.code}\n(Digite na página do portal ou acesse o link abaixo)\n`
    : "";

  return `${greeting}

Você solicitou acesso à sua conta no ${DEFAULT_BRAND_NAME}.
${codeSection}
Para entrar com segurança sem senha, acesse o link abaixo:

${input.magicLinkUrl}

Este link e código são válidos por 15 minutos e só podem ser utilizados uma única vez.
Se você não solicitou este acesso, ignore esta mensagem com tranquilidade.

Atenciosamente,
Equipe Editorial Applin Carreiras
${DEFAULT_WEBSITE_URL}
`;
}
