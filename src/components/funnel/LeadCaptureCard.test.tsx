import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import LeadCaptureCard from "./LeadCaptureCard";
import * as leadService from "@/lib/funnel/leadService";

// Habilita suporte a act(...) no ambiente jsdom
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function setInputValue(input: HTMLInputElement, value: string) {
  const nativeSetter = Object.getOwnPropertyDescriptor(
    window.HTMLInputElement.prototype,
    "value"
  )?.set;
  if (nativeSetter) {
    nativeSetter.call(input, value);
  } else {
    input.value = value;
  }
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}

describe("LeadCaptureCard", () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
  });

  describe("variant='resume_kit' (Static Markup & A11y)", () => {
    it("renders headline, inputs, privacy seal and CTA for standard career guide", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="resume_kit"
          sourceSlug="curriculo-para-porteiro"
          sourceCategory="Portaria"
        />
      );

      expect(html).toContain("Receba o Modelo de Currículo Profissional Padrão Harvard no seu WhatsApp");
      expect(html).toContain("Seu nome completo");
      expect(html).toContain("WhatsApp com DDD");
      expect(html).toContain("Seu melhor e-mail");
      expect(html).toContain("Seu momento profissional atual");
      expect(html).toContain("Quero Receber o Modelo Grátis →");
      expect(html).toContain("Seus dados estão protegidos. Não enviamos propagandas chatas.");
      expect(html).toContain('aria-label="Modelo de Currículo Profissional Padrão Harvard"');
    });

    it("respects custom title and description props", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="resume_kit"
          title="Baixe o Modelo Harvard Especial para Portaria"
          description="Formato recomendado por síndicos e administradoras de condomínio."
        />
      );

      expect(html).toContain("Baixe o Modelo Harvard Especial para Portaria");
      expect(html).toContain("Formato recomendado por síndicos e administradoras de condomínio.");
    });
  });

  describe("variant='quick_alert'", () => {
    it("renders compact single-input form for alerts and news", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="quick_alert"
          sourceSlug="nova-lei-trabalhista-2026"
        />
      );

      expect(html).toContain("Receba os novos artigos e avisos de vagas no seu WhatsApp ou E-mail");
      expect(html).toContain("Seu e-mail ou WhatsApp com DDD");
      expect(html).toContain("Quero Acompanhar →");
      expect(html).toContain('aria-label="Acompanhe novidades e vagas"');
    });
  });

  describe("Interactive Flow (Step 1 -> Step 2 -> Step 3)", () => {
    it("masks telephone input automatically as user types", async () => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const phoneInput = container!.querySelector('input[type="tel"]') as HTMLInputElement;
      expect(phoneInput).not.toBeNull();

      await act(async () => {
        setInputValue(phoneInput, "11987654321");
      });

      expect(phoneInput.value).toBe("(11) 98765-4321");
      root.unmount();
    });

    it("submits step 1 and transitions to progressive step 2", async () => {
      const submitSpy = vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-abc-123",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
        whatsappDirectLink: "https://wa.me/558796561296?text=test",
        downloadUrlDocx: leadService.APPLIN_LEAD_ASSETS.harvardModelDocx,
        downloadUrlPdf: leadService.APPLIN_LEAD_ASSETS.harvardModelPdf,
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(
          <LeadCaptureCard
            variant="resume_kit"
            sourceSlug="curriculo-para-porteiro"
            sourceCategory="Portaria"
          />
        );
      });

      const nameInput = container!.querySelector('input[autoComplete="name"]') as HTMLInputElement;
      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      const phoneInput = container!.querySelector('input[type="tel"]') as HTMLInputElement;
      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;

      await act(async () => {
        setInputValue(nameInput, "Severino José");
        setInputValue(emailInput, "severino@exemplo.com");
        setInputValue(phoneInput, "11987654321");
      });

      await act(async () => {
        submitBtn.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      expect(submitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Severino José",
          email: "severino@exemplo.com",
          phone: "(11) 98765-4321",
          sourceSlug: "curriculo-para-porteiro",
        })
      );

      // Etapa 2 deve ser renderizada
      expect(container!.textContent).toContain("Etapa 2 de 2 · Personalização");
      expect(container!.textContent).toContain("Portaria e Controle de Acesso");
      expect(container!.textContent).toContain("Pular esta etapa");

      root.unmount();
    });

    it("transitions to step 3 when skipping step 2 and displays WhatsApp 24h CTA", async () => {
      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-xyz-789",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
        whatsappDirectLink: "https://wa.me/558796561296?text=Ola",
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      const phoneInput = container!.querySelector('input[type="tel"]') as HTMLInputElement;
      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;

      await act(async () => {
        setInputValue(emailInput, "joao@exemplo.com");
        setInputValue(phoneInput, "11988887777");
      });

      await act(async () => {
        submitBtn.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      // No Step 2, clica em "Pular esta etapa"
      const skipButton = Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Pular esta etapa")
      );
      expect(skipButton).toBeDefined();

      await act(async () => {
        skipButton!.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      // Step 3 renderizado
      expect(container!.textContent).toContain("Tudo pronto! Seu Modelo Harvard está liberado");
      expect(container!.textContent).toContain("Conversar no WhatsApp e Receber Modelo");
      expect(container!.textContent).toContain("Baixar no Word (.docx)");
      expect(container!.textContent).toContain("Visualizar em PDF (.pdf)");

      root.unmount();
    });

    it("tracks WhatsApp click when clicking WhatsApp CTA button", async () => {
      const trackSpy = vi.spyOn(leadService, "trackWhatsAppClick").mockResolvedValue({
        success: true,
        leadId: "lead-whatsapp-test",
        windowStarted: true,
        recordedAt: new Date().toISOString(),
      });

      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-whatsapp-test",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
        whatsappDirectLink: "https://wa.me/558796561296?text=Ola",
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      const phoneInput = container!.querySelector('input[type="tel"]') as HTMLInputElement;
      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;

      await act(async () => {
        setInputValue(emailInput, "maria@exemplo.com");
        setInputValue(phoneInput, "11988887777");
      });

      await act(async () => {
        submitBtn.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      const skipButton = Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Pular esta etapa")
      );

      await act(async () => {
        skipButton!.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      const waLink = container!.querySelector('a[href*="wa.me"]') as HTMLAnchorElement;
      expect(waLink).not.toBeNull();

      await act(async () => {
        waLink.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      expect(trackSpy).toHaveBeenCalledWith("lead-whatsapp-test");
      root.unmount();
    });

    it("submits quick_alert and allows transitioning to harvard kit", async () => {
      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "alert-123",
        leadIntent: "newsletter_alerts",
        status: "new",
        isExisting: false,
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="quick_alert" />);
      });

      const contactInput = container!.querySelector('input[placeholder*="WhatsApp"]') as HTMLInputElement;
      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;

      await act(async () => {
        setInputValue(contactInput, "candidato@teste.com");
      });

      await act(async () => {
        submitBtn.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      expect(container!.textContent).toContain("Inscrição confirmada com sucesso!");
      expect(container!.textContent).toContain("Sim, quero receber o Modelo Harvard");

      // Clica para expandir e acessar o modelo
      const acceptBtn = Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Sim, quero receber o Modelo Harvard")
      );
      expect(acceptBtn).toBeDefined();

      await act(async () => {
        acceptBtn!.click();
        await new Promise((r) => setTimeout(r, 0));
      });

      expect(container!.textContent).toContain("Acesso Liberado ao Modelo Harvard");
      expect(container!.textContent).toContain("Baixar Modelo Word (.docx)");
      expect(container!.textContent).toContain("Visualizar Modelo em PDF (.pdf)");

      root.unmount();
    });
  });
});
