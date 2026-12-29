import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import * as posthog from "@/lib/analytics/posthog";
import {
  BlogExampleBox,
  BlogInlineLink,
  BlogChecklist,
  BlogComparisonTable,
  copyToClipboard,
  extractTextFromElement,
} from "./BlogContentBlocks";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("BlogContentBlocks", () => {
  let container: HTMLDivElement | null = null;

  beforeEach(() => {
    container = document.createElement("div");
    document.body.appendChild(container);
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    if (container && container.parentNode) {
      container.parentNode.removeChild(container);
    }
    container = null;
    vi.useRealTimers();
  });

  describe("BlogExampleBox — Static Rendering & A11y", () => {
    it("renders title, content, copy button and accessible attributes", () => {
      const html = renderToStaticMarkup(
        <BlogExampleBox title="Modelo de Mensagem para WhatsApp">
          <p>Olá, tudo bem? Gostaria de enviar meu currículo para a vaga aberta.</p>
        </BlogExampleBox>
      );

      expect(html).toContain("Modelo de Mensagem para WhatsApp");
      expect(html).toContain("Olá, tudo bem? Gostaria de enviar meu currículo para a vaga aberta.");
      expect(html.match(/>Copiar</g)).toHaveLength(1);
      expect(html).toContain("min-h-[44px]");
      expect(html).toContain("bg-[#0A2540] text-white");
      expect(html).toContain('aria-label="Copiar: Modelo de Mensagem para WhatsApp"');
      expect(html).toContain("rounded-xl border border-slate-200/90 bg-white");
      expect(html).not.toContain("border-l-4");
      expect(html).toContain('aria-live="polite"');
    });

    it("supports custom copyLabel prop", () => {
      const html = renderToStaticMarkup(
        <BlogExampleBox
          title="Exemplo com label customizado"
          copyLabel="Copiar Texto Pronto"
        >
          <p>Conteúdo do modelo customizado.</p>
        </BlogExampleBox>
      );

      expect(html).toContain("Copiar Texto Pronto");
    });
  });

  describe("BlogExampleBox — Interactive Click & Clipboard", () => {
    it("copies copyText to navigator.clipboard and displays temporary feedback for 2s", async () => {
      vi.useFakeTimers();
      const track = vi.spyOn(posthog, "trackEditorialCopy").mockImplementation(() => {});

      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(
          <BlogExampleBox
            title="Modelo de Apresentação"
            articleSlug="curriculo-teste"
            resource="resume"
            copyText="Texto limpo e formatado para a área de transferência"
          >
            <p>Texto visual renderizado no browser</p>
          </BlogExampleBox>
        );
      });

      const copyButton = container!.querySelector("button") as HTMLButtonElement;
      expect(copyButton).not.toBeNull();
      expect(copyButton.textContent).toContain("Copiar");

      // Clica no botão de cópia
      await act(async () => {
        copyButton.click();
        await Promise.resolve();
      });

      expect(writeTextMock).toHaveBeenCalledWith(
        "Texto limpo e formatado para a área de transferência"
      );

      expect(track).toHaveBeenCalledExactlyOnceWith("editorial_copy_success", "curriculo-teste", "resume");

      // Feedback imediato "Copiado" e aria-label atualizada
      expect(copyButton.textContent).toContain("Copiado");
      expect(container!.textContent).toContain("Exemplo copiado para a área de transferência");

      // Avança 1.9s (ainda deve estar no estado copiado)
      act(() => {
        vi.advanceTimersByTime(1900);
      });
      expect(copyButton.textContent).toContain("Copiado");

      // Avança mais 200ms (totalizando > 2s): volta ao estado padrão
      act(() => {
        vi.advanceTimersByTime(200);
      });
      expect(copyButton.textContent).toContain("Copiar");

      act(() => root.unmount());
    });

    it("falls back to extracting DOM paragraphs when copyText is omitted", async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(
          <BlogExampleBox title="Exemplo sem prop copyText">
            <p>Primeiro parágrafo do exemplo.</p>
            <p>Segundo parágrafo com mais detalhes.</p>
          </BlogExampleBox>
        );
      });

      const copyButton = container!.querySelector("button") as HTMLButtonElement;
      await act(async () => {
        copyButton.click();
        await Promise.resolve();
      });

      expect(writeTextMock).toHaveBeenCalledWith(
        "Primeiro parágrafo do exemplo.\n\nSegundo parágrafo com mais detalhes."
      );
      expect(copyButton.textContent).toContain("Copiado");

      act(() => root.unmount());
    });

    it("uses execCommand fallback when navigator.clipboard is unavailable", async () => {
      // Remove navigator.clipboard para simular navegadores legados ou contextos restritos
      const originalClipboard = navigator.clipboard;
      delete (navigator as unknown as { clipboard?: unknown }).clipboard;

      const execCommandMock = vi.fn().mockReturnValue(true);
      document.execCommand = execCommandMock;

      const root = createRoot(container!);
      await act(async () => {
        root.render(
          <BlogExampleBox title="Exemplo Legado" copyText="Texto copiado via execCommand">
            <p>Texto</p>
          </BlogExampleBox>
        );
      });

      const copyButton = container!.querySelector("button") as HTMLButtonElement;
      await act(async () => {
        copyButton.click();
        await Promise.resolve();
      });

      expect(execCommandMock).toHaveBeenCalledWith("copy");
      expect(copyButton.textContent).toContain("Copiado");

      act(() => root.unmount());
      Object.assign(navigator, { clipboard: originalClipboard });
    });
  });

  describe("Utility functions: extractTextFromElement & copyToClipboard", () => {
    it("extracts clean text joining multiple paragraphs", () => {
      const div = document.createElement("div");
      div.innerHTML = "<p>Linha 1</p><p>Linha 2</p>";
      const result = extractTextFromElement(div);
      expect(result).toBe("Linha 1\n\nLinha 2");
    });

    it("returns false from copyToClipboard when text is empty", async () => {
      const result = await copyToClipboard("");
      expect(result).toBe(false);
    });
  });

  describe("Regression: Other BlogContentBlocks components", () => {
    it("renders BlogInlineLink with internal article reference and normal path", () => {
      const articleHtml = renderToStaticMarkup(
        <BlogInlineLink articleId="ai-resume-writing">
          Ver Guia com IA
        </BlogInlineLink>
      );
      expect(articleHtml).toContain('href="/blog/curriculo-com-ia"');
      expect(articleHtml).toContain("Ver Guia com IA");

      const pathHtml = renderToStaticMarkup(
        <BlogInlineLink href="/#feed-artigos">Ir para Blog</BlogInlineLink>
      );
      expect(pathHtml).toContain('href="/#feed-artigos"');
      expect(pathHtml).toContain("Ir para Blog");
    });

    it("renders BlogChecklist as a plain list in the reading flow", () => {
      const html = renderToStaticMarkup(
        <BlogChecklist items={["Item 1", "Item 2"]} />
      );
      expect(html).toContain("Item 1");
      expect(html).toContain("Item 2");
      expect(html).toContain("<ul");
      expect(html).toContain("list-disc");
      expect(html).not.toContain("bg-");
      expect(html).not.toContain("shadow-");
    });

    it("renders BlogComparisonTable with recommended and avoid columns", () => {
      const html = renderToStaticMarkup(
        <BlogComparisonTable
          rows={[
            {
              label: "Formato do Arquivo",
              recommended: "PDF padrão",
              avoid: "DOCX sem formatação",
            },
          ]}
        />
      );
      expect(html).toContain("Formato do Arquivo");
      expect(html).toContain("PDF padrão");
      expect(html).toContain("DOCX sem formatação");
      expect(html).toContain("border-article-divider");
      expect(html).toContain("border-[#0A2540]");
      expect(html).toContain("border-[#BA2221]");
      expect(html).not.toMatch(/shadow-/);
    });
  });
});
