import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import * as posthog from "@/lib/analytics/posthog";
import WhatsAppMessageCopyBox from "./WhatsAppMessageCopyBox";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const sampleMessage =
  "Olá! Me chamo [Seu Nome] e envio meu currículo para a vaga de [Função].";

describe("WhatsAppMessageCopyBox (WCAG 2.2 AAA & Senior Usability)", () => {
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

  it("renders unified compact message card with placeholders highlighted and optional instructions", () => {
    const html = renderToStaticMarkup(
      <WhatsAppMessageCopyBox
        title="Modelo para WhatsApp"
        roleContext="Vaga de Porteiro"
        messageText={sampleMessage}
        instructions="Copie e envie ao contratante."
      />
    );

    expect(html).toContain("Modelo para WhatsApp");
    expect(html).toContain("Vaga de Porteiro");
    expect(html).toContain("[Seu Nome]");
    expect(html).toContain("[Função]");
    expect(html).toContain("decoration-dashed");
    expect(html).toContain("Copie e envie ao contratante.");
    expect(html).toContain("min-h-[44px]");
    expect(html).toContain('aria-label="Copiar mensagem: Modelo para WhatsApp"');
    expect(html).toContain("rounded-xl border border-slate-200/90 bg-white");
    expect(html).not.toMatch(/shadow-|border-l-/);
    expect(html).toContain('aria-live="polite"');
    // Non-commercial guard: must not contain wa.me or commercial chat
    expect(html).not.toContain("https://wa.me");
    expect(html).not.toContain("api.whatsapp.com");

    const withoutInstructionsHtml = renderToStaticMarkup(
      <WhatsAppMessageCopyBox
        title="Mensagem para setor pessoal"
        messageText={sampleMessage}
      />
    );
    expect(withoutInstructionsHtml).not.toContain("recrutador");
  });

  it("handles copy action via navigator.clipboard and updates feedback state", async () => {
    const writeTextMock = vi.fn().mockResolvedValue(undefined);
    Object.assign(navigator, {
      clipboard: {
        writeText: writeTextMock,
      },
    });

    const root = createRoot(container!);
    await act(async () => {
      root.render(
        <WhatsAppMessageCopyBox
          title="Modelo Teste"
          messageText={sampleMessage}
        />
      );
    });

    const button = container!.querySelector("button") as HTMLButtonElement;
    expect(button).not.toBeNull();
    expect(button.textContent).toContain("Copiar");

    await act(async () => {
      button.click();
    });

    expect(writeTextMock).toHaveBeenCalledWith(sampleMessage);
    expect(button.textContent).toContain("Copiado");

    const statusRegion = container!.querySelector('[role="status"]');
    expect(statusRegion?.textContent).toContain("Mensagem copiada para o seu celular!");

    act(() => root.unmount());
  });

  it("falls back gracefully when navigator.clipboard is not available", async () => {
    // Simula ambiente sem clipboard API moderna
    const originalClipboard = navigator.clipboard;
    // @ts-expect-error simulação de ausência
    delete navigator.clipboard;

    const execCommandMock = vi.fn().mockReturnValue(true);
    document.execCommand = execCommandMock;

    const root = createRoot(container!);
    await act(async () => {
      root.render(
        <WhatsAppMessageCopyBox
          title="Modelo Fallback"
          messageText={sampleMessage}
        />
      );
    });

    const button = container!.querySelector("button") as HTMLButtonElement;
    await act(async () => {
      button.click();
    });

    expect(execCommandMock).toHaveBeenCalledWith("copy");
    expect(button.textContent).toContain("Copiado");

    // Restaura
    Object.defineProperty(navigator, "clipboard", {
      value: originalClipboard,
      configurable: true,
    });
    act(() => root.unmount());
  });
  it("reports clipboard failure without tracking a successful copy", async () => {
    const track = vi.spyOn(posthog, "trackEditorialCopy").mockImplementation(() => {});
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: vi.fn().mockRejectedValue(new Error("Clipboard denied")) },
      configurable: true,
    });
    document.execCommand = vi.fn().mockReturnValue(false);
    const root = createRoot(container!);

    await act(async () => {
      root.render(<WhatsAppMessageCopyBox messageText={sampleMessage} articleSlug="curriculo-teste" />);
    });
    await act(async () => {
      container!.querySelector("button")!.click();
    });

    expect(container!.querySelector("button")?.textContent).toBe("Copiar");
    expect(container!.querySelector('[role="status"]')?.textContent).toContain("copiar manualmente");
    expect(document.querySelector('textarea[aria-hidden="true"]')).toBeNull();
    expect(track).not.toHaveBeenCalled();
    act(() => root.unmount());
  });

});
