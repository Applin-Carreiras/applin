import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getToolNextSteps } from "@/lib/editorial/tools";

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
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-amber-200 mb-1.5">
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
            <span className="inline-block text-[11px] font-bold uppercase tracking-wider text-[#BA2221] mb-1.5">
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
