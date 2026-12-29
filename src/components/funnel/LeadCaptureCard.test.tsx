import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import LeadCaptureCard from "./LeadCaptureCard";
import * as leadService from "@/lib/funnel/leadService";

// Habilita suporte a act(...) no ambiente jsdom
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function setInputValue(input: HTMLInputElement, value: string) {
  await act(async () => {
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
  });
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
    it("renders headline, single email input initially, privacy notice and pill CTA", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="resume_kit"
          sourceSlug="curriculo-para-porteiro"
          sourceCategory="Portaria"
        />
      );

      expect(html).toContain("Baixe Grátis: Modelo de 1 Página para Celular (Word e PDF)");
      expect(html).toContain("Seu melhor e-mail*");
      expect(html).toContain("Receber Modelo no meu E-mail →");
      expect(html).toContain("Zero spam: cancele quando quiser com um clique.");
      expect(html).toContain('aria-label="Modelo de Currículo de 1 Página para Celular"');

      // Não deve conter botões de download direto na tela
      expect(html).not.toContain("Baixar no Word");
      expect(html).not.toContain("Visualizar em PDF");
      expect(html).not.toContain(".docx");
      expect(html).not.toContain(".pdf");
    });

    it("renders simplified compact layout for article sidebar with short CTA and preserved consent", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="resume_kit"
          layout="compact"
          sourceSlug="curriculo-para-porteiro"
        />
      );

      expect(html).toContain("Modelo de Currículo Grátis");
      expect(html).toContain("Receber Grátis →");
      expect(html).toContain("Termos de Uso");
      expect(html).toContain("Política de Privacidade");
      expect(html).not.toContain("whitespace-nowrap");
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
    it("renders compact form for alerts and news without direct downloads", () => {
      const html = renderToStaticMarkup(
        <LeadCaptureCard
          variant="quick_alert"
          sourceSlug="nova-lei-trabalhista-2026"
        />
      );

      expect(html).toContain("Receba novas notícias e guias práticos no seu E-mail");
      expect(html).toContain("Seu melhor e-mail*");
      expect(html).toContain("Quero Acompanhar →");
      expect(html).toContain('aria-label="Acompanhe notícias e guias do Applin"');

      expect(html).not.toContain("Baixar no Word");
      expect(html).not.toContain(".docx");
    });
  });

  describe("Interactive Flow (Step 1 -> Step 2 -> Step 3)", () => {
    it("expands gradually: focus alone keeps collapsed, valid email unlocks name without hidden topics", async () => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      expect(emailInput).not.toBeNull();

      // Apenas focar o e-mail NÃO abre campos extras
      await act(async () => {
        emailInput.focus();
      });
      expect(container!.querySelector('input[autoComplete="name"]')).toBeNull();
      expect(container!.textContent).not.toContain("Tópicos de Interesse");

      // E-mail válido desbloqueia o campo de nome e boletim opcional, sem pills de tópicos
      await setInputValue(emailInput, "candidato@gmail.com");
      const nameInput = container!.querySelector('input[autoComplete="name"]') as HTMLInputElement;
      expect(nameInput).not.toBeNull();
      expect(container!.textContent).toContain("Boletim Semanal");
      expect(container!.textContent).not.toContain("Tópicos de Interesse");

      await act(async () => {
        root.unmount();
      });
    });

    it("submits step 1 directly (SEJ-style action consent) and transitions to step 2", async () => {
      const submitSpy = vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-abc-123",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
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

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;

      await act(async () => {
        emailInput.focus();
      });
      await setInputValue(emailInput, "severino@gmail.com");

      const nameInput = container!.querySelector('input[autoComplete="name"]') as HTMLInputElement;
      expect(nameInput).not.toBeNull();

      await setInputValue(nameInput, "Severino José");

      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;

      await act(async () => {
        submitBtn.click();
      });

      expect(submitSpy).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Severino José",
          email: "severino@gmail.com",
          consentAccepted: true,
          sourceSlug: "curriculo-para-porteiro",
        })
      );

      // Etapa 2 de perfilamento deve ser exibida sem pré-seleção de momento profissional
      expect(container!.textContent).toContain("Você já está cadastrado e seja bem-vindo!");
      expect(container!.textContent).toContain("Qual é a sua área ou cargo pretendido?");
      expect(container!.textContent).toContain("Salvar Preferências");
      expect(container!.textContent).toContain("Pular e conferir meu e-mail →");
      expect(container!.querySelectorAll('[role="radio"][aria-checked="true"]').length).toBe(0);

      await act(async () => {
        root.unmount();
      });
    });

    it("transitions to step 3 when saving preferences in step 2 with ZERO direct download links", async () => {
      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-xyz-789",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
      });

      const enrichSpy = vi.spyOn(leadService, "enrichLead").mockResolvedValue({
        success: true,
        leadId: "lead-xyz-789",
        status: "enriched",
        enriched: true,
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      await setInputValue(emailInput, "maria@gmail.com");

      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;
      await act(async () => {
        submitBtn.click();
      });

      // No Step 2, seleciona momento profissional e submete preferências
      const radioOption = Array.from(container!.querySelectorAll('[role="radio"]')).find((el) =>
        el.textContent?.includes("Em busca do primeiro emprego")
      ) as HTMLButtonElement;
      expect(radioOption).toBeDefined();
      await act(async () => {
        radioOption.click();
      });

      const saveBtn = Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Salvar Preferências")
      );
      expect(saveBtn).toBeDefined();

      await act(async () => {
        saveBtn!.click();
      });

      expect(enrichSpy).toHaveBeenCalledWith(
        "lead-xyz-789",
        expect.objectContaining({
          careerMoment: "first_job",
        })
      );

      // Step 3 renderizado
      expect(container!.textContent).toContain("Tudo pronto! Verifique seu e-mail");
      expect(container!.textContent).toContain("maria@gmail.com");
      expect(container!.textContent).toContain("Abrir Gmail →");

      // Invariante estrita: ZERO links de download direto no site
      const docxLinks = container!.querySelectorAll('a[href*=".docx"], a[href*=".pdf"], a[download]');
      expect(docxLinks.length).toBe(0);
      expect(container!.innerHTML).not.toContain("Baixar no Word");
      expect(container!.innerHTML).not.toContain("Visualizar em PDF");

      await act(async () => {
        root.unmount();
      });
    });

    it("transitions to step 3 when skipping step 2 and displays webmail shortcut", async () => {
      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-skip-456",
        leadIntent: "resume_kit",
        status: "new",
        isExisting: false,
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<LeadCaptureCard variant="resume_kit" />);
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      await setInputValue(emailInput, "carlos@outlook.com");

      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;
      await act(async () => {
        submitBtn.click();
      });

      // Clica em pular etapa 2
      const skipButton = Array.from(container!.querySelectorAll("button")).find((b) =>
        b.textContent?.includes("Pular e conferir meu e-mail")
      );
      expect(skipButton).toBeDefined();

      await act(async () => {
        skipButton!.click();
      });

      expect(container!.textContent).toContain("Tudo pronto! Verifique seu e-mail");
      expect(container!.textContent).toContain("carlos@outlook.com");
      expect(container!.textContent).toContain("Abrir Outlook →");

      // Zero downloads no DOM
      expect(container!.innerHTML).not.toContain("downloadUrlDocx");
      expect(container!.innerHTML).not.toContain("downloadUrlPdf");
      expect(container!.innerHTML).not.toContain("Baixar no Word");

      await act(async () => {
        root.unmount();
      });
    });

    it("goes directly to contextualized step 3 for quick_alert updates flow", async () => {
      vi.spyOn(leadService, "submitLead").mockResolvedValue({
        success: true,
        leadId: "lead-alert-999",
        leadIntent: "tools_updates",
        status: "new",
        isExisting: false,
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(
          <LeadCaptureCard
            variant="quick_alert"
            mode="updates"
            leadIntent="tools_updates"
            layout="inline"
          />
        );
      });

      const emailInput = container!.querySelector('input[type="email"]') as HTMLInputElement;
      await setInputValue(emailInput, "ana@gmail.com");

      const submitBtn = container!.querySelector('button[type="submit"]') as HTMLButtonElement;
      await act(async () => {
        submitBtn.click();
      });

      expect(container!.textContent).toContain("Inscrição confirmada!");
      expect(container!.textContent).toContain("Você passará a receber nossas atualizações semanais em:");
      expect(container!.textContent).toContain("ana@gmail.com");
      expect(container!.textContent).not.toContain("Qual é a sua área ou cargo pretendido?");

      await act(async () => {
        root.unmount();
      });
    });
  });
});
