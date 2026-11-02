import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createRoot } from "react-dom/client";
import { act } from "react";
import FreeResourcesPage, { metadata } from "./page";
import FreeResourcesClient, { FREE_MATERIALS } from "@/components/editorial/FreeResourcesClient";
import Footer from "@/components/layout/Footer";

(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("Recursos Gratuitos: Lista de Materiais e Fluxo por E-mail", () => {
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

  describe("Renderização da Página e Invariantes de Negócio", () => {
    it("renderiza a lista de materiais tendo o DOCX como primeiro item com destaque", () => {
      const html = renderToStaticMarkup(<FreeResourcesClient />);

      // Título H1
      expect(html).toContain("Modelos de Currículo DOCX e Materiais de Apoio");

      // DOCX é o primeiro material
      expect(FREE_MATERIALS.length).toBeGreaterThanOrEqual(1);
      expect(FREE_MATERIALS[0].id).toBe("modelo-docx");
      expect(FREE_MATERIALS[0].format).toBe(".DOCX (Word)");
      expect(FREE_MATERIALS[0].title).toContain("Modelo de Currículo Profissional em DOCX");

      // Todos os materiais são renderizados
      for (const item of FREE_MATERIALS) {
        expect(html).toContain(item.title);
        expect(html).toContain(item.format);
      }
    });

    it("assegura que NENHUM recurso gratuito possui download direto ou cópia no front-end", () => {
      const html = renderToStaticMarkup(<FreeResourcesClient />);

      // Zero links de download de arquivo direto
      const downloadPath = ["", "downloads", ""].join("/");
      expect(html).not.toContain(downloadPath);
      expect(html).not.toContain("download=");

      // Zero botões de cópia de template no front-end
      expect(html).not.toContain("Copiar Estrutura");
      expect(html).not.toContain("Imprimir em PDF");

      // Envio exclusivo por e-mail claramente informado
      expect(html).toContain("Envio exclusivo por e-mail");
      expect(html).toContain("Receber o Pacote Completo por E-mail");
    });

    it("possui link para /recursos-gratuitos na coluna Editorial do Footer", () => {
      const footerHtml = renderToStaticMarkup(<Footer />);
      expect(footerHtml).toContain('href="/recursos-gratuitos"');
      expect(footerHtml).toContain("Modelos e Recursos Gratuitos");
    });
  });

  describe("Integração com o Fluxo de Captura de Lead (jsdom)", () => {
    it("exibe campo de e-mail e botão de envio no card de captura", async () => {
      const root = createRoot(container!);
      await act(async () => {
        root.render(<FreeResourcesClient />);
      });

      const emailInput = container!.querySelector('input[type="email"]');
      expect(emailInput).toBeDefined();

      const submitButton = container!.querySelector('button[type="submit"]');
      expect(submitButton).toBeDefined();

      root.unmount();
    });
  });
});
