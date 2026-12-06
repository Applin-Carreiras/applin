"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { trackToolCtaClick } from "@/lib/analytics";

interface TrackedToolCtaLinkProps {
  href: string;
  toolName: string;
  ctaText: string;
  cluster?: string;
  className?: string;
  children: ReactNode;
}

/**
 * Nó-folha interativo para rastrear cliques em CTAs de ferramentas no GA4 (`cta_ferramenta_click`)
 * sem transformar os layouts/callouts pais em Client Components.
 */
export default function TrackedToolCtaLink({
  href,
  toolName,
  ctaText,
  cluster = "editorial",
  className,
  children,
}: TrackedToolCtaLinkProps) {
  return (
    <Link
      href={href}
      data-ga-event="cta_ferramenta_click"
      data-tool-name={toolName}
      data-cluster={cluster}
      className={className}
      onClick={() => {
        const pageUrl =
          typeof window !== "undefined" ? window.location.pathname : "/";
        trackToolCtaClick({
          pageUrl,
          ctaText,
          toolName,
          cluster,
        });
      }}
    >
      {children}
    </Link>
  );
}
