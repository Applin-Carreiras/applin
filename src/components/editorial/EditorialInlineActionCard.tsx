"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import type { InlineActionCardConfig } from "@/lib/editorial/funnelBanners";

interface EditorialInlineActionCardProps {
  card: InlineActionCardConfig;
  articleSlug: string;
}

/**
 * Card inline horizontal com botão à direita (padrão RD Station).
 * Inserido antes de quebras de seção para converter leitura em uso de ferramenta.
 */
export default function EditorialInlineActionCard({
  card,
  articleSlug,
}: EditorialInlineActionCardProps) {
  return (
    <aside
      aria-label={card.title}
      className="not-prose my-7 flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <p className="text-sm leading-relaxed text-slate-800 sm:text-[15px]">
        <strong className="font-bold text-[#0A2540]">{card.title}</strong>{" "}
        {card.description}
      </p>
      <Link
        href={card.href}
        onClick={() =>
          trackEvent("editorial_inline_card_click", {
            article_slug: articleSlug,
            target_href: card.href,
          })
        }
        className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-1.5 rounded-lg bg-[#0A2540] px-5 text-sm font-bold text-white transition hover:bg-[#13385E]"
      >
        <span>{card.ctaLabel}</span>
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </aside>
  );
}
