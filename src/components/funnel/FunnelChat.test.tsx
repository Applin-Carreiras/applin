import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import FunnelChat from "./FunnelChat";
import * as apiClient from "@/lib/funnel/apiClient";
import * as telemetry from "@/lib/funnel/telemetry";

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

describe("FunnelChat (RD-Style UI + Diagnóstico Pago R$ 9,90 via Pix)", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    sessionStorage.clear();
    localStorage.clear();
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    vi.restoreAllMocks();
    vi.spyOn(telemetry, "trackFunnelEvent").mockImplementation(() => ({}));
  });

  afterEach(async () => {
    vi.useRealTimers();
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

    expect(container!.textContent?.toLowerCase()).not.toContain("análise gratuita");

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

  it("renders Pix R$ 9,90 checkout when session is cv_recebido, generates QR code and transitions on paid polling", async () => {
    vi.useFakeTimers();

    const cvSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_pix_flow",
      status: "cv_recebido",
      nome: "Carlos",
      area: "Logística",
      cidade: "Curitiba",
      email: "carlos@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: true },
      resumeFilename: "cv.pdf",
      targetJob: { mode: "skip" },
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: null,
      isCustomer: false,
      updatedAt: new Date().toISOString(),
    };

    const aguardandoPixSession: apiClient.FunnelSessionDto = {
      ...cvSession,
      status: "aguardando_pix",
      pixPayment: {
        paymentId: "mp-990",
        amountBrl: 9.9,
        qrCode: "000201PIXTESTE990",
        qrCodeBase64: "iVBORw0KGgo=",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      },
    };

    const deliveredSession: apiClient.FunnelSessionDto = {
      ...aguardandoPixSession,
      status: "entregue",
      isCustomer: true,
      paidAt: new Date().toISOString(),
      deliveredAt: new Date().toISOString(),
      analysisStage: "completed",
      analysisPreview: {
        score: 82,
        summaryFeedback: "Boa base operacional, mas faltam indicadores claros.",
        strengths: ["8 anos de experiência.", "Domínio de estoque."],
        painPoints: ["Sem resumo no topo.", "Sem métricas.", "Layout antigo."],
        jobMatch: null,
      },
    };

    const getSessionSpy = vi
      .spyOn(apiClient, "getFunnelSession")
      .mockResolvedValueOnce(cvSession)
      .mockResolvedValue(deliveredSession);

    const createPixSpy = vi
      .spyOn(apiClient, "createFunnelPixCheckout")
      .mockResolvedValue({
        pix: aguardandoPixSession.pixPayment,
        session: aguardandoPixSession,
      });

    await act(async () => {
      root!.render(<FunnelChat />);
    });

    expect(container!.textContent).toContain("R$ 9,90");
    expect(container!.textContent).toContain("Gerar QR Code Pix (R$ 9,90)");

    const genBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Gerar QR Code Pix")
    );
    expect(genBtn).toBeTruthy();

    await act(async () => {
      genBtn!.click();
    });

    expect(createPixSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("000201PIXTESTE990");
    expect(container!.textContent).toContain("Copiar código Pix");

    // Avança o timer de polling (3s) -> confirma pagamento e exibe Raio-X completo
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100);
    });

    expect(getSessionSpy).toHaveBeenCalledTimes(2);
    expect(container!.textContent).toContain("82");
    expect(container!.textContent).toContain("8 anos de experiência.");
    expect(container!.textContent).toContain("Abrir Ferramentas Gratuitas do Applin");
    expect(container!.textContent?.toLowerCase()).not.toContain("revisão humana");
    expect(container!.textContent?.toLowerCase()).not.toContain("currículo reescrito");
  });
});
