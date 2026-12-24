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

describe("FunnelChat v2.0 (Roteiro 9 Etapas com Micro-Dividendos & Pré-Checagem Local)", () => {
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

  it("guides user through PAS nome -> area + micro-dividend -> cidade + micro-dividend -> email -> upload local check -> vaga", async () => {
    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValue(null);
    vi.spyOn(parser, "extractTextFromUpload").mockResolvedValue(
      "Maria Silva maria@exemplo.com (11) 98888-7777 Experiência Profissional em Administrativo Formação Ensino Médio Habilidades Excel ".repeat(
        4
      )
    );

    const startSpy = vi.spyOn(apiClient, "startFunnelSession").mockResolvedValue({
      funnelId: "fnl_v2_chat",
      status: "iniciado",
      nome: "Maria",
      area: "Administrativo",
      cidade: "Campinas, SP",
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
      funnelId: "fnl_v2_chat",
      status: "email_capturado",
      nome: "Maria",
      area: "Administrativo",
      cidade: "Campinas, SP",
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

    // Etapa 1: Abertura conversacional com 3 opções rápidas
    expect(container!.textContent).toContain("Quero fazer o Raio-X do meu currículo");
    expect(container!.textContent).toContain("Como funciona a análise por R$ 9,90?");
    expect(container!.textContent).toContain("Já paguei e quero recuperar meu diagnóstico");

    const startOption = [...container!.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "Quero fazer o Raio-X do meu currículo"
    );
    await act(async () => {
      startOption!.click();
    });
    expect(container!.textContent).toContain("Como posso te chamar?");

    const nomeInput = container!.querySelector(
      'input[placeholder="Digite seu primeiro nome..."]'
    ) as HTMLInputElement;
    await setInputValue(nomeInput, "maria");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });

    // Etapa 2: Área + Micro-dividendo
    expect(container!.textContent).toContain("Prazer, Maria!");
    const areaChip = [...container!.querySelectorAll("button")].find(
      (b) => b.textContent?.trim() === "Administrativo"
    );
    await act(async () => {
      areaChip!.click();
    });
    expect(container!.textContent).toContain(
      "Para Administrativo, os filtros buscam clareza em rotinas de escritório"
    );

    // Etapa 3: Cidade + Micro-dividendo regional
    const cidadeInput = container!.querySelector(
      'input[placeholder="Ex.: Campinas, SP"]'
    ) as HTMLInputElement;
    await setInputValue(cidadeInput, "Campinas, SP");
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });
    expect(startSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("Anotado (Campinas, SP)");

    // Etapa 4: E-mail + LGPD (sem DeepSeek)
    expect(container!.textContent).not.toContain("DeepSeek");
    const emailInput = container!.querySelector(
      'input[type="email"]'
    ) as HTMLInputElement;
    await setInputValue(emailInput, "maria@exemplo.com");
    const checkboxes = container!.querySelectorAll('input[type="checkbox"]');
    await act(async () => {
      (checkboxes[0] as HTMLInputElement).click();
    });
    await act(async () => {
      container!.querySelector('button[type="submit"]')?.dispatchEvent(
        new MouseEvent("click", { bubbles: true })
      );
    });
    expect(emailSpy).toHaveBeenCalledTimes(1);

    // Etapa 5: Upload com pré-checagem local gratuita
    expect(container!.textContent).toContain("Escolher arquivo (PDF ou Word)");
    const fileInput = container!.querySelector(
      'input[type="file"]'
    ) as HTMLInputElement;
    const file = new File(["%PDF-1.4"], "Curriculo_Maria.pdf", {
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

    // Variação A: pré-checagem local + Etapa 6 (Vaga)
    expect(container!.textContent).toContain("Boa notícia, Maria:");
    expect(container!.textContent).toContain("palavras");
    expect(container!.textContent).toContain("Tenho uma vaga específica");
    expect(container!.textContent).toContain(
      "Fazer avaliação geral para Administrativo"
    );
  });

  it("renders Pix R$ 9,90 checkout when session is cv_recebido, generates Pix and transitions on paid polling", async () => {
    vi.useFakeTimers();

    const cvSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_pix_flow",
      status: "cv_recebido",
      nome: "Carlos",
      area: "Logística e Estoque",
      cidade: "Curitiba, PR",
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

    expect(container!.textContent).toContain("Desbloqueie seu Raio-X Completo");
    expect(container!.textContent).toContain("Gerar Pix e ver minha nota agora");

    const genBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Gerar Pix e ver minha nota agora")
    );
    expect(genBtn).toBeTruthy();

    await act(async () => {
      genBtn!.click();
    });

    expect(createPixSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("000201PIXTESTE990");
    expect(container!.textContent).toContain("Copiar código Pix");

    // Polling 3s confirma pagamento e entrega Etapa 9
    await act(async () => {
      await vi.advanceTimersByTimeAsync(3100);
    });

    expect(getSessionSpy).toHaveBeenCalledTimes(2);
    expect(container!.textContent).toContain("Pronto, Carlos!");
    expect(container!.textContent).toContain("82");
    expect(container!.textContent).toContain("No caminho certo");
    expect(container!.textContent).toContain("Expandir relatório / Imprimir");
  });

  it("chama resetFunnelSession ao clicar em Analisar outro currículo no checkout Pix", async () => {
    const aguardandoPixSession: apiClient.FunnelSessionDto = {
      funnelId: "fnl_pix_reset",
      status: "aguardando_pix",
      nome: "Carlos",
      area: "Logística",
      cidade: "Guarulhos, SP",
      email: "carlos@exemplo.com",
      consentimento: { analysisAccepted: true, marketingOptIn: false },
      resumeFilename: "Carlos_CV.pdf",
      targetJob: { mode: "skip" },
      analysisStage: "idle",
      analysisError: null,
      analysisPreview: null,
      pixPayment: {
        paymentId: "mp-reset-990",
        amountBrl: 9.9,
        qrCode: "000201PIXRESET",
        qrCodeBase64: "iVBORw0KGgo=",
        expiresAt: new Date(Date.now() + 30 * 60 * 1000).toISOString(),
      },
      updatedAt: new Date().toISOString(),
    };

    vi.spyOn(apiClient, "getFunnelSession").mockResolvedValueOnce(
      aguardandoPixSession
    );
    const resetSpy = vi
      .spyOn(apiClient, "resetFunnelSession")
      .mockResolvedValue(undefined);

    await act(async () => {
      root!.render(<FunnelChat />);
    });

    expect(container!.textContent).toContain("000201PIXRESET");
    const resetBtn = [...container!.querySelectorAll("button")].find((b) =>
      b.textContent?.includes("Analisar outro currículo / Iniciar nova análise")
    );
    expect(resetBtn).toBeTruthy();

    await act(async () => {
      resetBtn!.click();
    });

    expect(resetSpy).toHaveBeenCalledTimes(1);
    expect(container!.textContent).toContain("Quero fazer o Raio-X do meu currículo");
  });

  it("renders bot avatar icon alongside bot messages inside the conversation log", async () => {
    await act(async () => {
      root!.render(<FunnelChat />);
    });

    const log = container!.querySelector('[role="log"]');
    expect(log).not.toBeNull();
    const messageAvatars = log!.querySelectorAll(
      'img[src="/images/assistente-applin.webp"]'
    );
    expect(messageAvatars.length).toBeGreaterThanOrEqual(1);

    const header = container!.querySelector("header");
    expect(header?.textContent).toContain("Assistente Applin");
    expect(header?.textContent).not.toContain("Online agora");
  });
});
