import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, meetsWCAG_AA } from "@/lib/editorial/contrast";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import WhatsAppMessageCopyBox from "@/components/editorial/WhatsAppMessageCopyBox";

describe("WCAG 2.2 AA Accessibility & Structural Integrity", () => {
  it("enforces skip-link in AppRootLayout pointing to #main-content", () => {
    const layout = fs.readFileSync(path.resolve(__dirname, "../app/AppRootLayout.tsx"), "utf8");
    expect(layout).toContain('href="#main-content"');
    expect(layout).toContain("sr-only focus:not-sr-only");
    expect(layout).toContain("Pular para o conteúdo principal");
  });

  it("enforces id='main-content' on unified pt root layout main tag", () => {
    const rootLayout = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/layout.tsx"), "utf8");
    expect(rootLayout).toContain('<main id="main-content"');
  });

  it("guarantees footer muted contrast ratio meets WCAG AA (>= 4.5:1)", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../app/globals.css"), "utf8");
    expect(css).toMatch(/--footer-muted:\s*#(D1D1D3|D1D5DB)/i);
    expect(css).toMatch(/--footer-bg:\s*#0A2540/i);

    const ratio = contrastRatio("#D1D5DB", "#0A2540");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(meetsWCAG_AA("#D1D5DB", "#0A2540")).toBe(true);
  });

  it("does not use h3 in BlogAuthorCard to maintain heading hierarchy after h1", () => {
    const authorCard = fs.readFileSync(path.resolve(__dirname, "../components/blog/BlogAuthorCard.tsx"), "utf8");
    expect(authorCard).not.toContain("<h3");
    expect(authorCard).toContain('<p className="text-base font-semibold">');
  });

  it("enforces proper heading hierarchy in EditorialClusterSection (h2 for section)", () => {
    const clusterSection = fs.readFileSync(path.resolve(__dirname, "../components/editorial/EditorialClusterSection.tsx"), "utf8");
    expect(clusterSection).not.toContain("<h1");
    expect(clusterSection).toContain("<h2");
  });

  it("does not contain commercial 'Ver serviços' CTA buttons in RootHeader", () => {
    const header = fs.readFileSync(path.resolve(__dirname, "../components/layout/RootHeader.tsx"), "utf8");
    expect(header).not.toContain("Ver serviços");
    expect(header).not.toContain("Falar no WhatsApp");
  });

  it("ensures mobile drawer interactive elements meet 44px touch target guidelines", () => {
    const header = fs.readFileSync(path.resolve(__dirname, "../components/layout/RootHeader.tsx"), "utf8");
    expect(header).toContain("min-h-[44px]");
  });

  it("ensures footer transparency note does not contain commercial resume services references", () => {
    const footer = fs.readFileSync(path.resolve(__dirname, "../components/layout/Footer.tsx"), "utf8");
    expect(footer).not.toContain("comercializa serviços de elaboração e otimização de currículo");
    expect(footer).toContain("publicação independente dedicada");
  });

  it("enforces WCAG 2.2 AA accessibility and non-commercial guards on WhatsAppMessageCopyBox (Issue #145)", () => {
    const html = renderToStaticMarkup(createElement(WhatsAppMessageCopyBox, { messageText: "Olá! Segue meu currículo." }));
    expect(html).toContain("min-h-[44px]");
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-label="Copiar mensagem: Mensagem pronta para WhatsApp"');
    expect(html).toContain("sm:text-base");
    expect(html).not.toContain("https://wa.me");
    expect(html).not.toContain("api.whatsapp.com");
  });
});
