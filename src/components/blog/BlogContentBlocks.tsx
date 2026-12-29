"use client";

import Link from "next/link";
import { useState, useRef, useEffect, type ReactNode } from "react";
import { Copy, ChevronDown, Check } from "lucide-react";
import { trackEditorialCopy, trackEditorialInternalClick } from "@/lib/analytics/posthog";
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
  footerHint?: string;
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
  hasSourceNote?: boolean;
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
  const shouldTrack =
    href.startsWith("/ferramentas") ||
    href.startsWith("/profissoes") ||
    href.startsWith("/indicadores");

  return (
    <Link
      href={href}
      className="blog-link font-semibold"
      onClick={shouldTrack ? () => trackEditorialInternalClick(href, "inline") : undefined}
    >
      {props.children}
    </Link>
  );
}

export function EditorialCopyButton({
  text,
  getText,
  label,
  accessibleLabel,
  successLabel,
  successMessage,
  articleSlug,
  resource,
  compact = false,
}: {
  text?: string;
  getText?: () => string;
  label: string;
  accessibleLabel?: string;
  successLabel: string;
  successMessage: string;
  articleSlug?: string;
  resource?: CopyResource;
  compact?: boolean;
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
    <div className={compact ? "flex shrink-0 flex-col items-end" : "mt-2 flex shrink-0 flex-col items-start"}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={status === "copied" ? successLabel : (accessibleLabel ?? label)}
        title={status === "copied" ? successLabel : (accessibleLabel ?? label)}
        className={`inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-lg border px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] ${
          status === "copied"
            ? "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
            : "border-[#0A2540] bg-[#0A2540] text-white hover:bg-[#13385E] dark:border-zinc-100 dark:bg-zinc-100 dark:text-[#0A2540] dark:hover:bg-zinc-200"
        }`}
      >
        {status === "copied" ? (
          <Check className="size-3.5 shrink-0" aria-hidden="true" />
        ) : (
          <Copy className="size-3.5 shrink-0" aria-hidden="true" />
        )}
        <span>{status === "copied" ? successLabel : label}</span>
      </button>
      <div
        role="status"
        aria-live="polite"
        className={status === "error" ? "mt-1 text-right text-xs text-rose-700 dark:text-rose-300" : "sr-only"}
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
  copyLabel = "Copiar",
  footerHint,
  model,
  headingId,
  articleSlug,
  resource,
}: BlogExampleBoxProps) {
  const contentRef = useRef<HTMLDivElement>(null);
  const getResolvedText = () =>
    copyText || (contentRef.current ? extractTextFromElement(contentRef.current) : "");

  const copyButton = (
    <EditorialCopyButton
      compact
      getText={getResolvedText}
      label={copyLabel}
      accessibleLabel={`${copyLabel}: ${title}`}
      successLabel="Copiado"
      successMessage="Exemplo copiado para a área de transferência."
      articleSlug={articleSlug}
      resource={resource}
    />
  );
  const body = (
    <div ref={contentRef} className="space-y-2.5 px-4 py-3.5 text-[15px] sm:text-base leading-relaxed text-slate-800 dark:text-zinc-200">
      {children}
    </div>
  );
  const cardClass =
    "not-prose my-1 min-w-0 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-article-divider dark:bg-zinc-900/70";

  if (model) {
    return (
      <details
        id={headingId}
        open={model.initiallyOpen}
        data-copy-resource={resource}
        className={`${cardClass} group ${model.compactAfter ? "mb-0!" : ""}`}
      >
        <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 bg-slate-50/70 px-4 py-2.5 text-[15px] font-semibold leading-snug text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 dark:bg-zinc-900 dark:text-zinc-100 [&::-webkit-details-marker]:hidden">
          <span>{title}</span>
          <ChevronDown className="size-4 shrink-0 text-slate-500 transition-transform duration-200 group-open:rotate-180 dark:text-zinc-400" aria-hidden="true" />
        </summary>
        <div className="border-t border-slate-100 dark:border-zinc-800">
          {body}
          <div className="flex items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/50 px-4 py-2 dark:border-zinc-800 dark:bg-zinc-900/50">
            <span className="text-xs sm:text-sm leading-snug text-slate-600 dark:text-zinc-400">
              {footerHint ?? "Substitua os trechos sublinhados pelos seus dados."}
            </span>
            {copyButton}
          </div>
        </div>
      </details>
    );
  }

  return (
    <section className={cardClass} data-copy-resource={resource}>
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
        <h3 id={headingId} className="m-0 text-[15px] font-semibold leading-snug text-slate-900 dark:text-zinc-100">
          {title}
        </h3>
        {copyButton}
      </div>
      {body}
      <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-xs sm:text-sm leading-snug text-slate-600 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
        {footerHint ?? "Texto pronto: toque em Copiar e substitua os trechos sublinhados."}
      </div>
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

export function BlogComparisonTable({ rows, hasSourceNote = false }: BlogComparisonTableProps) {
  if (!rows || rows.length === 0) return null;

  return (
    <div className={`not-prose ${hasSourceNote ? "mt-2 mb-0" : "my-2"}`}>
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

      <div className="divide-y divide-[#E2E8F0] rounded-lg border border-article-divider bg-[#FFFFFF] dark:divide-article-divider dark:bg-zinc-950 sm:hidden">
        {rows.map((row, idx) => (
          <article
            key={row.keyText || (typeof row.label === "string" ? row.label : idx)}
            className="p-4 space-y-3"
          >
            <h3 className="text-[15px] font-bold text-[#0A2540] dark:text-zinc-100 leading-snug">
              {row.label}
            </h3>

            <div className="space-y-2.5 text-[15px] leading-relaxed">
              <div className="border-l-[3px] border-[#0A2540] pl-3 py-0.5 dark:border-zinc-300">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#0A2540] dark:text-zinc-200">
                  <span aria-hidden="true" className="font-bold">✓</span>
                  <span>Recomendado</span>
                </div>
                <div className="mt-0.5 text-zinc-800 dark:text-zinc-200 font-normal">
                  {row.recommended}
                </div>
              </div>

              <div className="border-l-[3px] border-[#BA2221] pl-3 py-0.5 dark:border-red-400">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                  <span aria-hidden="true" className="font-bold">✕</span>
                  <span>Evitar</span>
                </div>
                <div className="mt-0.5 text-zinc-800 dark:text-zinc-200 font-normal">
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
