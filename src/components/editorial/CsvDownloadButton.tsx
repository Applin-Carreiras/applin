"use client";

import { useState } from "react";
import { Check, Download } from "lucide-react";

export interface CsvDownloadButtonProps {
  readonly filename: string;
  readonly headers: readonly string[];
  readonly rows: readonly (readonly (string | number | null | undefined)[])[];
  readonly label?: string;
  readonly className?: string;
}

function escapeCsvCell(value: string | number | null | undefined): string {
  if (value === null || value === undefined) return "";
  const str = String(value);
  if (/[;"\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Monta string CSV com BOM UTF-8 (\uFEFF) e separador ponto-e-vírgula (;)
 * para abrir corretamente com acentos no Excel em português do Brasil.
 */
export function buildPtBrCsvContent(
  headers: readonly string[],
  rows: readonly (readonly (string | number | null | undefined)[])[],
): string {
  const lines = [
    headers.map(escapeCsvCell).join(";"),
    ...rows.map((row) => row.map(escapeCsvCell).join(";")),
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export default function CsvDownloadButton({
  filename,
  headers,
  rows,
  label = "Baixar recorte (CSV)",
  className = "",
}: CsvDownloadButtonProps) {
  const [downloaded, setDownloaded] = useState(false);

  const handleDownload = () => {
    const csv = buildPtBrCsvContent(headers, rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename.endsWith(".csv") ? filename : `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setDownloaded(true);
    window.setTimeout(() => setDownloaded(false), 2200);
  };

  return (
    <button
      type="button"
      onClick={handleDownload}
      className={`inline-flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg border border-slate-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-xs sm:text-sm font-semibold text-[#0A2540] dark:text-zinc-100 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:border-[#0A2540] transition-colors cursor-pointer active:scale-[0.98] ${className}`}
    >
      {downloaded ? (
        <>
          <Check className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" aria-hidden="true" />
          <span>CSV baixado</span>
        </>
      ) : (
        <>
          <Download className="w-4 h-4 text-[#0A2540] dark:text-zinc-300 shrink-0" aria-hidden="true" />
          <span>{label}</span>
        </>
      )}
    </button>
  );
}
