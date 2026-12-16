import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildLeadWelcomeResumeKitHtml,
  buildLeadWelcomeResumeKitText,
  LEAD_WELCOME_RESUME_KIT_SUBJECT,
} from "./templates/leadWelcome";
import { APPLIN_LEAD_ASSETS } from "./constants";
import {
  buildLeadUnsubscribeUrl,
  dispatchLeadWelcomeEmail,
} from "./sendLeadWelcome";
import { verifyUnsubscribeToken } from "./unsubscribeToken";
import * as sesClient from "./sesClient";

describe("Lead Welcome Email Templates", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("renders 1-page mobile resume kit HTML with correct links and greeting", () => {
    const html = buildLeadWelcomeResumeKitHtml({
      name: "Genildo Burgos",
    });

    expect(html).toContain("Olá, Genildo!");
    expect(html).toContain(APPLIN_LEAD_ASSETS.harvardModelDocx);
    expect(html).toContain(APPLIN_LEAD_ASSETS.harvardModelPdf);
    expect(html).toContain("Modelo de Currículo Simples de 1 Página para Celular");
    expect(html).toContain("Applin");
  });

  it("renders 1-page mobile resume kit Plain Text correctly", () => {
    const text = buildLeadWelcomeResumeKitText({
      name: "Genildo",
      unsubscribeUrl: "https://applin.com.br/api/leads/unsubscribe?email=test%40exemplo.com&token=abc",
    });

    expect(text).toContain("Olá, Genildo!");
    expect(text).toContain(APPLIN_LEAD_ASSETS.harvardModelDocx);
    expect(text).toContain(APPLIN_LEAD_ASSETS.harvardModelPdf);
    expect(text).toContain("https://applin.com.br/api/leads/unsubscribe?email=test%40exemplo.com&token=abc");
  });

  it("has proper email subject defined", () => {
    expect(LEAD_WELCOME_RESUME_KIT_SUBJECT).toBe(
      "Seu Modelo de Currículo Simples de 1 Página para Celular chegou"
    );
  });

  it("builds a signed /api/leads/unsubscribe URL verifiable by verifyUnsubscribeToken", () => {
    const secret = "test-unsubscribe-secret-funil-01";
    const url = buildLeadUnsubscribeUrl("Leitor@Exemplo.com ", secret);

    expect(url).toBeDefined();
    const parsed = new URL(url!);
    expect(parsed.origin).toBe("https://applin.com.br");
    expect(parsed.pathname).toBe("/api/leads/unsubscribe");
    expect(parsed.searchParams.get("email")).toBe("leitor@exemplo.com");

    const token = parsed.searchParams.get("token");
    expect(token).toBeTruthy();
    expect(verifyUnsubscribeToken("leitor@exemplo.com", token!, secret)).toBe(true);
  });

  it("dispatches welcome email with signed /api/leads/unsubscribe URL in HTML and text", async () => {
    const secret = "test-unsubscribe-secret-dispatch";
    vi.stubEnv("NEWSLETTER_UNSUBSCRIBE_SECRET", secret);

    const sendSpy = vi
      .spyOn(sesClient, "sendMail")
      .mockResolvedValue({ success: true, messageId: "msg-123" });

    const result = await dispatchLeadWelcomeEmail({
      leadId: "lead-1",
      email: "Maria@Exemplo.com",
      name: "Maria Silva",
    });

    expect(result.success).toBe(true);
    expect(sendSpy).toHaveBeenCalledTimes(1);

    const payload = sendSpy.mock.calls[0][0];
    const expectedUrl = buildLeadUnsubscribeUrl("maria@exemplo.com", secret)!;
    expect(payload.html).toContain("/api/leads/unsubscribe");
    expect(payload.html).not.toContain("/privacidade?unsubscribe=");
    expect(payload.text).toContain(expectedUrl);
  });
});
