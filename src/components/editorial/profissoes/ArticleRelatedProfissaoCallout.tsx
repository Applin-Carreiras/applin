import Link from "next/link";
import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  formatPortugueseJobTitle,
  type ProfissaoDestaque,
} from "@/lib/editorial/profissoes";

export interface ArticleRelatedProfissaoCalloutProps {
  readonly profissao: ProfissaoDestaque;
}

/**
 * Callout editorial inline ultra-enxuto de interlinkagem `Artigo -> Profissão` (/profissoes/[slug]).
 * Server Component puro (zero JS no cliente), segue o mesmo padrão limpo do `InlineReadAlsoCallout`
 * (borda lateral fina sem caixa pesada), inserido no fluxo de leitura após o 1º H2.
 */
export default function ArticleRelatedProfissaoCallout({
  profissao,
}: ArticleRelatedProfissaoCalloutProps) {
  const displayTitle = formatPortugueseJobTitle(profissao.titulo);

  return (
    <aside
      aria-label={`Dados oficiais da profissão ${displayTitle}`}
      className="not-prose my-6 border-l-[3px] border-[#0A2540] pl-4 py-1 dark:border-zinc-400"
    >
      <p className="text-sm sm:text-base leading-relaxed text-zinc-800 dark:text-zinc-200">
        <span className="font-bold text-[#0A2540] dark:text-zinc-100">
          Dados da profissão (CBO {profissao.cbo_formatado}):{" "}
        </span>
        <Link
          href={`/profissoes/${profissao.slug}`}
          className="font-semibold text-[#0A2540] underline decoration-[#0A2540]/35 underline-offset-4 transition-colors hover:text-[#BA2221] hover:decoration-[#BA2221] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A2540] dark:text-zinc-100 dark:decoration-zinc-400/50 dark:hover:text-red-400"
        >
          {displayTitle} — salário mediano de {formatCurrencyBrl(profissao.salario_admissao_mediano)} e{" "}
          {formatIntegerPtBr(profissao.admissoes_45_mais_12m)} vagas 45+ (ver guia completo →)
        </Link>
      </p>
    </aside>
  );
}
