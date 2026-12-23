import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createRoot, type Root } from "react-dom/client";
import { act } from "react";
import AnaliseHeroExperience from "./AnaliseHeroExperience";
import * as apiClient from "@/lib/funnel/apiClient";
import * as parser from "@/lib/editorial/curriculo-ats/parser";
import * as telemetry from "@/lib/funnel/telemetry";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

async function setInputValue(
  input: HTMLInputElement | HTMLTextAreaElement,
  value: string
) {
  await act(async () => {
    const proto =
      input instanceof HTMLTextAreaElement
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
    const nativeSetter = Object.getOwnPropertyDescriptor(proto, "value")?.set;
    if (nativeSetter) {
      nativeSetter.call(input, value);
    } else {
      input.value = value;
    }
    input.dispatchEvent(new Event("input", { bubbles: true }));
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
}

describe("AnaliseHeroExperience (Fluxo Dedicado LP /analise V3)", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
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

  it("runs upload -> progressive loading -> optional context -> free preview -> Pix modal -> paid result", async () => {
    vi.useFakeTimers();

    const getSessionSpy = vi
      .spyOn(apiClient, "getFunnelSession")
      .mockResolvedValueOnce(null);

    vi.spyOn(parser, "extractTextFromUpload").mockResolvedValue(
      "Renata Almeida renata@exemplo.com (19) 99999-8888 Experiência Profissional em Assistente Administrativa Formação Ensino Superior Habilidades Excel atendimento ".repeat(
        4
      )
    );

    const baseSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_lp_v3",
      status: "iniciado",
      nome: "Renata",
      area: "Assistente Administrativa",
      cidade: "Brasil",
      email: null,
      consentimento: { analysisAccepted: false, marketingOptIn: false },
      resumeFilename: null,
      targetJob: null,
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      updatedAt: new Date().toISOString(),
    };

    const startSpy = vi
      .spyOn(apiClient, "startFunnelSession")
      .mockResolvedValue(baseSession);
    const emailSpy = vi
      .spyOn(apiClient, "captureFunnelEmail")
      .mockResolvedValue({
        ...baseSession,
        status: "email_capturado",
        email: "renata@exemplo.com",
        consentimento: { analysisAccepted: true, marketingOptIn: false },
      });
    vi.spyOn(apiClient, "requestResumeUploadUrl").mockResolvedValue({
      url: "https://s3.example.com/upload",
      key: "resumes/fnl_lp_v3/cv.pdf",
      contentType: "application/pdf",
      expiresInSeconds: 300,
    });
    vi.spyOn(apiClient, "uploadResumeToPresignedUrl").mockResolvedValue(
      undefined
    );
    const cvSession: apiClient.FunnelSessionDto = {
      ...baseSession,
      status: "cv_recebido",
      email: "renata@exemplo.com",
      resumeFilename: "Curriculo_Renata.pdf",
      targetJob: { mode: "role", role: "Assistente Administrativa" },
    };
    vi.spyOn(apiClient, "submitResumeForAnalysis").mockResolvedValue(cvSession);

    const pixSession: apiClient.FunnelSessionDto = {
      ...cvSession,
      status: "aguardando_pix",
      pixPayment: {
        paymentId: "mp-lp-v3",
        amountBrl: 9.9,
        qrCode: "000201LPV3PIX990",
        qrCodeBase64: "iVBORw0KGgo=",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      },
    };
    const pixSpy = vi
      .spyOn(apiClient, "createFunnelPixCheckout")
      .mockResolvedValue({ pix: pixSession.pixPayment, session: pixSession });

    const deliveredSession: apiClient.FunnelSessionDto = {
      ...pixSession,
      status: "entregue",
      isCustomer: true,
      analysisStage: "completed",
      analysisPreview: {
        score: 86,
        summaryFeedback: "Ótima base administrativa com impacto mensurável.",
        strengths: ["Organização clara.", "Experiência consistente."],
        painPoints: ["Adicionar CRM.", "Destacar métricas.", "Resumo direto."],
        jobMatch: null,
      },
    };
    getSessionSpy.mockResolvedValue(deliveredSession);

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    // Dropzone direto na abertura (sem chat genérico)
    expect(container!.textContent).toContain(
      "Arraste seu currículo aqui ou clique para enviar"
    );
    expect(container!.textContent).toContain("Verificar meu currículo grátis");

    const fileInput = container!.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(["%PDF-1.4"], "Curriculo_Renata.pdf", {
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

    // Etapa 1: Loading progressivo
    expect(container!.textContent).toContain("Lendo a estrutura do arquivo...");
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2900);
    });

    // Etapa 2: Contexto opcional
    expect(container!.textContent).toContain(
      "Quer comparar seu currículo com uma vaga específica?"
    );
    const jobInput = container!.querySelector(
      "#hero-target-job"
    ) as HTMLTextAreaElement;
    await setInputValue(jobInput, "Assistente Administrativa");
    const nameInput = container!.querySelector(
      "#hero-first-name"
    ) as HTMLInputElement;
    await setInputValue(nameInput, "renata");

    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    // Etapa 3: Leitura técnica do arquivo com status qualitativo + 4 categorias + 1 sinal técnico + oferta única
    expect(container!.textContent).toContain("Leitura técnica concluída");
    expect(container!.textContent).toContain("1. Leitura automática do arquivo");
    expect(container!.textContent).toContain("Verificação técnica gratuita");
    expect(container!.textContent).not.toContain("/ 100");
    expect(container!.textContent).toContain(
      "Desbloquear Raio-X por R$ 9,90 (Pix)"
    );

    // Etapa 4: Abre modal de checkout Pix
    const unlockBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Desbloquear Raio-X por R$ 9,90")
    );
    expect(unlockBtn).toBeTruthy();
    await act(async () => {
      unlockBtn!.click();
    });

    expect(container!.textContent).toContain(
      "Falta só 1 passo para liberar seu Raio-X completo"
    );
    expect(container!.textContent).not.toContain("DeepSeek");

    const emailInput = container!.querySelector(
      "#checkout-email"
    ) as HTMLInputElement;
    await setInputValue(emailInput, "renata@exemplo.com");

    const checkboxes = container!.querySelectorAll('input[type="checkbox"]');
    await act(async () => {
      (checkboxes[0] as HTMLInputElement).click();
    });

    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(emailSpy).toHaveBeenCalledTimes(1);
    expect(pixSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("000201LPV3PIX990");
    expect(container!.textContent).toContain("Copiar código Pix (R$ 9,90)");

    // Polling 3s confirma pagamento e exibe Raio-X completo
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100);
    });

    expect(container!.textContent).toContain("Raio-X Completo Liberado");
    expect(container!.textContent).toContain("86");
  });

  it("não abre o modal do Pix automaticamente em aguardando_pix sem ?retomada=1 e permite descartar com resetFunnelSession", async () => {
    window.history.replaceState({}, "", "/servicos/analisar-curriculo");

    const pendingSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_pending_pix",
      status: "aguardando_pix",
      nome: "Renata",
      area: "Administrativo",
      cidade: "Brasil",
      email: "renata@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "Curriculo_Antigo.pdf",
      targetJob: { mode: "skip" },
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: {
        paymentId: "mp-old-pix",
        amountBrl: 9.9,
        qrCode: "000201OLDPIX990",
        qrCodeBase64: "iVBORw0KGgo=",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };

    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValueOnce(pendingSession);
    const resetSpy = vi
      .spyOn(apiClient, "resetFunnelSession")
      .mockResolvedValue(undefined);

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    // Não abre o modal do Pix na cara do usuário
    expect(container!.textContent).not.toContain("000201OLDPIX990");
    expect(container!.textContent).toContain(
      "Você tem uma análise pendente de pagamento (Curriculo_Antigo.pdf)."
    );
    expect(container!.textContent).toContain("Continuar pagamento Pix");

    const discardBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Descartar e fazer nova análise")
    );
    expect(discardBtn).toBeTruthy();

    await act(async () => {
      discardBtn!.click();
    });

    expect(resetSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).not.toContain(
      "Você tem uma análise pendente de pagamento"
    );
  });

  it("abre o modal do Pix automaticamente quando ?retomada=1 está presente", async () => {
    window.history.replaceState({}, "", "/servicos/analisar-curriculo?retomada=1");

    const pendingSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_magic_pix",
      status: "aguardando_pix",
      nome: "Renata",
      area: "Administrativo",
      cidade: "Brasil",
      email: "renata@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "Curriculo_Magico.pdf",
      targetJob: { mode: "skip" },
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: {
        paymentId: "mp-magic-pix",
        amountBrl: 9.9,
        qrCode: "000201MAGICPIX",
        qrCodeBase64: "iVBORw0KGgo=",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };

    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValueOnce(pendingSession);

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    expect(container!.textContent).toContain("000201MAGICPIX");
    window.history.replaceState({}, "", "/");
  });
});
