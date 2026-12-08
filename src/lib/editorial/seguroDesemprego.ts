export type SolicitacaoNumero = 1 | 2 | 3;
export type TipoDispensaSeguro = "sem_justa_causa" | "pedido_ou_justa_causa";

/**
 * Tabela oficial de referência MTE/CODEFAT.
 * Centralizada em um único objeto para atualização imediata assim que sair a portaria 2027.
 */
export const SEGURO_DESEMPREGO_TABLE = {
  referenceYear: 2026,
  piso: 1621.0,
  faixa1Limite: 2138.76,
  faixa1Aliquota: 0.8,
  faixa2Limite: 3564.96,
  faixa2Base: 1711.01,
  faixa2AliquotaExcedente: 0.5,
  teto: 2424.11,
} as const;

export interface SeguroDesempregoInput {
  salarioMedio: number;
  solicitacao: SolicitacaoNumero;
  mesesTrabalhados: number;
  tipoDispensa: TipoDispensaSeguro;
}

export interface SeguroDesempregoResult {
  elegivel: boolean;
  motivoInelegibilidade?: string;
  mesesFaltantes: number;
  parcelas: number;
  valorParcela: number;
  valorTotal: number;
  faixaAplicada: "piso" | "faixa1" | "faixa2" | "teto" | "none";
  referenceYear: number;
}

function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function getMinimoMesesPorSolicitacao(solicitacao: SolicitacaoNumero): number {
  if (solicitacao === 1) return 12;
  if (solicitacao === 2) return 9;
  return 6;
}

export function calcularQuantidadeParcelas(
  solicitacao: SolicitacaoNumero,
  mesesTrabalhados: number,
): number {
  const meses = Math.max(0, Math.floor(mesesTrabalhados));
  const minimo = getMinimoMesesPorSolicitacao(solicitacao);
  if (meses < minimo) return 0;

  if (solicitacao === 1) {
    return meses >= 24 ? 5 : 4;
  }
  if (meses >= 24) return 5;
  if (meses >= 12) return 4;
  return 3;
}

export function calcularSeguroDesemprego(
  input: SeguroDesempregoInput,
): SeguroDesempregoResult {
  const { referenceYear, piso, faixa1Limite, faixa1Aliquota, faixa2Limite, faixa2Base, faixa2AliquotaExcedente, teto } =
    SEGURO_DESEMPREGO_TABLE;

  const meses = Math.max(0, Math.floor(input.mesesTrabalhados));
  const salario = Math.max(0, Number.isFinite(input.salarioMedio) ? input.salarioMedio : 0);

  if (input.tipoDispensa !== "sem_justa_causa") {
    return {
      elegivel: false,
      motivoInelegibilidade:
        "No pedido de demissão ou demissão por justa causa, a CLT não libera o Seguro-Desemprego.",
      mesesFaltantes: 0,
      parcelas: 0,
      valorParcela: 0,
      valorTotal: 0,
      faixaAplicada: "none",
      referenceYear,
    };
  }

  const minimoMeses = getMinimoMesesPorSolicitacao(input.solicitacao);
  if (meses < minimoMeses) {
    const faltam = minimoMeses - meses;
    return {
      elegivel: false,
      motivoInelegibilidade: `Para a ${input.solicitacao === 3 ? "3ª ou mais" : `${input.solicitacao}ª`} solicitação, a lei exige no mínimo ${minimoMeses} meses trabalhados com carteira assinada. Faltam ${faltam} ${faltam === 1 ? "mês" : "meses"}.`,
      mesesFaltantes: faltam,
      parcelas: 0,
      valorParcela: 0,
      valorTotal: 0,
      faixaAplicada: "none",
      referenceYear,
    };
  }

  const parcelas = calcularQuantidadeParcelas(input.solicitacao, meses);

  let valorCalculado: number;
  let faixaAplicada: SeguroDesempregoResult["faixaAplicada"];

  if (salario <= faixa1Limite) {
    valorCalculado = salario * faixa1Aliquota;
    if (valorCalculado <= piso) {
      valorCalculado = piso;
      faixaAplicada = "piso";
    } else {
      faixaAplicada = "faixa1";
    }
  } else if (salario <= faixa2Limite) {
    valorCalculado = faixa2Base + (salario - faixa1Limite) * faixa2AliquotaExcedente;
    faixaAplicada = "faixa2";
  } else {
    valorCalculado = teto;
    faixaAplicada = "teto";
  }

  const valorParcela = roundCurrency(Math.min(teto, Math.max(piso, valorCalculado)));
  const valorTotal = roundCurrency(valorParcela * parcelas);

  return {
    elegivel: true,
    mesesFaltantes: 0,
    parcelas,
    valorParcela,
    valorTotal,
    faixaAplicada,
    referenceYear,
  };
}
