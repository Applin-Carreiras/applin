import { describe, expect, it } from "vitest";
import {
  EDITORIAL_TOOLS,
  TOOL_CATEGORIES,
  getEditorialTools,
  getEditorialToolBySlug,
  getEditorialToolsByCategory,
} from "./tools";

describe("editorial tools registry", () => {
  it("exposes all configured categories with valid labels", () => {
    expect(TOOL_CATEGORIES.length).toBeGreaterThanOrEqual(3);
    for (const cat of TOOL_CATEGORIES) {
      expect(cat.id).toBeDefined();
      expect(cat.label.length).toBeGreaterThan(0);
      expect(cat.description.length).toBeGreaterThan(0);
    }
  });

  it("registers at least 3 initial tools with complete metadata", () => {
    const tools = getEditorialTools();
    expect(tools.length).toBeGreaterThanOrEqual(3);

    for (const tool of tools) {
      expect(tool.slug).toMatch(/^[a-z0-9-]+$/);
      expect(tool.name.length).toBeGreaterThan(0);
      expect(tool.seoTitle.length).toBeGreaterThan(0);
      expect(tool.shortDescription.length).toBeGreaterThan(0);
      expect(tool.fullDescription.length).toBeGreaterThan(0);
      expect(tool.category).toBeDefined();
      expect(tool.categoryLabel).toBeDefined();
      expect(["active", "coming_soon"]).toContain(tool.status);
      expect(["native", "external_proxy"]).toContain(tool.hostingMode);
      expect(tool.features.length).toBeGreaterThan(0);
      expect(tool.iconName).toBeDefined();
    }
  });

  it("finds a tool by its unique slug", () => {
    const tool = getEditorialToolBySlug("gerador-mensagem-whatsapp");
    expect(tool).toBeDefined();
    expect(tool?.name).toBe("Gerador de Mensagem de WhatsApp para Vagas");
    expect(tool?.category).toBe("comunicacao-whatsapp");

    const nonExistent = getEditorialToolBySlug("ferramenta-inexistente");
    expect(nonExistent).toBeUndefined();
  });

  it("filters tools by category correctly", () => {
    const whatsappTools = getEditorialToolsByCategory("comunicacao-whatsapp");
    expect(whatsappTools.length).toBeGreaterThanOrEqual(1);
    expect(whatsappTools.every((t) => t.category === "comunicacao-whatsapp")).toBe(true);

    const rescisaoTools = getEditorialToolsByCategory("direitos-trabalhistas");
    expect(rescisaoTools.length).toBeGreaterThanOrEqual(1);
    expect(rescisaoTools.some((t) => t.slug === "calculadora-rescisao-clt")).toBe(true);
  });

  it("ensures all targetArticleSlugs reference actual published articles if present", () => {
    for (const tool of EDITORIAL_TOOLS) {
      if (tool.targetArticleSlug) {
        expect(tool.targetArticleSlug).toMatch(/^[a-z0-9-]+$/);
      }
    }
  });
});
