"use client";

import { EditorialCopyButton } from "@/components/blog/BlogContentBlocks";

export interface WhatsAppMessageCopyBoxProps {
  title?: string;
  roleContext?: string;
  messageText: string;
  instructions?: string;
  className?: string;
  articleSlug?: string;
  headingId?: string;
}

function renderMessageWithPlaceholders(text: string) {
  const parts = text.split(/(\[[A-Za-z0-9À-ÿ][^\]\n]{0,50}\])/g);
  return parts.map((part, idx) =>
    part.startsWith("[") && part.endsWith("]") && part.length > 2 ? (
      <span
        key={idx}
        className="rounded bg-slate-100 px-1 py-0.5 text-[0.94em] font-semibold text-slate-900 dark:bg-zinc-800 dark:text-zinc-100"
      >
        {part}
      </span>
    ) : (
      part
    ),
  );
}

export default function WhatsAppMessageCopyBox({
  title = "Mensagem pronta para WhatsApp",
  roleContext,
  messageText,
  instructions,
  className = "",
  articleSlug,
  headingId,
}: WhatsAppMessageCopyBoxProps) {
  return (
    <section
      aria-label={title}
      data-copy-resource="whatsapp"
      className={`not-prose my-1 min-w-0 overflow-hidden rounded-xl border border-slate-200/90 bg-white dark:border-article-divider dark:bg-zinc-900/70 ${className}`}
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-zinc-800 dark:bg-zinc-900">
        <div className="min-w-0">
          {roleContext && (
            <p className="m-0 text-xs font-medium text-slate-500 dark:text-zinc-400">{roleContext}</p>
          )}
          <h3 id={headingId} className="m-0 text-[15px] font-semibold leading-snug text-slate-900 dark:text-zinc-100">
            {title}
          </h3>
        </div>
        <EditorialCopyButton
          compact
          getText={() => messageText}
          label="Copiar"
          accessibleLabel={`Copiar mensagem: ${title}`}
          successLabel="Copiado"
          successMessage="Mensagem copiada para o seu celular!"
          articleSlug={articleSlug}
          resource="whatsapp"
        />
      </div>
      <div className="px-4 py-3.5">
        <p className="m-0 whitespace-pre-wrap break-words text-[15px] sm:text-base leading-relaxed text-slate-800 dark:text-zinc-200">
          {renderMessageWithPlaceholders(messageText)}
        </p>
      </div>
      {instructions && (
        <div className="border-t border-slate-100 bg-slate-50/50 px-4 py-2 text-xs leading-snug text-slate-500 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-400">
          {instructions}
        </div>
      )}
    </section>
  );
}
