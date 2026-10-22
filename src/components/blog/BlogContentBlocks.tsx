"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Copy } from "lucide-react";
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
  label: string;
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
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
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
    <section className="my-8 rounded-lg border border-border/80 bg-muted/20 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/50 pb-3">
        <h3 className="text-base font-semibold text-foreground">{title}</h3>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={
            copied
              ? "Exemplo copiado para a área de transferência"
              : "Copiar exemplo para a área de transferência"
          }
          className="inline-flex cursor-pointer items-center justify-center rounded-md border border-border/80 bg-background/90 px-3 py-1.5 text-xs font-medium text-foreground transition-all duration-150 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 disabled:opacity-50"
        >
          {copied ? (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <span>✓ Copiado!</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5">
              <Copy className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{copyLabel}</span>
            </span>
          )}
        </button>
      </div>
      <div ref={contentRef} className="mt-3.5 space-y-3 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
        {children}
      </div>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Exemplo copiado para a área de transferência" : ""}
      </span>
    </section>
  );
}

export function BlogChecklist({ items }: BlogChecklistProps) {
  return (
    <ul className="my-6 list-disc space-y-2 pl-6 text-base sm:text-lg leading-[1.75] text-gray-800 dark:text-gray-200">
      {items.map((item, index) => (
        <li key={index}>{item}</li>
      ))}
    </ul>
  );
}

export function BlogComparisonTable({ rows }: BlogComparisonTableProps) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="my-8 border-y border-border">
      {/* Desktop: traditional table */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm leading-6">
          <thead className="text-foreground">
            <tr className="border-b border-border">
              <th className="py-3 pr-5 font-semibold">Critério</th>
              <th className="px-5 py-3 font-semibold">Recomendado</th>
              <th className="py-3 pl-5 font-semibold">Evitar</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/70 text-gray-800 dark:text-gray-200">
            {rows.map((row) => (
              <tr key={row.label} className="align-top">
                <td className="py-4 pr-5 font-medium text-foreground">{row.label}</td>
                <td className="px-5 py-4">{row.recommended}</td>
                <td className="py-4 pl-5">{row.avoid}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: stacked definition list */}
      <div className="sm:hidden divide-y divide-border/70">
        {rows.map((row) => (
          <div key={row.label} className="py-4 space-y-2">
            <div className="text-sm font-semibold text-foreground">{row.label}</div>
            <dl className="space-y-1.5 text-sm leading-6 text-gray-800 dark:text-gray-200">
              <div>
                <dt className="inline font-medium text-foreground">Recomendado: </dt>
                <dd className="inline">{row.recommended}</dd>
              </div>
              <div>
                <dt className="inline font-medium text-foreground">Evitar: </dt>
                <dd className="inline">{row.avoid}</dd>
              </div>
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
