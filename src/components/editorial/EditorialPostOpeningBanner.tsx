"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import type { PostOpeningBannerConfig } from "@/lib/editorial/funnelBanners";

interface EditorialPostOpeningBannerProps {
  banner: PostOpeningBannerConfig;
  articleSlug: string;
}

/**
 * Banner pós-abertura em imagem WebP + link (padrão RD Station).
 * Dimensões reservadas para zero CLS em desktop e celular.
 */
export default function EditorialPostOpeningBanner({
  banner,
  articleSlug,
}: EditorialPostOpeningBannerProps) {
  const handleClick = () => {
    trackEvent("editorial_opening_banner_click", {
      banner_id: banner.id,
      article_slug: articleSlug,
      target_href: banner.href,
    });
  };

  return (
    <div className="my-6">
      <Link
        href={banner.href}
        onClick={handleClick}
        className="group relative block overflow-hidden rounded-xl border border-[#0A2540]/15 bg-[#0A2540] shadow-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540]"
      >
        <picture>
          <source media="(max-width: 639px)" srcSet={banner.mobileSrc} />
          <img
            src={banner.desktopSrc}
            alt={banner.alt}
            width={1200}
            height={300}
            className="h-[190px] w-full object-cover object-left sm:h-[180px] sm:object-center"
          />
        </picture>

        {/* Área de texto e CTA posicionada sobre o espaço negativo à direita */}
        <div className="absolute inset-0 flex items-center justify-end bg-gradient-to-r from-[#0A2540]/20 via-[#0A2540]/85 to-[#0A2540] p-4 sm:p-6">
          <div className="w-[64%] text-left sm:w-[56%]">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-200">
              {banner.eyebrow}
            </p>
            <p className="mt-1 font-heading text-base font-bold leading-snug text-white sm:text-xl">
              {banner.headline}
            </p>
            <span className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[#BA2221] px-4 py-2 text-xs font-extrabold text-white transition group-hover:bg-[#9E1C1B] sm:text-sm">
              <span>{banner.ctaLabel}</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    </div>
  );
}
