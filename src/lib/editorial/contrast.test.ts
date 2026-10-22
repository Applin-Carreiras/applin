import fc from "fast-check";
import { contrastRatio, meetsWCAG_AA, meetsWCAG_AAA, relativeLuminance } from "./contrast";

const hexColor = fc.integer({ min: 0, max: 0xffffff }).map((value) => `#${value.toString(16).padStart(6, "0")}`);

describe("editorial color contrast", () => {
  // Feature: seo-media-portal-foundation, Property 1: WCAG AA Contrast Compliance
  it("is symmetric and bounded by the WCAG ratio range", () => {
    fc.assert(fc.property(hexColor, hexColor, (first, second) => {
      expect(contrastRatio(first, second)).toBeCloseTo(contrastRatio(second, first), 12);
      expect(contrastRatio(first, second)).toBeGreaterThanOrEqual(1);
      expect(contrastRatio(first, second)).toBeLessThanOrEqual(21);
    }), { numRuns: 100 });
  });

  it("calculates the WCAG reference endpoints", () => {
    expect(relativeLuminance("#000000")).toBe(0);
    expect(relativeLuminance("#ffffff")).toBe(1);
    expect(contrastRatio("#000", "#fff")).toBe(21);
  });

  it.each([
    ["header text", "#112640", "#F2B705"],
    ["CTA text", "#FFFFFF", "#112640"],
    ["body text", "#171717", "#E5E7EB"],
    ["surface text", "#171717", "#FFFFFF"],
    ["footer text", "#E5E5E5", "#48484A"],
    ["footer muted text", "#D1D1D3", "#48484A"],
  ])("keeps the %s palette pair AA compliant", (_name: string, text: string, background: string) => {
    expect(meetsWCAG_AA(text, background)).toBe(true);
  });

  it("ensures footer muted text meets WCAG AA contrast ratio (>= 4.5:1)", () => {
    const ratio = contrastRatio("#D1D1D3", "#48484A");
    expect(ratio).toBeGreaterThanOrEqual(4.5);
    expect(meetsWCAG_AA("#D1D1D3", "#48484A")).toBe(true);
  });

  it("ensures secondary text, metadata and dates meet WCAG AAA contrast ratio (>= 7:1) in light mode (Issue #101)", () => {
    // #1F2937 on white
    const darkGrayRatio = contrastRatio("#1F2937", "#FFFFFF");
    expect(darkGrayRatio).toBeGreaterThanOrEqual(7);
    expect(meetsWCAG_AAA("#1F2937", "#FFFFFF")).toBe(true);

    // #374151 on white
    const midGrayRatio = contrastRatio("#374151", "#FFFFFF");
    expect(midGrayRatio).toBeGreaterThanOrEqual(7);
    expect(meetsWCAG_AAA("#374151", "#FFFFFF")).toBe(true);

    // #1F2937 on muted surface (#f9fafb)
    const mutedBgRatio = contrastRatio("#1F2937", "#F9FAFB");
    expect(mutedBgRatio).toBeGreaterThanOrEqual(7);
    expect(meetsWCAG_AAA("#1F2937", "#F9FAFB")).toBe(true);

    // Dark mode: #CBD5E1 on #071427
    const darkModeRatio = contrastRatio("#CBD5E1", "#071427");
    expect(darkModeRatio).toBeGreaterThanOrEqual(7);
    expect(meetsWCAG_AAA("#CBD5E1", "#071427")).toBe(true);
  });
});
