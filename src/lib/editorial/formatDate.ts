/**
 * Formata datas editoriais de forma resiliente em pt-BR.
 * Trata strings ISO com timezone, datas curtas YYYY-MM-DD e valores nulos/indefinidos/inválidos
 * sem lançar exceções nem retornar "Invalid Date".
 */
export function formatEditorialDate(
  dateInput?: string | null,
  format: "short" | "long" = "short"
): string {
  if (!dateInput) return "";
  const trimmed = dateInput.trim();
  if (!trimmed) return "";

  // Só aceita strings que iniciam com ano de 4 dígitos ou formato ISO/data válido
  if (!/^\d{4}/.test(trimmed)) {
    return "";
  }

  // Se for apenas YYYY-MM-DD, adiciona horário meio-dia UTC para evitar deslocamento de fuso horário
  const cleanStr = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
    ? `${trimmed}T12:00:00Z`
    : trimmed;

  const parsed = new Date(cleanStr);
  if (isNaN(parsed.getTime()) || parsed.getUTCFullYear() < 1900 || parsed.getUTCFullYear() > 2100) {
    return "";
  }

  if (format === "long") {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    }).format(parsed);
  }

  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
