import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  escapeHtml,
} from "../masterLayout";
import { DEFAULT_BRAND_NAME, DEFAULT_WEBSITE_URL } from "../constants";

export interface MagicLinkEmailInput {
  name?: string | null;
  magicLinkUrl: string;
}

export const MAGIC_LINK_EMAIL_SUBJECT = "Seu link seguro de acesso ao Applin (sem senha)";

export function buildMagicLinkEmailHtml(input: MagicLinkEmailInput): string {
  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${escapeHtml(firstName)}!` : "Olá!";

  const bodyContent = `
    <h2 style="font-size: 20px; font-weight: 700; color: #112640; margin: 0 0 16px 0; line-height: 1.3;">
      ${greeting}
    </h2>

    <p style="font-size: 15px; color: #334155; margin: 0 0 16px 0; line-height: 1.6;">
      Você solicitou acesso à sua conta no <strong>${DEFAULT_BRAND_NAME}</strong>. Para entrar com segurança e sem precisar memorizar senhas complicadas, toque no botão abaixo:
    </p>

    <div style="margin: 28px 0 24px 0; text-align: center;">
      ${buildBrandedCta(input.magicLinkUrl, "🔐 Entrar no Applin sem senha")}
    </div>

    <p style="font-size: 13px; color: #64748b; line-height: 1.6; margin: 0 0 16px 0;">
      Se o botão acima não funcionar, você também pode copiar e colar o seguinte endereço no seu navegador:<br>
      <a href="${input.magicLinkUrl}" style="color: #2563eb; word-break: break-all;">
        ${input.magicLinkUrl}
      </a>
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 16px 20px; margin: 24px 0;">
      <p style="font-size: 13px; color: #475569; margin: 0; line-height: 1.5;">
        ⏱ <strong>Validade:</strong> Este link é válido por <strong>15 minutos</strong> e só pode ser utilizado uma vez.<br>
        Caso você não tenha solicitado este acesso, pode desconsiderar esta mensagem com tranquilidade.
      </p>
    </div>
  `;

  return buildMasterLayoutHtml({
    preheader: "Toque para acessar sua conta gratuita no Applin com segurança.",
    bodyContent,
    footerExplanation: `Você recebeu este e-mail porque solicitou acesso com link seguro no portal ${DEFAULT_BRAND_NAME}.`,
    layoutMode: "BRANDED_TRANSACTIONAL",
  });
}

export function buildMagicLinkEmailText(input: MagicLinkEmailInput): string {
  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${firstName}!` : "Olá!";

  return `${greeting}

Você solicitou acesso à sua conta no ${DEFAULT_BRAND_NAME}.
Para entrar com segurança sem senha, acesse o link abaixo:

${input.magicLinkUrl}

Este link é válido por 15 minutos e só pode ser utilizado uma única vez.
Se você não solicitou este acesso, ignore esta mensagem com tranquilidade.

Atenciosamente,
Equipe Editorial Applin
${DEFAULT_WEBSITE_URL}
`;
}
