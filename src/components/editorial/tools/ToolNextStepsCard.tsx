"use client";

import Link from "next/link";
import { trackToolNextStepClick } from "@/lib/analytics/posthog";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import type { CareerRecommendationItem } from "@/lib/editorial/careerRecommendations";
import { getToolNextSteps } from "@/lib/editorial/tools";
import { isFunnelEnabled } from "@/lib/funnel/featureFlag";

interface CareerRecommendationsBlockProps {
  recommendations: readonly CareerRecommendationItem[];
  heading?: string;
  variant?: "embedded" | "standalone";
  className?: string;
}

/**
 * Lista editorial discreta de recursos públicos/gratuitos (Capacitação, NR, MEI).
 * Substitui cards com bordas pesadas por divisórias sutis para não competir com o CTA principal.
 */
export function CareerRecommendationsBlock({
  recommendations,
  heading = "Capacitação gratuita, certificações NR e formalização MEI",
  variant = "standalone",
  className = "",
}: CareerRecommendationsBlockProps) {
  if (!recommendations || recommendations.length === 0) return null;

  const HeadingTag = variant === "embedded" ? "h4" : "h2";

  const content = (
    <>
      <HeadingTag className="text-sm font-bold text-slate-700 dark:text-zinc-200 mb-2">
        {heading}
      </HeadingTag>

      <ul className="divide-y divide-slate-100 dark:divide-zinc-800/80" role="list">
        {recommendations.map((item) => {
          const rowClass =
            "group flex items-start sm:items-center justify-between gap-3 py-2.5 px-1.5 -mx-1.5 rounded-md hover:bg-slate-50 dark:hover:bg-zinc-900/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors";

          const inner = (
            <>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 dark:text-zinc-100 group-hover:text-[#0A2540] dark:group-hover:text-white leading-snug">
                  {item.title}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-zinc-400 line-clamp-1 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-zinc-400 group-hover:text-[#0A2540] shrink-0 mt-0.5 sm:mt-0">
                <span>{item.sourceLabel}</span>
                {item.external ? (
                  <ArrowUpRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                )}
              </span>
            </>
          );

          return (
            <li key={item.id}>
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className={rowClass}
                >
                  {inner}
                </a>
              ) : (
                <Link href={item.href} className={rowClass}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-2 text-[11px] text-slate-400 dark:text-zinc-500 leading-relaxed">
        Recomendações informativas e gratuitas. O Applin não realiza venda ou intermediação de cursos.
      </p>
    </>
  );

  if (variant === "embedded") {
    return (
      <div
        data-testid="tool-career-recommendations"
        className={`mt-5 pt-4 border-t border-slate-200 ${className}`.trim()}
      >
        {content}
      </div>
    );
  }

  return (
    <aside
      aria-label={heading}
      data-testid="career-recommendations-card"
      className={`border-t border-slate-200 dark:border-zinc-800 pt-5 ${className}`.trim()}
    >
      {content}
    </aside>
  );
}

interface ToolNextStepsCardProps {
  toolSlug: string;
  className?: string;
}

export default function ToolNextStepsCard({
  toolSlug,
  className = "",
}: ToolNextStepsCardProps) {
  const baseConfig = getToolNextSteps(toolSlug);
  if (!baseConfig) return null;

  const config =
    toolSlug === "gerador-curriculo-ats" && isFunnelEnabled()
      ? {
          ...baseConfig,
          primary: {
            label: "Conferir o que pode travar seu currículo antes de enviar",
            description:
              "Envie o arquivo que você acabou de baixar para receber diagnóstico ATS completo e 3 ajustes práticos.",
            href: "/servicos/analisar-curriculo?utm_source=gerador-ats&utm_medium=tool_next_step&utm_content=pos-download",
            badge: "Análise Completa · Pix R$ 9,90",
          },
          secondary: baseConfig.primary,
        }
      : baseConfig;

  const { footerLink } = config;

  return (
    <aside
      aria-label={config.heading}
      data-testid="tool-next-steps-card"
      className={`mt-6 pt-6 border-t border-slate-200 ${className}`.trim()}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="w-1.5 h-5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
        <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0A2540] leading-snug">
          {config.heading}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 items-stretch">
        <Link
          href={config.primary.href}
          onClick={() => trackToolNextStepClick(toolSlug, config.primary.href, "primary")}
          className="h-full group flex flex-col justify-between min-h-[44px] rounded-xl bg-white text-[#0A2540] p-4 sm:p-5 border border-slate-200 hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors"
        >
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#BA2221] mb-1.5">
              {config.primary.badge}
            </span>
            <p className="text-base font-bold leading-snug text-[#0A2540] group-hover:text-[#BA2221] transition-colors">
              {config.primary.label}
            </p>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {config.primary.description}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
            <span>Acessar agora</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href={config.secondary.href}
          onClick={() => trackToolNextStepClick(toolSlug, config.secondary.href, "secondary")}
          className="h-full group flex flex-col justify-between min-h-[44px] rounded-xl bg-white text-[#0A2540] p-4 sm:p-5 border border-slate-200 hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] transition-colors"
        >
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              {config.secondary.badge}
            </span>
            <p className="text-base font-bold leading-snug text-[#0A2540] group-hover:text-[#BA2221] transition-colors">
              {config.secondary.label}
            </p>
            <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
              {config.secondary.description}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </Link>
      </div>

      {footerLink && (
        <p className="mt-4 pt-3.5 border-t border-slate-200/90 text-sm text-slate-700 leading-relaxed">
          {footerLink.prefix}{" "}
          <Link
            href={footerLink.href}
            onClick={() => trackToolNextStepClick(toolSlug, footerLink.href, "footer")}
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/60 underline-offset-4 hover:text-[#BA2221] transition-colors"
          >
            {footerLink.label}
          </Link>
        </p>
      )}
    </aside>
  );
}
