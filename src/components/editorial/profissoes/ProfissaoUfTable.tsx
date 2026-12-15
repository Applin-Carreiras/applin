import { ChevronDown, MapPin } from "lucide-react";
import CsvDownloadButton from "@/components/editorial/CsvDownloadButton";
import {
  formatCurrencyBrl,
  formatIntegerPtBr,
  type ProfissaoCagedUf,
} from "@/lib/editorial/profissoes";

interface ProfissaoUfTableProps {
  titulo: string;
  slug: string;
  cboFormatado: string;
  porUf: readonly ProfissaoCagedUf[];
  janelaInicio: string | null;
  janelaFim: string | null;
  geoCitation?: string | null;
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
  slug,
  cboFormatado,
  porUf,
  janelaInicio,
  janelaFim,
  geoCitation,
}: ProfissaoUfTableProps) {
  const validUfs = (porUf ?? []).filter((row) => /^[A-Z]{2}$/.test(row.uf));
  if (validUfs.length === 0) return null;

  const top10 = validUfs.slice(0, 10);
  const restantes = validUfs.slice(10);

  const periodoCsv = janelaInicio && janelaFim ? `${janelaInicio} a ${janelaFim}` : "12m";
  const csvRows = validUfs.map((row) => [
    row.uf,
    row.nome_uf,
    cboFormatado,
    row.salario_admissao_mediano ?? row.salario_admissao_medio ?? "",
    row.admissoes,
    row.desligamentos ?? "",
    row.saldo,
    row.admissoes_45_mais ?? "",
    periodoCsv,
    "Novo CAGED / MTE (tabulação Applin)",
  ]);

  return (
    <section
      aria-labelledby="recorte-uf-heading"
      className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-8 shadow-xs"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <MapPin className="w-5 h-5 text-[#BA2221] shrink-0" aria-hidden="true" />
            <h2
              id="recorte-uf-heading"
              className="font-heading text-xl sm:text-2xl font-bold text-[#0A2540] tracking-tight"
            >
              Veja seu estado: {titulo} por UF
            </h2>
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Recorte estadual dos últimos 12 meses do Novo CAGED
            {janelaInicio && janelaFim ? ` (${janelaInicio} a ${janelaFim})` : ""}, ordenado por volume
            de admissões formais CLT.
          </p>
        </div>

        <CsvDownloadButton
          filename={`applin-${slug}-por-uf.csv`}
          headers={[
            "UF",
            "Estado",
            "CBO",
            "Salario_Mediano_Admissao_CLT_BRL",
            "Admissoes_CLT_12m",
            "Desligamentos_CLT_12m",
            "Saldo_Liquido_CLT_12m",
            "Admissoes_45_Mais_12m",
            "Periodo",
            "Fonte",
          ]}
          rows={csvRows}
          label="Baixar recorte por UF (CSV)"
        />
      </div>

      {geoCitation && (
        <p className="mb-5 rounded-lg border-l-4 border-[#0A2540] bg-[#F8FAFC] px-4 py-3 text-sm text-slate-700 leading-relaxed">
          {geoCitation}
        </p>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left border-collapse">
          <thead>
            <tr className="border-b-2 border-slate-200 text-xs uppercase tracking-wider text-slate-500">
              <th scope="col" className="py-2.5 pr-3 font-bold">Estado</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Mediana geral</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Admissões (12m)</th>
              <th scope="col" className="py-2.5 px-3 text-right font-bold">Saldo líquido</th>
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
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm text-left border-collapse">
              <thead className="sr-only">
                <tr>
                  <th scope="col">Estado</th>
                  <th scope="col">Mediana geral</th>
                  <th scope="col">Admissões (12m)</th>
                  <th scope="col">Saldo líquido</th>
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
