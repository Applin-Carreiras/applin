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

describe("AnaliseHeroExperience (Funil V1 — 4 telas + 7 ajustes finais)", () => {
  let container: HTMLDivElement | null = null;
  let root: Root | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    root = createRoot(container);
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.history.replaceState({}, "", "/servicos/analisar-curriculo");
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

  it("runs upload -> instant local preview (zero network before consent) -> inline checkout -> Pix -> report with copy buttons, recommendations before score, generator before opt-in", async () => {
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
      funnelId: "fnl_v1_e2e",
      status: "iniciado",
      nome: null,
      area: "Assistente Administrativa",
      cidade: null,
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
    const uploadUrlSpy = vi
      .spyOn(apiClient, "requestResumeUploadUrl")
      .mockResolvedValue({
        url: "https://s3.example.com/upload",
        key: "uploads/fnl_v1_e2e/cv.pdf",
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
        paymentId: "mp-v1-e2e",
        amountBrl: 9.9,
        qrCode: "000201PIXCODEV1",
        qrCodeBase64: "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        expiresAt: new Date(Date.now() + 30 * 60_000).toISOString(),
      },
    };
    vi.spyOn(apiClient, "createFunnelPixCheckout").mockResolvedValue({
      pix: pixSession.pixPayment,
      session: pixSession,
    });

    const deliveredSession: apiClient.FunnelSessionDto = {
      ...pixSession,
      status: "entregue",
      isCustomer: true,
      emailDeliveryStatus: "sent",
      analysisStage: "completed",
      analysisPreview: {
        reportVersion: "2.0.0",
        score: 84,
        summaryFeedback: "Seu currículo tem boa estrutura base e leitura limpa.",
        strengths: [
          "Dados de contato completos e legíveis",
          "Seção de habilidades presente no texto",
        ],
        painPoints: [
          "Detalhar ferramentas usadas na rotina administrativa",
        ],
        actionItems: [
          {
            type: "rewrite",
            title: "Detalhar uso do Excel na rotina",
            section: "Experiência",
            evidence: "Assistente Administrativa",
            explanation: "Especificar tarefas concretas ajuda na triagem.",
            suggestedText:
              "Atuava como Assistente Administrativa organizando planilhas no Excel e rotinas de atendimento.",
          },
        ],
        jobMatch: {
          adherenceScore: 80,
          matchedRequirements: ["Atendimento", "Excel"],
          gaps: ["ERP"],
        },
      },
    };

    const optInSpy = vi
      .spyOn(apiClient, "updateFunnelMarketingOptIn")
      .mockResolvedValue({
        ...deliveredSession,
        consentimento: { analysisAccepted: true, marketingOptIn: true },
      });

    const writeTextSpy = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: writeTextSpy },
      configurable: true,
    });

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    // 1. Upload local sem nenhuma chamada de rede de sessão/upload
    const fileInput = container!.querySelector<HTMLInputElement>('input[type="file"]')!;
    const pdfFile = new File(["%PDF-1.4"], "Curriculo_Renata.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(pdfFile, "arrayBuffer", {
      value: async () => new Uint8Array([37, 80, 68, 70]).buffer,
    });

    await act(async () => {
      Object.defineProperty(fileInput, "files", {
        value: [pdfFile],
        configurable: true,
      });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    // Direto para a prévia (zero espera artificial de 2.8s, zero etapa intermediária de nome/vaga)
    expect(container!.textContent).toContain("Conseguimos ler seu currículo");
    expect(startSpy).not.toHaveBeenCalled();
    expect(uploadUrlSpy).not.toHaveBeenCalled();

    // 2. Abre acelerador opcional de vaga na prévia e informa cargo
    const accordionBtn = container!.querySelector<HTMLButtonElement>("#job-accordion-btn")!;
    await act(async () => {
      accordionBtn.click();
    });
    const roleRadio = container!.querySelector<HTMLInputElement>('input[name="jobMode"][value="role"]')!;
    await act(async () => {
      roleRadio.click();
    });
    const roleInput = container!.querySelector<HTMLInputElement>("#job-role-input")!;
    await setInputValue(roleInput, "Assistente Administrativa");

    // Clica no CTA da oferta para ir ao checkout integrado (sem modal)
    const unlockBtn = Array.from(container!.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Quero meu relatório completo")
    )!;
    await act(async () => {
      unlockBtn.click();
    });

    expect(container!.querySelector('[role="dialog"]')).toBeNull();
    expect(container!.textContent).toContain("Receba sua análise completa");

    // 3. Preenche e-mail + checkbox único obrigatório e gera Pix
    const emailInput = container!.querySelector<HTMLInputElement>("#checkout-email")!;
    await setInputValue(emailInput, "renata@exemplo.com");
    const consentCheckbox = container!.querySelector<HTMLInputElement>("#checkout-consent")!;
    await act(async () => {
      consentCheckbox.click();
    });

    const generatePixBtn = container!.querySelector<HTMLButtonElement>("#btn-generate-pix")!;
    expect(generatePixBtn.disabled).toBe(false);

    await act(async () => {
      generatePixBtn.click();
    });

    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(emailSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "renata@exemplo.com",
        analysisAccepted: true,
        marketingOptIn: false,
      })
    );
    expect(container!.textContent).toContain("Seu Pix está pronto");
    expect(window.location.search).toContain("pedido=fnl_v1_e2e");

    // 4. Polling detecta pagamento confirmado e exibe relatório
    getSessionSpy.mockResolvedValue(deliveredSession);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100);
    });

    const fullText = container!.textContent || "";
    expect(fullText).toContain("Sua análise está pronta");
    expect(fullText).toContain("Copiar sugestão");

    // Ajuste #6: recomendações aparecem ANTES da Nota Applin; Gerador ATS aparece ANTES do opt-in de novidades
    const actionsPos = fullText.indexOf("Ação prioritária");
    const scorePos = fullText.indexOf("Nota Applin");
    const generatorPos = fullText.indexOf("Usar o Gerador de Currículo ATS gratuito");
    const optInPos = fullText.indexOf("Gostou da análise?");
    expect(actionsPos).toBeGreaterThan(-1);
    expect(scorePos).toBeGreaterThan(actionsPos);
    expect(generatorPos).toBeGreaterThan(-1);
    expect(optInPos).toBeGreaterThan(generatorPos);

    // Ajuste #5: clicar em "Copiar sugestão" copia o texto sugerido
    const copyBtn = Array.from(container!.querySelectorAll("button")).find((b) =>
      b.textContent?.includes("Copiar sugestão")
    )!;
    await act(async () => {
      copyBtn.click();
    });
    expect(writeTextSpy).toHaveBeenCalledWith(
      "Atuava como Assistente Administrativa organizando planilhas no Excel e rotinas de atendimento."
    );

    // Complemento #4: opt-in voluntário pós-venda
    const optInCheckbox = container!.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    await act(async () => {
      optInCheckbox.click();
    });
    const optInBtn = container!.querySelector<HTMLButtonElement>("#btn-optin")!;
    await act(async () => {
      optInBtn.click();
    });
    expect(optInSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        marketingOptIn: true,
        source: "post_purchase_report",
      })
    );
  });

  it("activates paste fallback immediately when PDF is scanned", async () => {
    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValueOnce(null);
    const scannedSpy = vi
      .spyOn(apiClient, "recordScannedPdfEvent")
      .mockResolvedValue(undefined);
    vi.spyOn(parser, "extractTextFromUpload").mockRejectedValue(
      new Error("Arquivo parece ser imagem escaneada.")
    );

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    const fileInput = container!.querySelector<HTMLInputElement>('input[type="file"]')!;
    const pdfFile = new File(["%PDF"], "escaneado.pdf", {
      type: "application/pdf",
    });
    Object.defineProperty(pdfFile, "arrayBuffer", {
      value: async () => new Uint8Array([37, 80, 68, 70]).buffer,
    });

    await act(async () => {
      Object.defineProperty(fileInput, "files", {
        value: [pdfFile],
        configurable: true,
      });
      fileInput.dispatchEvent(new Event("change", { bubbles: true }));
    });

    expect(scannedSpy).toHaveBeenCalledTimes(1);
    expect(container!.querySelector("#paste-resume-textarea")).not.toBeNull();
    expect(container!.textContent).toContain("imagem digitalizada");
  });

  it("restores Pix screen automatically on mobile reload when ?pedido= matches active session", async () => {
    window.history.replaceState({}, "", "/servicos/analisar-curriculo?pedido=fnl_mobile_rec");
    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValueOnce({
      funnelId: "fnl_mobile_rec",
      status: "aguardando_pix",
      nome: null,
      area: null,
      cidade: null,
      email: "mobile@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "cv.pdf",
      targetJob: null,
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: {
        paymentId: "mp_mob_1",
        amountBrl: 9.9,
        qrCode: "000201MOBILEPIX",
        qrCodeBase64: "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7",
        expiresAt: new Date(Date.now() + 15 * 60_000).toISOString(),
      },
      updatedAt: new Date().toISOString(),
    });

    await act(async () => {
      root!.render(<AnaliseHeroExperience />);
    });

    expect(container!.textContent).toContain("Seu Pix está pronto");
    expect(container!.querySelector("#btn-copy-pix")).not.toBeNull();
  });
});
