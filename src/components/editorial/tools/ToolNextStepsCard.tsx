import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import type { CareerRecommendationItem } from "@/lib/editorial/careerRecommendations";
import { getToolNextSteps } from "@/lib/editorial/tools";

interface CareerRecommendationsBlockProps {
  recommendations: readonly CareerRecommendationItem[];
  heading?: string;
  variant?: "embedded" | "standalone";
  className?: string;
}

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
      <div className="flex items-center gap-2 mb-3">
        <span className="w-1.5 h-4 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
        <HeadingTag className="font-serif text-base sm:text-lg font-bold text-[#0A2540] dark:text-zinc-50 leading-snug">
          {heading}
        </HeadingTag>
      </div>

      <ul className="grid grid-cols-1 md:grid-cols-2 gap-3" role="list">
        {recommendations.map((item) => {
          const itemClassName =
            "group flex flex-col justify-between min-h-[44px] rounded-xl bg-white dark:bg-zinc-950/70 p-4 border border-slate-200 dark:border-zinc-800 hover:border-[#0A2540] dark:hover:border-zinc-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA2221] transition-colors";

          const inner = (
            <>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#BA2221] dark:text-red-400">
                    {item.badge}
                  </span>
                  <span className="inline-block text-xs font-medium text-slate-600 dark:text-zinc-400">
                    {item.sourceLabel}
                  </span>
                </div>
                <p className="text-base font-bold leading-snug text-[#0A2540] dark:text-zinc-100 group-hover:text-[#BA2221] dark:group-hover:text-red-400 transition-colors">
                  {item.title}
                </p>
                <p className="mt-1.5 text-sm text-slate-700 dark:text-zinc-300 leading-relaxed">
                  {item.description}
                </p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A2540] dark:text-zinc-100">
                <span>{item.external ? "Acessar portal oficial" : "Ler guia completo"}</span>
                {item.external ? (
                  <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ArrowRight
                    className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform"
                    aria-hidden="true"
                  />
                )}
              </span>
            </>
          );

          return (
            <li key={item.id} className="flex">
              {item.external ? (
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${itemClassName} w-full`}
                >
                  {inner}
                </a>
              ) : (
                <Link href={item.href} className={`${itemClassName} w-full`}>
                  {inner}
                </Link>
              )}
            </li>
          );
        })}
      </ul>

      <p className="mt-3 text-sm text-slate-600 dark:text-zinc-400 leading-relaxed">
        Recomendações informativas e gratuitas. O Applin não realiza venda ou intermediação de cursos.
      </p>
    </>
  );

  if (variant === "embedded") {
    return (
      <div
        data-testid="tool-career-recommendations"
        className={`mt-5 pt-4 border-t border-slate-200/90 ${className}`.trim()}
      >
        {content}
      </div>
    );
  }

  return (
    <aside
      aria-label={heading}
      data-testid="career-recommendations-card"
      className={`rounded-2xl border border-slate-200 bg-slate-50/90 p-5 sm:p-6 dark:border-zinc-800 dark:bg-zinc-900/50 ${className}`.trim()}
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
  const config = getToolNextSteps(toolSlug);
  if (!config) return null;

  return (
    <aside
      aria-label={config.heading}
      data-testid="tool-next-steps-card"
      className={`mt-6 rounded-2xl border border-slate-200 bg-slate-50/90 p-5 sm:p-6 ${className}`.trim()}
    >
      <div className="flex items-center gap-2 mb-4">
        <span className="w-1.5 h-5 rounded-full bg-[#BA2221] shrink-0" aria-hidden="true" />
        <h3 className="font-serif text-lg sm:text-xl font-bold text-[#0A2540] leading-snug">
          {config.heading}
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        <Link
          href={config.primary.href}
          className="group flex flex-col justify-between min-h-[44px] rounded-xl bg-[#0A2540] text-white p-4 sm:p-5 border border-[#0A2540] hover:bg-[#061526] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA2221] transition-colors"
        >
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-amber-200 mb-1.5">
              {config.primary.badge}
            </span>
            <p className="text-base font-bold leading-snug text-white">
              {config.primary.label}
            </p>
            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
              {config.primary.description}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-white">
            <span>Acessar agora</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </Link>

        <Link
          href={config.secondary.href}
          className="group flex flex-col justify-between min-h-[44px] rounded-xl bg-white text-[#0A2540] p-4 sm:p-5 border-2 border-slate-200 hover:border-[#0A2540] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#BA2221] transition-colors"
        >
          <div>
            <span className="inline-block text-xs font-bold uppercase tracking-wider text-[#BA2221] mb-1.5">
              {config.secondary.badge}
            </span>
            <p className="text-base font-bold leading-snug text-[#0A2540]">
              {config.secondary.label}
            </p>
            <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
              {config.secondary.description}
            </p>
          </div>
          <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#0A2540]">
            <span>Continuar</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" aria-hidden="true" />
          </span>
        </Link>
      </div>

      {config.recommendations && config.recommendations.length > 0 && (
        <CareerRecommendationsBlock
          recommendations={config.recommendations}
          heading={config.recommendationsHeading}
          variant="embedded"
        />
      )}

      {config.footerLink && (
        <p className="mt-4 pt-3.5 border-t border-slate-200/90 text-sm text-slate-700 leading-relaxed">
          {config.footerLink.prefix}{" "}
          <Link
            href={config.footerLink.href}
            className="font-semibold text-[#0A2540] underline decoration-[#BA2221]/60 underline-offset-4 hover:text-[#BA2221] transition-colors"
          >
            {config.footerLink.label}
          </Link>
        </p>
      )}
    </aside>
  );
}
