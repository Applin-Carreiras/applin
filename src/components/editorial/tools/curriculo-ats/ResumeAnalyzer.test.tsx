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
    expect(container.querySelector("form")).toBeNull();
    await click("Analisar outro currículo");
    expect(container.querySelector("#resume-report")).toBeNull();
    await click("Colar texto");
    expect([...container.querySelectorAll("textarea")].every((el) => !el.value)).toBe(true);
    expect(fetch).not.toHaveBeenCalled();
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
