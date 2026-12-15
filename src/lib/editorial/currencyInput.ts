export type CurrencyParseErrorReason = "empty" | "invalid" | "non_positive";

export type CurrencyParseResult =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly reason: CurrencyParseErrorReason };

export interface ParseBrlCurrencyOptions {
  /** Allow 0 as a valid value (e.g. FGTS balance). Defaults to false. */
  allowZero?: boolean;
}

/**
 * Interpreta valores em reais digitados por trabalhadores brasileiros sem ambiguidade:
 * - "2.400,50" -> 2400.5
 * - "2400,50"  -> 2400.5
 * - "2400.50"  -> 2400.5 (teclado decimal Android/iOS)
 * - "2.400"    -> 2400   (separador de milhar)
 * - "R$ 2.400,50" -> 2400.5
 * Rejeita texto inválido, sinais negativos ou formatos ambíguos (ex.: "2.400.50").
 */
export function parseBrlCurrency(
  raw: string,
  options: ParseBrlCurrencyOptions = {},
): CurrencyParseResult {
  const { allowZero = false } = options;
  const cleaned = raw
    .trim()
    .replace(/^r\$\s*/i, "")
    .replace(/\s+/g, "");

  if (!cleaned) {
    return { ok: false, reason: "empty" };
  }

  if (cleaned.startsWith("-")) {
    return { ok: false, reason: "non_positive" };
  }

  // Only digits, dots and commas are allowed after stripping R$ and whitespace
  if (!/^[\d.,]+$/.test(cleaned)) {
    return { ok: false, reason: "invalid" };
  }

  let normalized: string;

  if (cleaned.includes(",") && cleaned.includes(".")) {
    // Must follow Brazilian format: thousands separated by dots, decimal separated by single comma (e.g. 2.400,50)
    if (!/^\d{1,3}(\.\d{3})+(,\d{1,2})?$/.test(cleaned)) {
      return { ok: false, reason: "invalid" };
    }
    normalized = cleaned.replace(/\./g, "").replace(",", ".");
  } else if (cleaned.includes(",")) {
    // Single comma with 1 or 2 decimal digits (e.g. 2400,50 or 2400,5)
    if (!/^\d+(,\d{1,2})?$/.test(cleaned)) {
      return { ok: false, reason: "invalid" };
    }
    normalized = cleaned.replace(",", ".");
  } else if (cleaned.includes(".")) {
    const dotParts = cleaned.split(".");
    if (dotParts.length === 2 && /^\d+$/.test(dotParts[0]) && /^\d{1,2}$/.test(dotParts[1])) {
      // Unambiguous decimal dot from mobile numeric keypad (e.g. 2400.50 or 2400.5)
      normalized = cleaned;
    } else if (/^\d{1,3}(\.\d{3})+$/.test(cleaned)) {
      // Unambiguous Brazilian thousands separator (e.g. 2.400 or 1.250.000)
      normalized = cleaned.replace(/\./g, "");
    } else {
      return { ok: false, reason: "invalid" };
    }
  } else {
    // Plain integer digits
    normalized = cleaned;
  }

  const value = Number(normalized);
  if (!Number.isFinite(value)) {
    return { ok: false, reason: "invalid" };
  }

  if (allowZero ? value < 0 : value <= 0) {
    return { ok: false, reason: "non_positive" };
  }

  return { ok: true, value };
}
