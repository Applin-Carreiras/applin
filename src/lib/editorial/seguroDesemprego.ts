export type SolicitacaoNumero = 1 | 2 | 3;
export type TipoDispensaSeguro = "sem_justa_causa" | "pedido_ou_justa_causa";

/**
 * Tabela oficial de referência MTE/CODEFAT (INPC +3,90% — vigente em 2026).
 * Centralizada em um único objeto para atualização imediata assim que sair a portaria 2027.
 */
export const SEGURO_DESEMPREGO_TABLE = {
  referenceYear: 2026,
  piso: 1621.0,
  faixa1Limite: 2222.17,
  faixa1Aliquota: 0.8,
  faixa2Limite: 3703.99,
  faixa2Base: 1777.74,
  faixa2AliquotaExcedente: 0.5,
  teto: 2518.65,
} as const;

export interface RegraElegibilidadeSeguro {
  minimoMeses: number;
  janelaMeses: number;
  descricaoJanela: string;
}

export interface SeguroDesempregoInput {
  salarioMedio: number;
  solicitacao: SolicitacaoNumero;
  /** Meses trabalhados na janela legal de carência (18, 12 ou 6 meses conforme a solicitação). */
  mesesElegibilidade: number;
  /** Total de meses trabalhados com carteira assinada nos últimos 36 meses (define 3, 4 ou 5 parcelas). */
  mesesUltimos36: number;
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

export function getRegraElegibilidade(solicitacao: SolicitacaoNumero): RegraElegibilidadeSeguro {
  if (solicitacao === 1) {
    return {
      minimoMeses: 12,
      janelaMeses: 18,
      descricaoJanela: "nos últimos 18 meses",
    };
  }
  if (solicitacao === 2) {
    return {
      minimoMeses: 9,
      janelaMeses: 12,
      descricaoJanela: "nos últimos 12 meses",
    };
  }
  return {
    minimoMeses: 6,
    janelaMeses: 6,
    descricaoJanela: "nos últimos 6 meses imediatamente anteriores à demissão",
  };
}

export function getMinimoMesesPorSolicitacao(solicitacao: SolicitacaoNumero): number {
  return getRegraElegibilidade(solicitacao).minimoMeses;
}

export function calcularQuantidadeParcelas(
  solicitacao: SolicitacaoNumero,
  mesesUltimos36: number,
): number {
  const meses = Math.min(36, Math.max(0, Math.floor(mesesUltimos36)));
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

  const regra = getRegraElegibilidade(input.solicitacao);
  const mesesJanela = Math.min(
    regra.janelaMeses,
    Math.max(0, Math.floor(Number.isFinite(input.mesesElegibilidade) ? input.mesesElegibilidade : 0)),
  );
  const meses36 = Math.min(
    36,
    Math.max(
      mesesJanela,
      Math.floor(Number.isFinite(input.mesesUltimos36) ? input.mesesUltimos36 : 0),
    ),
  );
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

  if (mesesJanela < regra.minimoMeses) {
    const faltam = regra.minimoMeses - mesesJanela;
    return {
      elegivel: false,
      motivoInelegibilidade: `Para a ${input.solicitacao === 3 ? "3ª ou mais" : `${input.solicitacao}ª`} solicitação, a Lei nº 7.998/1990 exige no mínimo ${regra.minimoMeses} meses trabalhados com carteira assinada ${regra.descricaoJanela}. Faltam ${faltam} ${faltam === 1 ? "mês" : "meses"} nessa janela.`,
      mesesFaltantes: faltam,
      parcelas: 0,
      valorParcela: 0,
      valorTotal: 0,
      faixaAplicada: "none",
      referenceYear,
    };
  }

  const parcelas = calcularQuantidadeParcelas(input.solicitacao, meses36);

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
