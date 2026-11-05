import Link from "next/link";
import { Flag } from "lucide-react";

interface EditorialCorrectionNoticeProps {
  className?: string;
}

export default function EditorialCorrectionNotice({
  className = "",
}: EditorialCorrectionNoticeProps) {
  return (
    <aside
      aria-label="Aviso de correção e atualização editorial"
      className={`rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/40 p-4 sm:p-5 text-sm sm:text-base leading-relaxed text-zinc-700 dark:text-zinc-300 ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5 rounded-lg bg-zinc-200/70 dark:bg-zinc-800 p-2 text-zinc-700 dark:text-zinc-300 shrink-0">
          <Flag className="size-4" aria-hidden="true" />
        </div>
        <div>
          <p className="font-semibold text-zinc-900 dark:text-zinc-100">
            Compromisso com a exatidão dos dados
          </p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Identificou alguma informação que mudou, link quebrado ou dado desatualizado nesta publicação?{" "}
            <Link
              href="/contato-redacao"
              className="font-medium text-emerald-800 dark:text-emerald-400 underline underline-offset-2 hover:text-emerald-950 dark:hover:text-emerald-300"
            >
              Avise a redação do Applin
            </Link>{" "}
            ou consulte nossa{" "}
            <Link
              href="/politica-de-correcoes"
              className="font-medium text-zinc-800 dark:text-zinc-200 underline underline-offset-2 hover:text-zinc-950 dark:hover:text-white"
            >
              Política de Correções
            </Link>{" "}
            para mantermos este guia rigorosamente exato.
          </p>
        </div>
      </div>
    </aside>
  );
}
