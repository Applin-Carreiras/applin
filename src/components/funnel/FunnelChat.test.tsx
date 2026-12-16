import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import FunnelChat from "./FunnelChat";
import * as apiClient from "@/lib/funnel/apiClient";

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

describe("FunnelChat (RD-Style UI + Pix Inline + API)", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    vi.restoreAllMocks();
  });

  afterEach(async () => {
    if (root) {
      await act(async () => {
        root?.unmount();
      });
    }
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
    root = null;
  });

  it("guides user through nome -> area chip -> cidade -> email with separate LGPD consent and RD menu", async () => {
    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValue(null);
    const startSpy = vi.spyOn(apiClient, "startFunnelSession").mockResolvedValue({
      funnelId: "fnl_test123",
      status: "iniciado",
      nome: "Maria",
      area: "Administrativo",
      cidade: "São Paulo",
      email: null,
      consentimento: { analysisAccepted: false, marketingOptIn: false },
      resumeFilename: null,
      targetJob: null,
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      updatedAt: new Date().toISOString(),
    });
    const emailSpy = vi.spyOn(apiClient, "captureFunnelEmail").mockResolvedValue({
      funnelId: "fnl_test123",
      status: "email_capturado",
      nome: "Maria",
      area: "Administrativo",
      cidade: "São Paulo",
      email: "maria@exemplo.com",
      consentimento: {
        analysisAccepted: true,
        analysisPolicyVersion: "2026-12-16",
        marketingOptIn: false,
      },
      resumeFilename: null,
      targetJob: null,
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      updatedAt: new Date().toISOString(),
    });

    await act(async () => {
      root!.render(<FunnelChat />);
    });

    // Abre e fecha menu estilo RD Station (•••) com switch de som
    const menuBtn = container!.querySelector(
      'button[aria-label="Abrir menu da conversa"]'
    ) as HTMLButtonElement;
    expect(menuBtn).toBeTruthy();
    await act(async () => {
      menuBtn.click();
    });
    expect(container!.textContent).toContain("Notificações sonoras de conversas");
    expect(container!.textContent).toContain("Iniciar nova conversa");

    const backFromMenuBtn = container!.querySelector(
      'button[aria-label="Voltar para a conversa"]'
    ) as HTMLButtonElement;
    await act(async () => {
      backFromMenuBtn.click();
    });

    // 1. Nome
    const nomeInput = container!.querySelector(
      'input[placeholder="Digite seu primeiro nome ou apelido..."]'
    ) as HTMLInputElement;
    expect(nomeInput).toBeTruthy();
    await setInputValue(nomeInput, "Maria");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    // 2. Área via chip rápido
    const areaChip = [...container!.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "Administrativo"
    );
    expect(areaChip).toBeTruthy();
    await act(async () => {
      areaChip!.click();
    });

    // 3. Cidade
    const cidadeInput = container!.querySelector(
      'input[placeholder="Ex.: Campinas, SP"]'
    ) as HTMLInputElement;
    expect(cidadeInput).toBeTruthy();
    await setInputValue(cidadeInput, "São Paulo");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    expect(startSpy).toHaveBeenCalledTimes(1);

    // 4. E-mail exige consentimento de análise separado do marketing
    const emailInput = container!.querySelector(
      'input[type="email"]'
    ) as HTMLInputElement;
    expect(emailInput).toBeTruthy();
    await setInputValue(emailInput, "maria@exemplo.com");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    expect(container!.textContent).toContain("confirme o consentimento de análise");
    expect(emailSpy).not.toHaveBeenCalled();

    const checkboxes = container!.querySelectorAll('input[type="checkbox"]');
    expect(checkboxes.length).toBe(2);
    await act(async () => {
      (checkboxes[0] as HTMLInputElement).click();
    });
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    expect(emailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "maria@exemplo.com",
        analysisAccepted: true,
        marketingOptIn: false,
      })
    );
    expect(container!.textContent).toContain("Toque para anexar seu currículo");
  });

  it("generates inline Pix QR Code when user clicks R$ 9,90 CTA on analisado session", async () => {
    const baseSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_done123",
      status: "analisado",
      nome: "Carlos",
      area: "Logística",
      cidade: "Curitiba",
      email: "carlos@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "cv.pdf",
      targetJob: null,
      analysisStage: "completed",
      analysisError: null,
      analysisPreview: {
        score: 79,
        summaryFeedback: "Boa base operacional, mas faltam indicadores claros.",
        strengths: ["8 anos de experiência.", "Domínio de estoque."],
        painPoints: ["Sem resumo no topo.", "Sem métricas.", "Layout antigo."],
        jobMatch: null,
      },
      updatedAt: new Date().toISOString(),
    };

    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValue(baseSession);
    const pixSpy = vi
      .spyOn(apiClient, "createFunnelPixCheckout")
      .mockResolvedValue({
        pix: {
          paymentId: "mp-123",
          amountBrl: 9.9,
          qrCode: "00020126580014BR.GOV.BCB.PIX",
          qrCodeBase64: "iVBORw0KGgo=",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        },
        session: {
          ...baseSession,
          status: "aguardando_pix",
          pixPayment: {
            paymentId: "mp-123",
            amountBrl: 9.9,
            qrCode: "00020126580014BR.GOV.BCB.PIX",
            qrCodeBase64: "iVBORw0KGgo=",
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          },
        },
      });

    await act(async () => {
      root!.render(<FunnelChat />);
    });

    expect(container!.textContent).toContain("79");
    const ctaBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Desbloquear via Pix por R$ 9,90")
    );
    expect(ctaBtn).toBeTruthy();

    await act(async () => {
      ctaBtn!.click();
    });

    expect(pixSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("Copiar código Pix");
  });
});
