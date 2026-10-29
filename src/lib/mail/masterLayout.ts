import {
  DEFAULT_BRAND_NAME,
  DEFAULT_LOGO_URL,
  DEFAULT_REPLY_TO,
  DEFAULT_WEBSITE_URL,
} from "./constants";

export type EmailLayoutMode = "PERSONAL_PLAIN" | "BRANDED_TRANSACTIONAL";

export interface MasterLayoutInput {
  preheader?: string;
  bodyContent: string;
  footerExplanation: string;
  layoutMode: EmailLayoutMode;
  unsubscribeUrl?: string;
}

const FONT_STACK =
  "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const COLOR_TEXT = "#112640";
const COLOR_TEXT_SECONDARY = "#51657e";
const COLOR_MUTED = "#718096";
const COLOR_BORDER = "#edf2f7";
const COLOR_FOOTER = "#a0aec0";
const COLOR_BRAND = "#d99a00";
const COLOR_BRAND_DARK = "#b77900";

export function escapeHtml(text: string): string {
  if (!text) return "";
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function buildBrandedCta(url: string, text: string): string {
  return `
    <a href="${url}" style="display: inline-block; padding: 12px 24px; background-color: ${COLOR_BRAND}; color: #ffffff; text-decoration: none; border-radius: 6px; font-weight: 600; font-size: 14px; margin: 4px; border: 1px solid ${COLOR_BRAND_DARK};">
      ${text}
    </a>
  `;
}

export function buildMasterLayoutHtml(input: MasterLayoutInput): string {
  const { layoutMode, preheader, bodyContent, footerExplanation, unsubscribeUrl } = input;

  const preheaderBlock = preheader
    ? `<span style="display:none;max-height:0;overflow:hidden;mso-hide:all;">${escapeHtml(preheader)}&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;&nbsp;&zwnj;</span>`
    : "";

  const unsubscribeLink = unsubscribeUrl
    ? `<a href="${unsubscribeUrl}" style="color: ${COLOR_FOOTER}; text-decoration: underline;">Cancelar inscrição</a>&nbsp;&middot;&nbsp;`
    : "";

  const footer = `
    <hr style="border: 0; border-top: 1px solid ${COLOR_BORDER}; margin: 32px 0 16px 0;">
    <div style="font-size: 11px; color: ${COLOR_FOOTER}; text-align: center; line-height: 1.8;">
      <p style="margin: 0 0 6px 0;">${footerExplanation}</p>
      <p style="margin: 0 0 6px 0;">
        ${unsubscribeLink}<a href="${DEFAULT_WEBSITE_URL}/privacidade" style="color: ${COLOR_FOOTER}; text-decoration: underline;">Privacidade</a>
      </p>
      <p style="margin: 0; color: #cbd5e0;">&copy; ${new Date().getFullYear()} ${escapeHtml(DEFAULT_BRAND_NAME)}</p>
    </div>
  `;

  if (layoutMode === "PERSONAL_PLAIN") {
    return `
      <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px;">
        ${preheaderBlock}
        ${bodyContent}
        ${footer}
      </div>
    `;
  }

  return `
    <div style="font-family: ${FONT_STACK}; max-width: 600px; margin: 0 auto; color: ${COLOR_TEXT}; font-size: 15px; line-height: 1.6; padding: 24px; border: 1px solid ${COLOR_BORDER}; border-radius: 8px; background-color: #ffffff;">
      ${preheaderBlock}
      <div style="margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid ${COLOR_BORDER};">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse: collapse;">
          <tr>
            <td style="vertical-align: middle; padding-right: 10px;">
              <img src="${DEFAULT_LOGO_URL}" alt="${escapeHtml(DEFAULT_BRAND_NAME)}" height="34" width="34" style="height: 34px; width: 34px; border: 0; display: block; border-radius: 8px;" />
            </td>
            <td style="vertical-align: middle;">
              <span style="font-size: 20px; font-weight: 700; color: ${COLOR_TEXT}; letter-spacing: -0.4px;">${escapeHtml(DEFAULT_BRAND_NAME)}</span>
              <span style="font-size: 13px; color: ${COLOR_MUTED}; margin-left: 6px;">guias práticos de carreira</span>
            </td>
          </tr>
        </table>
      </div>
      ${bodyContent}
      <p style="font-size: 14px; color: ${COLOR_TEXT_SECONDARY}; margin-top: 32px; line-height: 1.8;">
        <strong style="color: ${COLOR_TEXT};">Equipe ${escapeHtml(DEFAULT_BRAND_NAME)}</strong><br>
        <a href="mailto:${DEFAULT_REPLY_TO}" style="color: ${COLOR_MUTED}; text-decoration: none; font-size: 13px;">${escapeHtml(DEFAULT_REPLY_TO)}</a>
      </p>
      ${footer}
    </div>
  `;
}
