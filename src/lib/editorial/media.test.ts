import { describe, expect, it } from "vitest";
import {
  DEFAULT_BLUR_DATA_URL,
  buildCustomSvgPlaceholder,
  getBlurPlaceholder,
} from "./media";

describe("editorial media LQIP utilities", () => {
  it("DEFAULT_BLUR_DATA_URL deve ser uma Data URL SVG em base64 válida", () => {
    expect(DEFAULT_BLUR_DATA_URL).toMatch(/^data:image\/svg\+xml;base64,/);
    const base64 = DEFAULT_BLUR_DATA_URL.replace("data:image/svg+xml;base64,", "");
    const decoded = Buffer.from(base64, "base64").toString("utf-8");
    expect(decoded).toContain("<svg");
    expect(decoded).toContain("feGaussianBlur");
    expect(decoded).toContain("#0f172a");
  });

  it("getBlurPlaceholder deve retornar a Data URL do artigo quando presente", () => {
    const customBlur = "data:image/webp;base64,UklGRhoAAABXRUJQVlA4TA0AAAAvAAAAEAcQERGIiP4HAA==";
    expect(getBlurPlaceholder(customBlur)).toBe(customBlur);
  });

  it("getBlurPlaceholder deve retornar DEFAULT_BLUR_DATA_URL quando undefined ou inválido", () => {
    expect(getBlurPlaceholder(undefined)).toBe(DEFAULT_BLUR_DATA_URL);
    expect(getBlurPlaceholder("")).toBe(DEFAULT_BLUR_DATA_URL);
    expect(getBlurPlaceholder("https://externo.com/foto.jpg")).toBe(DEFAULT_BLUR_DATA_URL);
  });

  it("buildCustomSvgPlaceholder deve permitir cores customizadas", () => {
    const lqip = buildCustomSvgPlaceholder("#112233", "#445566");
    expect(lqip).toMatch(/^data:image\/svg\+xml;base64,/);
    const decoded = Buffer.from(lqip.replace("data:image/svg+xml;base64,", ""), "base64").toString("utf-8");
    expect(decoded).toContain("#112233");
    expect(decoded).toContain("#445566");
  });
});
