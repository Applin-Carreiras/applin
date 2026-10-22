import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import FreeResourcesPage, { metadata } from "./page";
import FreeResourcesClient, { CHECKLIST_ITEMS } from "@/components/editorial/FreeResourcesClient";
import Footer from "@/components/layout/Footer";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Recursos Gratuitos: Modelos DOCX e Checklist ATS (Issue #105)", () => {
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

  describe("Metadados Canônicos e SEO On-Page", () => {
    it("possui metadados canônicos completos com limites estritos de caracteres", () => {
      const canonical = metadata.alternates?.canonical;
      expect(canonical).toBe("https://applin.com.br/recursos-gratuitos");

      const title = String(metadata.title);
      expect(title).toContain("Modelos de Currículo DOCX e Checklist ATS Gratuitos");
      expect(title.length).toBeLessThanOrEqual(60);

      const description = String(metadata.description);
      expect(description.length).toBeGreaterThanOrEqual(140);
      expect(description.length).toBeLessThanOrEqual(160);

      expect(metadata.robots).toMatchObject({
        index: true,
        follow: true,
      });

      expect(metadata.openGraph).toMatchObject({
        type: "website",
        url: "https://applin.com.br/recursos-gratuitos",
        siteName: "Applin",
        locale: "pt_BR",
      });
    });

    it("renderiza StructuredData com WebPage e BreadcrumbList apontando para a rota canônica", () => {
      const html = renderToStaticMarkup(<FreeResourcesPage />);
      expect(html).toContain("https://applin.com.br/recursos-gratuitos#webpage");
      expect(html).toContain("BreadcrumbList");
      expect(html).toContain("Recursos Gratuitos");
    });
  });

  describe("Renderização Estática da Página e Componentes", () => {
    it("renderiza os 15 itens do checklist e as seções obrigatórias", () => {
      const html = renderToStaticMarkup(<FreeResourcesClient />);

      // Título H1
      expect(html).toContain("Modelos de Currículo DOCX e Checklist de Triagem ATS");

      // 15 itens na lista do checklist
      expect(CHECKLIST_ITEMS.length).toBe(15);
      for (const item of CHECKLIST_ITEMS) {
        expect(html).toContain(item.title);
      }

      // Link de download do modelo DOCX
      expect(html).toContain('href="/downloads/modelo-curriculo-ats-padrao.docx"');
      expect(html).toContain('download="modelo-curriculo-ats-padrao.docx"');

      // Botão de impressão em PDF
      expect(html).toContain("Imprimir em PDF");

      // Compartilhamento leve via WhatsApp e Dúvidas com a redação
      expect(html).toContain("Compartilhar no WhatsApp");
      expect(html).toContain("https://api.whatsapp.com/send?text=");
      expect(html).toContain('href="/contato-redacao"');
    });

    it("possui link para /recursos-gratuitos na coluna Editorial do Footer", () => {
      const footerHtml = renderToStaticMarkup(<Footer />);
      expect(footerHtml).toContain('href="/recursos-gratuitos"');
      expect(footerHtml).toContain("Modelos e Recursos Gratuitos");
    });
  });

  describe("Interatividade do Checklist no DOM (jsdom)", () => {
    it("marca e desmarca itens alterando aria-checked e atualizando a barra de progresso", async () => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(<FreeResourcesClient />);
      });

      const checkboxes = container!.querySelectorAll('[role="checkbox"]');
      expect(checkboxes.length).toBe(15);

      const progressbar = container!.querySelector('[role="progressbar"]');
      expect(progressbar).toBeDefined();
      expect(progressbar?.getAttribute("aria-valuenow")).toBe("0");

      // Clica no primeiro item
      const firstItem = checkboxes[0] as HTMLElement;
      expect(firstItem.getAttribute("aria-checked")).toBe("false");

      await act(async () => {
        firstItem.click();
      });

      expect(firstItem.getAttribute("aria-checked")).toBe("true");
      expect(progressbar?.getAttribute("aria-valuenow")).toBe("7"); // 1/15 = ~6.67% -> 7%

      root.unmount();
    });

    it("aciona 'Marcar Todos' e 'Limpar Seleção' com precisão", async () => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(<FreeResourcesClient />);
      });

      const markAllButton = container!.querySelector(
        '[data-testid="mark-all-button"]'
      ) as HTMLButtonElement;
      expect(markAllButton).toBeDefined();

      // Marcar todos
      await act(async () => {
        markAllButton.click();
      });

      const progressbar = container!.querySelector('[role="progressbar"]');
      expect(progressbar?.getAttribute("aria-valuenow")).toBe("100");
      expect(container?.textContent).toContain("15 de 15 verificados (100%)");

      // Limpar seleção
      await act(async () => {
        markAllButton.click();
      });

      expect(progressbar?.getAttribute("aria-valuenow")).toBe("0");
      expect(container?.textContent).toContain("0 de 15 verificados (0%)");

      root.unmount();
    });

    it("aciona window.print() ao clicar no botão de impressão", async () => {
      const printSpy = vi.spyOn(window, "print").mockImplementation(() => {});

      const root = createRoot(container!);
      await act(async () => {
        root.render(<FreeResourcesClient />);
      });

      const printButton = container!.querySelector(
        '[data-testid="print-checklist-button"]'
      ) as HTMLButtonElement;
      expect(printButton).toBeDefined();

      await act(async () => {
        printButton.click();
      });

      expect(printSpy).toHaveBeenCalledTimes(1);

      root.unmount();
    });

    it("copia a estrutura do modelo ao clicar em Copiar Estrutura", async () => {
      const writeTextMock = vi.fn().mockResolvedValue(undefined);
      Object.assign(navigator, {
        clipboard: {
          writeText: writeTextMock,
        },
      });

      const root = createRoot(container!);
      await act(async () => {
        root.render(<FreeResourcesClient />);
      });

      const copyButton = Array.from(container!.querySelectorAll("button")).find((btn) =>
        btn.textContent?.includes("Copiar Estrutura")
      );
      expect(copyButton).toBeDefined();

      await act(async () => {
        copyButton?.click();
      });

      expect(writeTextMock).toHaveBeenCalledTimes(1);
      expect(writeTextMock.mock.calls[0][0]).toContain("SEU NOME COMPLETO");
      expect(writeTextMock.mock.calls[0][0]).toContain("OBJETIVO PROFISSIONAL");

      root.unmount();
    });
  });
});
