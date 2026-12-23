"use client";

import Link from "next/link";
import { trackEvent } from "@/lib/analytics";
import type { InlineCalloutConfig } from "@/lib/editorial/funnelBanners";

interface EditorialInlineCalloutProps {
  callout: InlineCalloutConfig;
  articleSlug: string;
}

/**
 * Box editorial suave no fluxo de leitura (padrão RD Station).
 */
export default function EditorialInlineCallout({
  callout,
  articleSlug,
}: EditorialInlineCalloutProps) {
  return (
    <aside className="not-prose my-6 rounded-lg border-l-4 border-[#0A2540] bg-slate-50 px-4 py-3.5 text-sm leading-relaxed text-slate-800">
      <strong className="font-bold text-[#0A2540]">{callout.label}</strong>{" "}
      <Link
        href={callout.href}
        onClick={() =>
          trackEvent("editorial_inline_callout_click", {
            article_slug: articleSlug,
            target_href: callout.href,
          })
        }
        className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/60 underline-offset-4 hover:text-[#BA2221]"
      >
        {callout.linkText}
      </Link>
    </aside>
  );
}
