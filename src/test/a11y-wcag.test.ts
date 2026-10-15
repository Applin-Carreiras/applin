import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { contrastRatio, meetsWCAG_AA } from "@/lib/editorial/contrast";

describe("WCAG 2.2 AA Accessibility & Structural Integrity", () => {
  it("enforces skip-link in AppRootLayout pointing to #main-content", () => {
    const layout = fs.readFileSync(path.resolve(__dirname, "../app/AppRootLayout.tsx"), "utf8");
    expect(layout).toContain('href="#main-content"');
    expect(layout).toContain("sr-only focus:not-sr-only");
    expect(layout).toContain("Pular para o conteúdo principal");
  });

  it("enforces id='main-content' on editorial and landing page main tags", () => {
    const editorialLayout = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/(editorial)/layout.tsx"), "utf8");
    expect(editorialLayout).toContain('<main id="main-content"');

    const landing = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/(institutional)/InstitutionalLandingClient.tsx"), "utf8");
    expect(landing).toContain('<main id="main-content">');

    const authorPage = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/autor/[author]/page.tsx"), "utf8");
    expect(authorPage).toContain('<main id="main-content"');
  });

  it("guarantees footer muted contrast ratio meets WCAG AA (>= 4.5:1)", () => {
    const css = fs.readFileSync(path.resolve(__dirname, "../app/globals.css"), "utf8");
    expect(css).toMatch(/--footer-muted:\s*#D1D1D3/i);
    expect(css).toMatch(/--footer-bg:\s*#48484A/i);

    const ratio = contrastRatio("#D1D1D3", "#48484A");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(meetsWCAG_AA("#D1D1D3", "#48484A")).toBe(true);
  });

  it("does not use h3 in BlogAuthorCard to maintain heading hierarchy after h1", () => {
    const authorCard = fs.readFileSync(path.resolve(__dirname, "../components/blog/BlogAuthorCard.tsx"), "utf8");
    expect(authorCard).not.toContain("<h3");
    expect(authorCard).toContain('<p className="text-base font-semibold">');
  });

  it("provides accessible name on service select buttons in ServicesCatalogFlow", () => {
    const catalog = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/(institutional)/servicos/ServicesCatalogFlow.tsx"), "utf8");
    expect(catalog).toContain("aria-label={`Selecionar serviço: ${service.title}`}");
  });

  it("does not duplicate 'Ver serviços' in central navigation list of RootHeader", () => {
    const header = fs.readFileSync(path.resolve(__dirname, "../components/layout/RootHeader.tsx"), "utf8");
    expect(header).not.toMatch(/navLinks:\s*NavLink\[\]\s*=\s*\[[^\]]*href:\s*"\/servicos",\s*label:\s*"Ver serviços"/);
  });

  it("enforces single H1 on Home Page (ServicesCatalogFlow uses h2)", () => {
    const catalog = fs.readFileSync(path.resolve(__dirname, "../app/(pt)/(institutional)/servicos/ServicesCatalogFlow.tsx"), "utf8");
    expect(catalog).not.toContain("<h1");
    expect(catalog).toContain("<h2");
  });
});
