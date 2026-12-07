"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Copy, ChevronDown, ChevronUp, Check } from "lucide-react";
import { getBlogPostUrlByArticleId, normalizeInternalContentLink } from "@/lib/seo/blog";

type BlogInlineLinkProps = {
  articleId: string;
  href?: never;
  children: ReactNode;
} | {
  articleId?: never;
  href: `/${string}`;
  children: ReactNode;
};

export interface BlogExampleBoxProps {
  title: string;
  children: ReactNode;
  copyText?: string;
  copyLabel?: string;
}

export interface BlogChecklistProps {
  items: readonly ReactNode[];
}

export interface BlogComparisonRow {
  keyText?: string;
  label: ReactNode;
  recommended: ReactNode;
  avoid: ReactNode;
}

export interface BlogComparisonTableProps {
  rows: readonly BlogComparisonRow[];
}

export async function copyToClipboard(text: string): Promise<boolean> {
  if (!text) return false;

  // 1. Try modern navigator.clipboard API
  if (typeof navigator !== "undefined" && navigator?.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }

  // 2. Fallback using textarea + execCommand for older browsers / webviews
  if (typeof document !== "undefined") {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.top = "-9999px";
      textArea.style.left = "-9999px";
      textArea.style.opacity = "0";
      textArea.setAttribute("readonly", "");
      textArea.setAttribute("aria-hidden", "true");
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      return Boolean(successful);
    } catch {
      return false;
    }
  }

  return false;
}

export function extractTextFromElement(element: HTMLElement): string {
  if (typeof element.innerText === "string" && element.innerText.trim().length > 0) {
    return element.innerText.trim();
  }

  const paragraphs = Array.from(element.querySelectorAll("p"));
  if (paragraphs.length > 0) {
    return paragraphs
      .map((p) => p.textContent?.trim() || "")
      .filter(Boolean)
      .join("\n\n");
  }

  return element.textContent?.trim() || "";
}

export function BlogInlineLink(props: BlogInlineLinkProps) {
  const rawHref = props.articleId ? getBlogPostUrlByArticleId(props.articleId) : props.href;
  if (!rawHref) {
    throw new Error(`Link interno de artigo não resolvido: ${props.articleId ?? "sem destino"}`);
  }
  const href = normalizeInternalContentLink(rawHref);

  return (
    <Link href={href} className="blog-link font-semibold">
      {props.children}
    </Link>
  );
}

export function BlogExampleBox({
  title,
  children,
  copyText,
  copyLabel = "Copiar Modelo",
}: BlogExampleBoxProps) {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [canCollapse, setCanCollapse] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const el = contentRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target.scrollHeight > 480) {
          setCanCollapse(true);
        }
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleCopy = async () => {
    let text = copyText;
    if (!text && contentRef.current) {
      text = extractTextFromElement(contentRef.current);
    }
    if (!text) return;

    const success = await copyToClipboard(text);
    if (success) {
      setCopied(true);
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    }
  };

  return (
    <section className="my-6 rounded-r-xl border border-zinc-200/80 border-l-4 border-l-[#0A2540] dark:border-zinc-800 dark:border-l-zinc-400 bg-zinc-50/80 dark:bg-zinc-900/50 p-4 sm:p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-200/80 dark:border-zinc-800 pb-3">
        <h3 className="text-sm sm:text-base font-semibold text-zinc-900 dark:text-zinc-100 tracking-tight">
          {title}
        </h3>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={
            copied
              ? "Exemplo copiado para a área de transferência"
              : "Copiar exemplo para a área de transferência"
          }
          className={`inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] dark:focus-visible:ring-zinc-100 focus-visible:ring-offset-2 disabled:opacity-50 ${
            copied
              ? "border-emerald-600/40 bg-emerald-50 text-emerald-800 dark:border-emerald-500/40 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "border-zinc-200 bg-white/80 text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:border-zinc-700/80 dark:bg-zinc-800/60 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          }`}
        >
          {copied ? (
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <span>✓ Copiado!</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <Copy className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{copyLabel}</span>
            </span>
          )}
        </button>
      </div>

      <div className="relative mt-3">
        <div
          ref={contentRef}
          className={`space-y-2.5 text-[15px] sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200 transition-[max-height] duration-300 ease-in-out ${
            canCollapse && !isExpanded ? "max-h-[360px] overflow-hidden" : ""
          }`}
        >
          {children}
        </div>
        {canCollapse && !isExpanded && (
          <div
            className="pointer-events-none absolute bottom-0 inset-x-0 h-20 bg-gradient-to-t from-zinc-50/95 dark:from-zinc-900/95 via-zinc-50/70 dark:via-zinc-900/70 to-transparent"
            aria-hidden="true"
          />
        )}
      </div>

      {canCollapse && (
        <div className="mt-2.5 pt-2 text-center border-t border-zinc-200/80 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => setIsExpanded((prev) => !prev)}
            aria-expanded={isExpanded}
            className="inline-flex min-h-[48px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-zinc-800 dark:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors focus-visible:outline-2 focus-visible:outline-zinc-900"
          >
            {isExpanded ? (
              <>
                <span>Recolher modelo</span>
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            ) : (
              <>
                <span>Mostrar modelo completo</span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              </>
            )}
          </button>
        </div>
      )}

      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Exemplo copiado para a área de transferência" : ""}
      </span>
    </section>
  );
}

export function BlogChecklist({ items }: BlogChecklistProps) {
  return (
    <div className="not-prose my-6 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/40 p-4 sm:p-5">
      <ul className="space-y-3 text-base sm:text-lg leading-relaxed text-zinc-900 dark:text-zinc-100">
        {items.map((item, index) => (
          <li key={index} className="flex items-start gap-3">
            <span
              aria-hidden="true"
              className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300"
            >
              <Check className="h-3.5 w-3.5 stroke-[2.5]" />
            </span>
            <span className="min-w-0 flex-1">{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function BlogComparisonTable({ rows }: BlogComparisonTableProps) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="my-8 sm:overflow-hidden sm:rounded-xl sm:border sm:border-zinc-300 sm:dark:border-zinc-700 sm:shadow-xs">
      {/* Desktop: traditional table with solid dark header, zebra striping & vertical column dividers */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm md:text-base leading-relaxed">
          <thead className="bg-zinc-900 text-white dark:bg-zinc-800">
            <tr className="divide-x divide-zinc-700 dark:divide-zinc-700">
              <th scope="col" className="w-[28%] py-3.5 pl-5 pr-4 font-bold text-white tracking-wide">
                Critério
              </th>
              <th scope="col" className="w-[36%] py-3.5 px-4 font-bold text-white tracking-wide">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-emerald-400 font-bold">✓</span>
                  <span>Recomendado</span>
                </span>
              </th>
              <th scope="col" className="w-[36%] py-3.5 pl-4 pr-5 font-bold text-white tracking-wide">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-rose-400 font-bold">✕</span>
                  <span>Evitar</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800 text-zinc-900 dark:text-zinc-100">
            {rows.map((row, idx) => (
              <tr
                key={row.keyText || (typeof row.label === "string" ? row.label : idx)}
                className="align-top divide-x divide-zinc-200 dark:divide-zinc-800 even:bg-zinc-50/70 dark:even:bg-zinc-900/40 transition-colors hover:bg-zinc-100/50 dark:hover:bg-zinc-800/50"
              >
                <td className="py-4 pl-5 pr-4 font-bold text-zinc-900 dark:text-zinc-100">
                  {row.label}
                </td>
                <td className="py-4 px-4 text-emerald-950 dark:text-emerald-200">
                  {row.recommended}
                </td>
                <td className="py-4 pl-4 pr-5 text-rose-950 dark:text-rose-200">
                  {row.avoid}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: visual column-style cards matching desktop palette and structure */}
      <div className="sm:hidden space-y-4">
        {rows.map((row, idx) => (
          <article
            key={row.keyText || (typeof row.label === "string" ? row.label : idx)}
            className="overflow-hidden rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs"
          >
            {/* Cabeçalho tipográfico limpo (sem a barra preta pesada) */}
            <div className="px-4 pt-4 pb-3 border-b border-zinc-100 dark:border-zinc-800/80">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 block mb-0.5">
                Critério
              </span>
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                {row.label}
              </h3>
            </div>

            {/* Conteúdo com contraste balanceado e fundo calmo */}
            <div className="p-4 space-y-4 text-sm sm:text-base leading-relaxed">
              {/* Recomendado: borda indicativa verde e texto legível */}
              <div className="border-l-3 border-emerald-600 dark:border-emerald-500 pl-3.5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <span aria-hidden="true" className="font-bold">✓</span>
                  <span>Recomendado</span>
                </div>
                <div className="text-zinc-800 dark:text-zinc-200 font-normal">
                  {row.recommended}
                </div>
              </div>

              {/* Evitar: borda indicativa rose/vermelha e texto legível */}
              <div className="border-l-3 border-rose-500 dark:border-rose-400 pl-3.5 space-y-1.5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-800 dark:text-rose-300">
                  <span aria-hidden="true" className="font-bold">✕</span>
                  <span>Evitar</span>
                </div>
                <div className="text-zinc-800 dark:text-zinc-200 font-normal">
                  {row.avoid}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
