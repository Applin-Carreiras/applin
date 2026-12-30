import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import ResumeAnalyzer from "./ResumeAnalyzer";

describe("Analisador gratuito", () => {
  let container: HTMLDivElement;
  let root: ReturnType<typeof createRoot>;

  beforeEach(async () => {
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    vi.stubGlobal("requestAnimationFrame", vi.fn());
    vi.stubGlobal("fetch", vi.fn());
    container = document.createElement("div");
    document.body.append(container);
    root = createRoot(container);
    await act(async () => root.render(<ResumeAnalyzer />));
  });

  afterEach(async () => {
    await act(async () => root.unmount());
    container.remove();
    vi.unstubAllGlobals();
  });

  async function click(label: string) {
    const button = [...container.querySelectorAll("button")].find((el) => el.textContent === label);
    expect(button).toBeDefined();
    await act(async () => button!.click());
  }

  it("mostra o resultado completo localmente e limpa os dados ao recomeçar", async () => {
    await click("Colar texto");
    container.querySelector<HTMLTextAreaElement>("#resume-text")!.value =
      "Maria Silva maria@example.org. Objetivo: primeiro emprego em loja. Ensino médio completo. Habilidades: Excel, organização de arquivos e atendimento presencial ao público.";
    container.querySelector<HTMLTextAreaElement>("#resume-job")!.value = "Excel, estoque";
    await click("Analisar meu currículo grátis");
    const report = container.querySelector("#resume-report")!;
    expect(report.textContent).toContain("primeiro emprego");
    expect(report.textContent).toContain("estoque");
    expect(report.textContent).toContain("telefone");
    expect(report.textContent).not.toContain("maria@example.org");
    expect(report.closest('[data-clarity-mask="true"]')).toBeTruthy();
    expect(container.querySelectorAll('input[type="email"]')).toHaveLength(1);
    expect(container.querySelector('input[type="file"]')).toBeNull();
    await click("Analisar outro currículo");
    expect(container.querySelector("#resume-report")).toBeNull();
    await click("Colar texto");
    expect([...container.querySelectorAll("textarea")].every((el) => !el.value)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
  });

  async function subscribe() {
    expect(container.querySelector('input[type="email"]')).toBeNull();
    await click("Colar texto");
    container.querySelector<HTMLTextAreaElement>("#resume-text")!.value =
      "Maria Silva privado@example.org. Objetivo: primeiro emprego em loja. Ensino médio completo. Habilidades: Excel, organização de arquivos e atendimento presencial ao público.";
    container.querySelector<HTMLTextAreaElement>("#resume-job")!.value = "logisticaexclusiva";
    await click("Analisar meu currículo grátis");
    const input = container.querySelector<HTMLInputElement>('input[type="email"]')!;
    expect(input.value).toBe("");
    expect(fetch).not.toHaveBeenCalled();
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "Dicas@example.org");
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await click("Quero receber dicas");
  }

  it("inscreve apenas por ação explícita, sem dados do currículo ou da vaga", async () => {
    vi.mocked(fetch).mockResolvedValue(Response.json({ success: true, status: "active", leadId: "test" }, { status: 201 }));
    await subscribe();
    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, init] = vi.mocked(fetch).mock.calls[0];
    expect(url).toBe("/api/leads");
    expect(init?.method).toBe("POST");
    expect(JSON.parse(String(init?.body))).toEqual({
      email: "dicas@example.org", leadIntent: "tools_updates", captureVariant: "updates",
      sourcePageType: "tool", sourceSlug: "analisador-curriculo", consentAccepted: true,
      newsletterOptIn: true, whatsappOptIn: false, consentTextVersion: "2026-12-23",
    });
    expect(container.textContent).toContain("Inscrição confirmada");
    expect(container.textContent).toContain("logisticaexclusiva");
  });

  it.each(["offline", "500", "unsubscribed"])("preserva o diagnóstico e o reinício em falha %s", async mode => {
    if (mode === "offline") vi.mocked(fetch).mockRejectedValue(new Error("offline"));
    else vi.mocked(fetch).mockResolvedValue(Response.json(
      { success: true, status: "unsubscribed", leadId: "test" },
      { status: mode === "500" ? 500 : 200 },
    ));
    await subscribe();
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("confirmar");
    expect(container.textContent).toContain("logisticaexclusiva");
    expect(localStorage.getItem("applin_offline_leads_v1")).toBeNull();
    await click("Analisar outro currículo");
    expect(container.querySelector("#resume-report")).toBeNull();
  });

  it("recusa um arquivo inválido e permite tentar novamente sem atribuir nota", async () => {
    const input = container.querySelector("input")!;
    Object.defineProperty(input, "files", { value: [new File(["x"], "teste.zip")] });
    await click("Analisar meu currículo grátis");
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("PDF ou Word");
    await click("Colar texto");
    expect(container.querySelector('[role="alert"]')).toBeNull();
    await click("Analisar meu currículo grátis");
    expect(container.querySelector('[role="alert"]')?.textContent).toContain("curto");
    expect(container.querySelector("#resume-report")).toBeNull();
    expect(fetch).not.toHaveBeenCalled();
  });
});
