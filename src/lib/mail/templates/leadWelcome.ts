import {
  buildMasterLayoutHtml,
  buildBrandedCta,
  escapeHtml,
} from "../masterLayout";
import { APPLIN_LEAD_ASSETS, DEFAULT_BRAND_NAME, DEFAULT_REPLY_TO, DEFAULT_WEBSITE_URL } from "../constants";

export interface LeadWelcomeResumeKitInput {
  name?: string | null;
  docxUrl?: string;
  pdfUrl?: string;
  unsubscribeUrl?: string;
}

export const LEAD_WELCOME_RESUME_KIT_SUBJECT =
  "Seu Modelo de Currículo Simples de 1 Página para Celular chegou";

export function buildLeadWelcomeResumeKitHtml(
  input: LeadWelcomeResumeKitInput
): string {
  const docxUrl = input.docxUrl || APPLIN_LEAD_ASSETS.harvardModelDocx;
  const pdfUrl = input.pdfUrl || APPLIN_LEAD_ASSETS.harvardModelPdf;

  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${escapeHtml(firstName)}!` : "Olá!";

  const bodyContent = `
    <h2 style="font-size: 20px; font-weight: 700; color: #112640; margin: 0 0 16px 0; line-height: 1.3;">
      ${greeting}
    </h2>

    <p style="font-size: 15px; color: #334155; margin: 0 0 16px 0; line-height: 1.6;">
      Aqui está o <strong>Modelo de Currículo Simples de 1 Página para Celular</strong> que você solicitou. Ele é limpo, direto ao ponto e otimizado para sistemas de triagem ATS (como Gupy, Kenoby e Workable), valorizando seu perfil.
    </p>

    <div style="margin: 28px 0 20px 0; text-align: center;">
      ${buildBrandedCta(docxUrl, "📥 Baixar Modelo em Word (.docx)")}
    </div>

    <p style="text-align: center; margin: 0 0 28px 0; font-size: 14px;">
      <a href="${pdfUrl}" style="color: #51657e; text-decoration: underline; font-weight: 500;">
        Ou toque aqui para visualizar em PDF
      </a>
    </p>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 20px 24px; margin: 24px 0;">
      <h3 style="font-size: 15px; font-weight: 700; color: #112640; margin: 0 0 12px 0;">
        3 passos rápidos para preencher seu currículo:
      </h3>
      <ol style="margin: 0; padding-left: 20px; font-size: 14px; color: #334155; line-height: 1.7;">
        <li style="margin-bottom: 8px;">
          <strong>Abra o arquivo:</strong> Você pode usar o Microsoft Word, Google Docs ou o app de documentos do seu celular.
        </li>
        <li style="margin-bottom: 8px;">
          <strong>Preencha seus dados:</strong> Substitua os textos de exemplo pelo seu histórico, qualificações e contatos.
        </li>
        <li>
          <strong>Salve e envie:</strong> Exporte em PDF e candidate-se às vagas com confiança.
        </li>
      </ol>
    </div>

    <p style="font-size: 13px; color: #64748b; margin: 24px 0 0 0; line-height: 1.6;">
      Dica: mantenha seus contatos de telefone e e-mail sempre visíveis no topo para facilitar a chamada para entrevistas.
    </p>
  `;

  return buildMasterLayoutHtml({
    layoutMode: "BRANDED_TRANSACTIONAL",
    preheader:
      "Seu modelo de currículo em Word e PDF está pronto para download imediato.",
    bodyContent,
    footerExplanation:
      "Você recebeu este e-mail porque solicitou o modelo de currículo gratuito no portal Applin Carreiras.",
    unsubscribeUrl: input.unsubscribeUrl,
  });
}

export function buildLeadWelcomeResumeKitText(
  input: LeadWelcomeResumeKitInput
): string {
  const docxUrl = input.docxUrl || APPLIN_LEAD_ASSETS.harvardModelDocx;
  const pdfUrl = input.pdfUrl || APPLIN_LEAD_ASSETS.harvardModelPdf;

  const rawName = input.name?.trim();
  const firstName = rawName ? rawName.split(/\s+/)[0] : undefined;
  const greeting = firstName ? `Olá, ${firstName}!` : "Olá!";

  const lines = [
    `${greeting}\n`,
    "Aqui está o Modelo de Currículo Simples de 1 Página para Celular que você solicitou.\n",
    `📥 Baixar Modelo em Word (.docx):\n${docxUrl}\n`,
    `Visualizar em PDF:\n${pdfUrl}\n`,
    "--------------------------------------------------",
    "3 PASSOS RÁPIDOS PARA PREENCHER SEU CURRÍCULO:",
    "1. Abra o arquivo no Word, Google Docs ou no celular.",
    "2. Preencha seus dados: substitua os exemplos por suas informações reais.",
    "3. Exporte em PDF e candidate-se às vagas.\n",
    "--------------------------------------------------",
    `Equipe ${DEFAULT_BRAND_NAME}\n${DEFAULT_REPLY_TO} | ${DEFAULT_WEBSITE_URL}`,
  ];

  if (input.unsubscribeUrl) {
    lines.push(
      `\nCaso não queira mais receber nossos e-mails, acesse: ${input.unsubscribeUrl}`
    );
  }

  return lines.join("\n");
}
