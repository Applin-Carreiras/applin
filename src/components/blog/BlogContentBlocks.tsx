"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Copy, ChevronDown, Check } from "lucide-react";
import { trackEditorialCopy } from "@/lib/analytics/posthog";
import type { CopyResource } from "@/lib/editorial/copy-resources";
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
  model?: { initiallyOpen: boolean; compactAfter: boolean };
  headingId?: string;
  articleSlug?: string;
  resource?: CopyResource;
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
    const previousFocus = document.activeElement;
    const textArea = document.createElement("textarea");
    textArea.value = text;
    textArea.style.position = "fixed";
    textArea.style.opacity = "0";
    textArea.setAttribute("readonly", "");
    textArea.setAttribute("aria-hidden", "true");
    document.body.appendChild(textArea);

    try {
      textArea.focus({ preventScroll: true });
      textArea.select();
      return Boolean(document.execCommand?.("copy"));
    } catch {
      return false;
    } finally {
      textArea.remove();
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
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

export function EditorialCopyButton({
  text,
  getText,
  label,
  successLabel,
  successMessage,
  articleSlug,
  resource,
}: {
  text?: string;
  getText?: () => string;
  label: string;
  successLabel: string;
  successMessage: string;
  articleSlug?: string;
  resource?: CopyResource;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  async function handleCopy() {
    const resolvedText = text ?? (getText ? getText() : "");
    const success = await copyToClipboard(resolvedText);
    clearTimeout(timer.current);
    setStatus(success ? "copied" : "error");

    if (success) {
      if (articleSlug && resource) {
        trackEditorialCopy("editorial_copy_success", articleSlug, resource);
      }
      timer.current = setTimeout(() => setStatus("idle"), 2000);
    }
  }

  return (
    <div className="mt-2">
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex min-h-[48px] cursor-pointer items-center gap-1.5 rounded-md border border-[#E2E8F0] bg-[#FFFFFF] px-3 text-xs sm:text-sm font-medium text-[#0C2340] hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 dark:border-zinc-600 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
      >
        {status === "copied" ? (
          <Check className="size-4" aria-hidden="true" />
        ) : (
          <Copy className="size-4" aria-hidden="true" />
        )}
        {status === "copied" ? successLabel : label}
      </button>
      <div
        role="status"
        aria-live="polite"
        className={status === "error" ? "mt-1 text-sm text-zinc-700 dark:text-zinc-200" : "sr-only"}
      >
        {status === "copied" && successMessage}
        {status === "error" && "Não foi possível copiar. Selecione o texto para copiar manualmente."}
      </div>
    </div>
  );
}

export function BlogExampleBox({
  title,
  children,
  copyText,
  copyLabel = "Copiar modelo",
  model,
  headingId,
  articleSlug,
  resource,
}: BlogExampleBoxProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const content = (
    <>
      <div ref={contentRef} className="space-y-2 text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        {children}
      </div>
      <EditorialCopyButton
        getText={() => copyText || (contentRef.current ? extractTextFromElement(contentRef.current) : "")}
        label={copyLabel}
        successLabel="Copiado!"
        successMessage="Exemplo copiado para a área de transferência."
        articleSlug={articleSlug}
        resource={resource}
      />
    </>
  );
  const cardClass = "not-prose min-w-0 rounded-lg border border-article-divider bg-article-utility";

  if (model) {
    return (
      <details
        id={headingId}
        open={model.initiallyOpen}
        data-copy-resource={resource}
        className={`${cardClass} group ${model.compactAfter ? "mb-3!" : ""}`}
      >
        <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-3 py-2 text-base font-semibold text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 dark:text-zinc-50 [&::-webkit-details-marker]:hidden">
          {title}
          <ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden="true" />
        </summary>
        <div className="border-t border-article-divider p-3">{content}</div>
      </details>
    );
  }

  return (
    <section className={`${cardClass} p-3`} data-copy-resource={resource}>
      <h3 id={headingId} className="mb-2 text-base font-semibold text-zinc-950 dark:text-zinc-50">{title}</h3>
      {content}
    </section>
  );
}

export function BlogChecklist({ items }: BlogChecklistProps) {
  return (
    <ul className="not-prose my-8 list-disc space-y-3 pl-6 text-base leading-relaxed text-zinc-900 marker:text-[#0A2540] sm:text-lg dark:text-zinc-100 dark:marker:text-zinc-300">
      {items.map((item, index) => <li key={index}>{item}</li>)}
    </ul>
  );
}

export function BlogComparisonTable({ rows }: BlogComparisonTableProps) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className="not-prose my-8">
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full border-collapse border border-[#CBD5E1] bg-[#FFFFFF] text-left text-sm md:text-base leading-relaxed dark:border-zinc-700 dark:bg-zinc-950">
          <thead className="bg-[#F8FAFC] text-[#0C2340] dark:bg-zinc-900 dark:text-zinc-100">
            <tr className="border-b-2 border-[#0C2340] dark:border-zinc-600">
              <th scope="col" className="w-[28%] border border-[#CBD5E1] py-3 px-3.5 font-bold tracking-wide dark:border-zinc-700">
                Critério
              </th>
              <th scope="col" className="w-[36%] border border-[#CBD5E1] py-3 px-3.5 font-bold tracking-wide dark:border-zinc-700">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-emerald-700 dark:text-emerald-400 font-bold">✓</span>
                  <span>Recomendado</span>
                </span>
              </th>
              <th scope="col" className="w-[36%] border border-[#CBD5E1] py-3 px-3.5 font-bold tracking-wide dark:border-zinc-700">
                <span className="inline-flex items-center gap-1.5">
                  <span aria-hidden="true" className="text-[#C92A2A] dark:text-rose-400 font-bold">✕</span>
                  <span>Evitar</span>
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="text-zinc-900 dark:text-zinc-100">
            {rows.map((row, idx) => (
              <tr
                key={row.keyText || (typeof row.label === "string" ? row.label : idx)}
                className="align-top"
              >
                <td className="border border-[#E2E8F0] py-3 px-3.5 font-bold text-zinc-900 dark:border-zinc-800 dark:text-zinc-100">
                  {row.label}
                </td>
                <td className="border border-[#E2E8F0] py-3 px-3.5 text-zinc-900 dark:border-zinc-800 dark:text-emerald-200">
                  {row.recommended}
                </td>
                <td className="border border-[#E2E8F0] py-3 px-3.5 text-zinc-900 dark:border-zinc-800 dark:text-rose-200">
                  {row.avoid}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="divide-y divide-[#E2E8F0] border border-[#E2E8F0] bg-[#FFFFFF] dark:divide-article-divider dark:border-article-divider dark:bg-zinc-950 sm:hidden">
        {rows.map((row, idx) => (
          <article
            key={row.keyText || (typeof row.label === "string" ? row.label : idx)}
            className="p-4"
          >
            <div className="pb-3">
              <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 leading-snug">
                {row.label}
              </h3>
            </div>

            <div className="space-y-3 text-base leading-relaxed">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                  <span aria-hidden="true" className="font-bold">✓</span>
                  <span>Recomendado</span>
                </div>
                <div className="text-zinc-800 dark:text-zinc-200 font-normal">
                  {row.recommended}
                </div>
              </div>

              <div className="space-y-1">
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
