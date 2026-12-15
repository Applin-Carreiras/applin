import { describe, expect, it } from "vitest";
import { parseBrlCurrency } from "./currencyInput";

describe("parseBrlCurrency", () => {
  it("parses Brazilian thousands + comma decimal, plain comma decimal, and keypad dot decimal identically", () => {
    expect(parseBrlCurrency("2.400,50")).toEqual({ ok: true, value: 2400.5 });
    expect(parseBrlCurrency("2400,50")).toEqual({ ok: true, value: 2400.5 });
    expect(parseBrlCurrency("2400.50")).toEqual({ ok: true, value: 2400.5 });
    expect(parseBrlCurrency("R$ 2.400,50")).toEqual({ ok: true, value: 2400.5 });
    expect(parseBrlCurrency("2400.5")).toEqual({ ok: true, value: 2400.5 });
    expect(parseBrlCurrency("2.400")).toEqual({ ok: true, value: 2400 });
    expect(parseBrlCurrency("1.234.567,89")).toEqual({ ok: true, value: 1234567.89 });
  });

  it("rejects non-numeric, empty, negative, and ambiguous formats without silently multiplying", () => {
    expect(parseBrlCurrency("")).toEqual({ ok: false, reason: "empty" });
    expect(parseBrlCurrency("   ")).toEqual({ ok: false, reason: "empty" });
    expect(parseBrlCurrency("abc")).toEqual({ ok: false, reason: "invalid" });
    expect(parseBrlCurrency("2.400.50")).toEqual({ ok: false, reason: "invalid" });
    expect(parseBrlCurrency("2400,500")).toEqual({ ok: false, reason: "invalid" });
    expect(parseBrlCurrency("-2400")).toEqual({ ok: false, reason: "non_positive" });
    expect(parseBrlCurrency("0")).toEqual({ ok: false, reason: "non_positive" });
  });

  it("supports allowZero for optional balances like FGTS", () => {
    expect(parseBrlCurrency("0", { allowZero: true })).toEqual({ ok: true, value: 0 });
    expect(parseBrlCurrency("0,00", { allowZero: true })).toEqual({ ok: true, value: 0 });
    expect(parseBrlCurrency("-10", { allowZero: true })).toEqual({ ok: false, reason: "non_positive" });
  });
});
