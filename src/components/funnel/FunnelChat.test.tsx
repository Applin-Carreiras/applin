import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import FunnelChat from "./FunnelChat";
import * as apiClient from "@/lib/funnel/apiClient";
import * as parser from "@/lib/editorial/curriculo-ats/parser";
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

describe("FunnelChat V2 (Upload + Prévia Local -> Nome/Vaga -> E-mail/LGPD -> Pix Automático)", () => {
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

  it("guides user through upload -> local preview -> nome + vaga -> email/LGPD -> auto Pix checkout", async () => {
    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValue(null);
    vi.spyOn(parser, "extractTextFromUpload").mockResolvedValue(
      "Maria Silva maria@exemplo.com (11) 98888-7777 Experiência Profissional em Auxiliar Administrativo Formação Ensino Médio Habilidades Excel e atendimento ".repeat(
        4
      )
    );

    const startSpy = vi.spyOn(apiClient, "startFunnelSession").mockResolvedValue({
      funnelId: "fnl_v2_123",
      status: "iniciado",
      nome: "Maria",
      area: "Auxiliar Administrativo",
      cidade: "Brasil",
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
      funnelId: "fnl_v2_123",
      status: "email_capturado",
      nome: "Maria",
      area: "Auxiliar Administrativo",
      cidade: "Brasil",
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
    vi.spyOn(apiClient, "requestResumeUploadUrl").mockResolvedValue({
      url: "https://s3.example.com/presigned",
      key: "resumes/fnl_v2_123/cv.pdf",
      contentType: "application/pdf",
      expiresInSeconds: 300,
    });
    vi.spyOn(apiClient, "uploadResumeToPresignedUrl").mockResolvedValue(undefined);
    const cvReceivedSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_v2_123",
      status: "cv_recebido",
      nome: "Maria",
      area: "Auxiliar Administrativo",
      cidade: "Brasil",
      email: "maria@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "Curriculo_Maria.pdf",
      targetJob: { mode: "role", role: "Auxiliar Administrativo" },
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: null,
      updatedAt: new Date().toISOString(),
    };
    const submitSpy = vi
      .spyOn(apiClient, "submitResumeForAnalysis")
      .mockResolvedValue(cvReceivedSession);
    const createPixSpy = vi
      .spyOn(apiClient, "createFunnelPixCheckout")
      .mockResolvedValue({
        pix: {
          paymentId: "mp-v2",
          amountBrl: 9.9,
          qrCode: "000201V2PIX",
          qrCodeBase64: "iVBORw0KGgo=",
          expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
        },
        session: {
          ...cvReceivedSession,
          status: "aguardando_pix",
          pixPayment: {
            paymentId: "mp-v2",
            amountBrl: 9.9,
            qrCode: "000201V2PIX",
            qrCodeBase64: "iVBORw0KGgo=",
            expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
          },
        },
      });

    await act(async () => {
      root!.render(<FunnelChat />);
    });

    // Menu (•••) continua acessível
    const menuBtn = container!.querySelector(
      'button[aria-label="Abrir menu da conversa"]'
    ) as HTMLButtonElement;
    expect(menuBtn).toBeTruthy();
    await act(async () => {
      menuBtn.click();
    });
    expect(container!.textContent).toContain("Notificações sonoras de conversas");
    await act(async () => {
      (
        container!.querySelector(
          'button[aria-label="Voltar para a conversa"]'
        ) as HTMLButtonElement
      ).click();
    });

    // 1. Upload imediato na abertura (sem preço repetido)
    expect(container!.textContent).toContain("Toque para enviar seu currículo");
    expect(container!.textContent).not.toContain("Etapa 1 de 9");

    const fileInput = container!.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(["%PDF-1.4 mock"], "Curriculo_Maria.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(file, "arrayBuffer", {
      value: async () => new Uint8Array([1, 2, 3]).buffer,
    });
    await act(async () => {
      Object.defineProperty(fileInput, "files", {
        value: [file],
        configurable: true,
      });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    // Verifica Prévia Técnica Local Gratuita
    expect(container!.textContent).toContain("Leitura inicial concluída (gratuita)");

    // 2. Nome (minúscula -> capitalizado) + Cargo desejado em destaque
    const nomeInput = container!.querySelector(
      "#funnel-first-name"
    ) as HTMLInputElement;
    expect(nomeInput).toBeTruthy();
    await setInputValue(nomeInput, "maria");

    const roleBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Informar cargo desejado")
    );
    expect(roleBtn).toBeTruthy();
    await act(async () => {
      roleBtn!.click();
    });

    const roleInput = container!.querySelector(
      'input[placeholder*="Auxiliar Administrativo"]'
    ) as HTMLInputElement;
    await setInputValue(roleInput, "Auxiliar Administrativo");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    // 3. E-mail + LGPD humana (sem DeepSeek e sem "(LGPD confirmada)")
    expect(container!.textContent).toContain("Prazer, Maria!");
    expect(container!.textContent).not.toContain("DeepSeek");

    const emailInput = container!.querySelector(
      'input[type="email"]'
    ) as HTMLInputElement;
    await setInputValue(emailInput, "maria@exemplo.com");

    // Exige consentimento obrigatório
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });
    expect(container!.textContent).toContain("confirme o consentimento de análise");
    expect(startSpy).not.toHaveBeenCalled();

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

    expect(startSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: "Maria",
        area: "Auxiliar Administrativo",
        cidade: "Brasil",
      })
    );
    expect(emailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "maria@exemplo.com",
        analysisAccepted: true,
      })
    );
    expect(submitSpy).toHaveBeenCalledTimes(1);
    expect(createPixSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("000201V2PIX");
    expect(container!.textContent).toContain("Copiar código Pix");
    expect(container!.textContent).not.toContain("LGPD confirmada");
  });

  it("auto-generates Pix when resuming cv_recebido session and transitions on paid polling", async () => {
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

    // Pix é gerado automaticamente ao entrar em checkout sem pix ativo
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
    expect(container!.textContent).toContain(
      "Abrir Ferramentas Gratuitas do Applin"
    );
    expect(container!.textContent?.toLowerCase()).not.toContain("revisão humana");
    expect(container!.textContent?.toLowerCase()).not.toContain(
      "currículo reescrito"
    );
  });
});
