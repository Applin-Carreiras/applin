import { ChevronDown, MapPin } from "lucide-react";
import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  type ProfissaoCagedUf,
} from "@/lib/editorial/profissoes";

interface ProfissaoUfTableProps {
  titulo: string;
  porUf: readonly ProfissaoCagedUf[];
  janelaInicio: string | null;
  janelaFim: string | null;
}

function UfRows({ rows }: { rows: readonly ProfissaoCagedUf[] }) {
  return (
    <>
      {rows.map((row) => {
        const saldoPositivo = row.saldo >= 0;
        return (
          <tr key={row.uf} className="border-b border-slate-100 last:border-b-0 hover:bg-slate-50/70">
            <td className="py-3 pr-3 font-semibold text-slate-900 whitespace-nowrap">
              <span className="inline-block w-8 font-mono text-xs font-bold text-[#0A2540]">{row.uf}</span>
              <span>{row.nome_uf}</span>
            </td>
            <td className="py-3 px-3 text-right font-semibold text-slate-900 tabular-nums whitespace-nowrap">
              {formatCurrencyBrl(row.salario_admissao_mediano ?? row.salario_admissao_medio)}
            </td>
            <td className="py-3 px-3 text-right text-slate-700 tabular-nums whitespace-nowrap">
              {formatIntegerPtBr(row.admissoes)}
            </td>
            <td
              className={`py-3 px-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                saldoPositivo ? "text-emerald-700" : "text-red-700"
              }`}
            >
              {saldoPositivo ? `+${formatIntegerPtBr(row.saldo)}` : formatIntegerPtBr(row.saldo)}
            </td>
            <td className="py-3 pl-3 text-right text-slate-700 tabular-nums whitespace-nowrap">
              {formatIntegerPtBr(row.admissoes_45_mais)}
            </td>
          </tr>
        );
      })}
    </>
  );
}

export default function ProfissaoUfTable({
  titulo,
  porUf,
  janelaInicio,
  janelaFim,
}: ProfissaoUfTableProps) {
  const validUfs = (porUf ?? []).filter((row) => /^[A-Z]{2}$/.test(row.uf));
  if (validUfs.length === 0) return null;

  const top10 = validUfs.slice(0, 10);
  const restantes = validUfs.slice(10);

  return (
    <section
      aria-labelledby="recorte-uf-heading"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs"
    >
      <div className="flex items-center gap-2.5 mb-2">
        <MapPin className="w-5 h-5 text-[#BA2221] shrink-0" aria-hidden="true" />
        <h2
          id="recorte-uf-heading"
          className="font-serif text-xl sm:text-2xl font-bold text-[#0A2540] tracking-tight"
        >
          Salário e contratações de {titulo} por estado (UF)
        </h2>
      </div>
      <p className="text-sm text-slate-600 mb-5 leading-relaxed">
        Recorte estadual dos últimos 12 meses do Novo CAGED
        {janelaInicio && janelaFim ? ` (${janelaInicio} a ${janelaFim})` : ""}, ordenado por volume
        de admissões CLT.
      </p>

      <div className="overflow-x-auto -mx-2 px-2">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-2.5 pr-3 font-bold">Estado</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Salário mediano</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Admissões (12m)</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Saldo</th>
              <th scope="col" className="py-2.5 pl-3 text-right font-bold">Admissões 45+</th>
            </tr>
          </thead>
          <tbody>
            <UfRows rows={top10} />
          </tbody>
        </table>
      </div>

      {restantes.length > 0 && (
        <details className="group mt-4 pt-3 border-t border-slate-100">
          <summary className="inline-flex items-center gap-2 min-h-[44px] cursor-pointer text-sm font-bold text-[#0A2540] hover:text-[#BA2221] list-none [&::-webkit-details-marker]:hidden">
            <span>Ver todos os {validUfs.length} estados (+{restantes.length} UFs)</span>
            <ChevronDown className="w-4 h-4 group-open:rotate-180 transition-transform" aria-hidden="true" />
          </summary>
          <div className="mt-3 overflow-x-auto -mx-2 px-2">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Estado</th>
                  <th scope="col">Salário mediano</th>
                  <th scope="col">Admissões (12m)</th>
                  <th scope="col">Saldo</th>
                  <th scope="col">Admissões 45+</th>
                </tr>
              </thead>
              <tbody>
                <UfRows rows={restantes} />
              </tbody>
            </table>
          </div>
        </details>
      )}
    </section>
  );
}
