import { sendMail } from "./sesClient";
import {
  buildLeadWelcomeResumeKitHtml,
  buildLeadWelcomeResumeKitText,
  LEAD_WELCOME_RESUME_KIT_SUBJECT,
} from "./templates/leadWelcome";
import { DEFAULT_WEBSITE_URL } from "./constants";
import { getUnsubscribeSecret, signUnsubscribeToken } from "./unsubscribeToken";

export interface DispatchLeadWelcomeInput {
  leadId: string;
  email: string;
  name?: string | null;
  source?: string | null;
}

export interface DispatchLeadWelcomeResult {
  success: boolean;
  messageId?: string;
  error?: string;
  skipped?: boolean;
}

export function buildLeadUnsubscribeUrl(
  email: string,
  secret: string = getUnsubscribeSecret()
): string | undefined {
  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@") || !secret) {
    return undefined;
  }

  const token = signUnsubscribeToken(cleanEmail, secret);
  return `${DEFAULT_WEBSITE_URL}/api/leads/unsubscribe?email=${encodeURIComponent(cleanEmail)}&token=${encodeURIComponent(token)}`;
}

export async function dispatchLeadWelcomeEmail(
  input: DispatchLeadWelcomeInput
): Promise<DispatchLeadWelcomeResult> {
  const cleanEmail = input.email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes("@")) {
    return { success: false, error: "E-mail inválido" };
  }

  const unsubscribeUrl = buildLeadUnsubscribeUrl(cleanEmail);

  const html = buildLeadWelcomeResumeKitHtml({
    name: input.name,
    unsubscribeUrl,
  });

  const text = buildLeadWelcomeResumeKitText({
    name: input.name,
    unsubscribeUrl,
  });

  const result = await sendMail({
    to: cleanEmail,
    subject: LEAD_WELCOME_RESUME_KIT_SUBJECT,
    html,
    text,
  });

  return result;
}
