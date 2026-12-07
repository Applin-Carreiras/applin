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

export default function WhatsAppMessageCopyBox({
  title = "Mensagem pronta para WhatsApp",
  roleContext,
  messageText,
  instructions = "Cole a mensagem na conversa com o recrutador.",
  className = "",
  articleSlug,
  headingId,
}: WhatsAppMessageCopyBoxProps) {
  return (
    <section
      aria-label={title}
      data-copy-resource="whatsapp"
      className={`not-prose rounded-lg border border-article-divider bg-article-utility p-3 ${className}`}
    >
      {roleContext && <p className="text-sm text-zinc-700 dark:text-zinc-200">{roleContext}</p>}
      <h3 id={headingId} className="text-base font-semibold text-zinc-950 dark:text-zinc-50">{title}</h3>
      <p className="mt-2 whitespace-pre-wrap break-words text-base leading-relaxed text-zinc-900 sm:text-lg dark:text-zinc-100">
        {messageText}
      </p>
      <EditorialCopyButton
        getText={() => messageText}
        label="Copiar mensagem"
        successLabel="Mensagem copiada!"
        successMessage="Mensagem copiada para o seu celular!"
        articleSlug={articleSlug}
        resource="whatsapp"
      />
      {instructions && <p className="mt-1 text-sm leading-relaxed text-zinc-700 dark:text-zinc-200">{instructions}</p>}
    </section>
  );
}
