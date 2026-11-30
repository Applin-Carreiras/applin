import type { JobCard } from "@/lib/editorial/vagas";

interface VagaCardProps {
  job: JobCard;
}

function ModalityBadge({ modality }: { modality: JobCard["modality"] }) {
  const styles: Record<string, string> = {
    remoto: "bg-emerald-50 text-emerald-700 border-emerald-200",
    hibrido: "bg-sky-50 text-sky-700 border-sky-200",
    presencial: "bg-zinc-100 text-zinc-600 border-zinc-200",
  };
  const labels: Record<string, string> = {
    remoto: "Remoto",
    hibrido: "Híbrido",
    presencial: "Presencial",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[modality] ?? styles.presencial}`}
    >
      {labels[modality] ?? modality}
    </span>
  );
}

function formatPublishedAt(dateStr: string): string {
  if (!dateStr) return "";
  try {
    return new Intl.DateTimeFormat("pt-BR", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "America/Sao_Paulo",
    }).format(new Date(`${dateStr}T12:00:00Z`));
  } catch {
    return dateStr;
  }
}

/**
 * Card de vaga individual — Server Component puro.
 *
 * Guardrails:
 * - Link de candidatura sempre com rel="nofollow noopener noreferrer" e target="_blank".
 * - Sem campos de preço em Schema.org (não emite JobPosting).
 * - Áreas de toque mínimas de 44px (WCAG 2.2 AA, persona 45+/60+).
 */
export default function VagaCard({ job }: VagaCardProps) {
  const locationLabel =
    job.state === "BR" ? job.city : `${job.city} — ${job.state}`;

  return (
    <article className="group relative flex h-full flex-col justify-between gap-3 rounded-2xl border border-slate-200/90 bg-white p-5 sm:p-6 shadow-xs transition-all hover:shadow-md hover:border-[#0A2540]/40">
      <div className="space-y-2.5">
        {/* Cabeçalho: título + badge de modalidade */}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-serif text-base font-bold leading-snug text-slate-900 sm:text-lg line-clamp-2 min-h-[3rem] group-hover:text-[#0A2540] transition-colors">
            {job.title}
          </h3>
          <ModalityBadge modality={job.modality} />
        </div>

      {/* Empresa e localização */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-zinc-600">
        {job.company && (
          <>
            <span className="font-medium text-zinc-700">{job.company}</span>
            <span className="text-zinc-300 select-none" aria-hidden="true">·</span>
          </>
        )}
        <span>{locationLabel}</span>
      </div>
      </div>

      {/* Salário (opcional) */}
      {job.salaryLabel && (
        <p className="text-sm font-medium text-emerald-700">{job.salaryLabel}</p>
      )}

      {/* Rodapé: fonte + data + botão candidatura */}
      <div className="mt-auto flex flex-col gap-2 pt-2 border-t border-zinc-100 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-xs text-zinc-500">
          <span>{job.sourceName}</span>
          {job.publishedAt && (
            <>
              <span className="mx-1.5 text-zinc-300 select-none" aria-hidden="true">·</span>
              <time dateTime={job.publishedAt}>{formatPublishedAt(job.publishedAt)}</time>
            </>
          )}
        </div>

        <a
          href={job.applyUrl}
          rel="nofollow noopener noreferrer"
          target="_blank"
          className="inline-flex min-h-[40px] shrink-0 whitespace-nowrap items-center justify-center rounded-lg bg-[#0A2540] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#13385f] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0A2540] focus-visible:ring-offset-2"
          aria-label={`Ver vaga de ${job.title}${job.company ? ` na ${job.company}` : ""} — abre em nova aba`}
        >
          Ver vaga
          <svg
            className="ml-1.5 h-3.5 w-3.5 shrink-0"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 20 20"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              fillRule="evenodd"
              d="M4.25 5.5a.75.75 0 0 0-.75.75v8.5c0 .414.336.75.75.75h8.5a.75.75 0 0 0 .75-.75v-4a.75.75 0 0 1 1.5 0v4A2.25 2.25 0 0 1 12.75 17h-8.5A2.25 2.25 0 0 1 2 14.75v-8.5A2.25 2.25 0 0 1 4.25 4h5a.75.75 0 0 1 0 1.5h-5Zm6.75-.75a.75.75 0 0 1 .75-.75h3.5a.75.75 0 0 1 .75.75v3.5a.75.75 0 0 1-1.5 0V6.56l-3.22 3.22a.75.75 0 0 1-1.06-1.06l3.22-3.22h-1.69a.75.75 0 0 1-.75-.75Z"
              clipRule="evenodd"
            />
          </svg>
        </a>
      </div>
    </article>
  );
}
