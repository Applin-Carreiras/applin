import { describe, expect, it } from "vitest";
import {
  buildLeadWelcomeResumeKitHtml,
  buildLeadWelcomeResumeKitText,
  LEAD_WELCOME_RESUME_KIT_SUBJECT,
} from "./templates/leadWelcome";
import { APPLIN_LEAD_ASSETS } from "./constants";

describe("Lead Welcome Email Templates", () => {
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
      unsubscribeUrl: "https://applin.com.br/privacidade?unsubscribe=test",
    });

    expect(text).toContain("Olá, Genildo!");
    expect(text).toContain(APPLIN_LEAD_ASSETS.harvardModelDocx);
    expect(text).toContain(APPLIN_LEAD_ASSETS.harvardModelPdf);
    expect(text).toContain("https://applin.com.br/privacidade?unsubscribe=test");
  });

  it("has proper email subject defined", () => {
    expect(LEAD_WELCOME_RESUME_KIT_SUBJECT).toBe(
      "Seu Modelo de Currículo Simples de 1 Página para Celular chegou"
    );
  });
});
