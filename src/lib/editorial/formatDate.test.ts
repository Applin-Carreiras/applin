import { describe, it, expect } from "vitest";
import { formatEditorialDate } from "./formatDate";

describe("formatEditorialDate", () => {
  it("formats ISO timestamps in short format (pt-BR DD/MM/YYYY)", () => {
    const formatted = formatEditorialDate("2026-10-07T02:00:00.416Z", "short");
    expect(formatted).toBe("07/10/2026");
  });

  it("formats ISO timestamps in long format (pt-BR DD de MMM. de YYYY)", () => {
    const formatted = formatEditorialDate("2026-10-07T02:00:00.416Z", "long");
    expect(formatted).toMatch(/07 de out/i);
    expect(formatted).toMatch(/2026/);
  });

  it("formats date-only strings without timezone drift", () => {
    const formattedShort = formatEditorialDate("2026-09-07", "short");
    expect(formattedShort).toBe("07/09/2026");

    const formattedLong = formatEditorialDate("2026-09-07", "long");
    expect(formattedLong).toMatch(/07 de set/i);
    expect(formattedLong).toMatch(/2026/);
  });

  it("handles empty or whitespace strings safely without throwing", () => {
    expect(formatEditorialDate("")).toBe("");
    expect(formatEditorialDate("   ")).toBe("");
  });

  it("handles null or undefined safely without throwing", () => {
    expect(formatEditorialDate(null)).toBe("");
    expect(formatEditorialDate(undefined)).toBe("");
  });

  it("handles invalid date strings safely without returning 'Invalid Date' or throwing", () => {
    expect(formatEditorialDate("invalid-date-string")).toBe("");
    expect(formatEditorialDate("2026-99-99")).toBe("");
    expect(formatEditorialDate("abc-123")).toBe("");
  });
});
