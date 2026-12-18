export type DivisorJornadaClt = 220 | 210 | 200 | 180;

export interface JornadaCltInfo {
  readonly divisor: DivisorJornadaClt;
  readonly horasSemanais: number;
  readonly labelCurto: string;
  readonly labelSelect: string;
  readonly descricao: string;
}

export const JORNADAS_CLT: Readonly<Record<DivisorJornadaClt, JornadaCltInfo>> = {
  220: {
    divisor: 220,
    horasSemanais: 44,
    labelCurto: "Escala 6x1 (44h/sem)",
    labelSelect: "Escala 6x1 (44h/sem • divisor 220)",
    descricao: "Cenário anterior de 44 horas semanais.",
  },
  210: {
    divisor: 210,
    horasSemanais: 42,
    labelCurto: "Transição 42h/sem",
    labelSelect: "Transição 42h/sem • divisor 210",
    descricao: "Transição geral para 42h/sem e 2 folgas desde 16/12 (R$ 11,90/h em R$ 2.500).",
  },
  200: {
    divisor: 200,
    horasSemanais: 40,
    labelCurto: "Escala 5x2 (40h/sem)",
    labelSelect: "Escala 5x2 (40h/sem • divisor 200)",
    descricao: "Jornada de 40 horas semanais com 2 dias de folga.",
  },
  180: {
    divisor: 180,
    horasSemanais: 36,
    labelCurto: "Jornada 36h/sem",
    labelSelect: "Jornada 36h/sem • divisor 180",
    descricao: "Jornada reduzida de 36 horas semanais (6h/dia).",
  },
};

export const DIVISORES_ORDER: readonly DivisorJornadaClt[] = [220, 210, 200, 180];

/** Fator da hora noturna urbana reduzida (52m30s = 52,5 min, Art. 73 §1º CLT). */
export const FATOR_HORA_NOTURNA = 60 / 52.5;

export interface Escala6x1Input {
  readonly salarioBruto: number;
  readonly divisorAtual: DivisorJornadaClt;
  readonly divisorComparacao: DivisorJornadaClt;
  readonly horasExtras50?: number;
  readonly horasExtras100?: number;
  readonly horasNoturnas?: number;
  readonly diasUteis?: number;
  readonly domingosFeriados?: number;
}

export interface Escala6x1Result {
  readonly salarioBruto: number;
  readonly jornadaAtual: JornadaCltInfo;
  readonly jornadaComparacao: JornadaCltInfo;
  readonly horaNormal: number;
  readonly horaExtra50: number;
  readonly horaExtra100: number;
  readonly horaNoturnaTotal: number;
  readonly adicionalNoturnoUnitario: number;
  readonly totalHe50: number;
  readonly totalHe100: number;
  readonly totalNoturno: number;
  readonly dsr: number;
  readonly totalAdicionais: number;
  readonly totalBruto: number;
  readonly horaComparacao: number;
  readonly ganhoPercentual: number;
  readonly diasUteis: number;
  readonly domingosFeriados: number;
}

export interface TabelaDivisorExemploRow {
  readonly divisor: DivisorJornadaClt;
  readonly jornadaLabel: string;
  readonly horaNormal: number;
  readonly horaExtra50: number;
  readonly ganhoVs6x1Pct: number;
}

export function simularEscala6x1(input: Escala6x1Input): Escala6x1Result {
  const salarioBruto =
    Number.isFinite(input.salarioBruto) && input.salarioBruto > 0 ? input.salarioBruto : 0;
  const jornadaAtual = JORNADAS_CLT[input.divisorAtual] ?? JORNADAS_CLT[220];
  const jornadaComparacao = JORNADAS_CLT[input.divisorComparacao] ?? JORNADAS_CLT[200];

  const he50 = Math.max(0, Number.isFinite(input.horasExtras50) ? input.horasExtras50! : 0);
  const he100 = Math.max(0, Number.isFinite(input.horasExtras100) ? input.horasExtras100! : 0);
  const hn = Math.max(0, Number.isFinite(input.horasNoturnas) ? input.horasNoturnas! : 0);
  const diasUteis = Math.max(1, Math.round(Number.isFinite(input.diasUteis) ? input.diasUteis! : 25));
  const domingosFeriados = Math.max(
    0,
    Math.round(Number.isFinite(input.domingosFeriados) ? input.domingosFeriados! : 5),
  );

  const horaNormal = salarioBruto > 0 ? salarioBruto / jornadaAtual.divisor : 0;
  const horaExtra50 = horaNormal * 1.5;
  const horaExtra100 = horaNormal * 2.0;
  const horaNoturnaTotal = horaNormal * 1.2 * FATOR_HORA_NOTURNA;
  const adicionalNoturnoUnitario = Math.max(0, horaNoturnaTotal - horaNormal);

  const totalHe50 = horaExtra50 * he50;
  const totalHe100 = horaExtra100 * he100;
  const totalNoturno = adicionalNoturnoUnitario * hn;

  const baseDsr = totalHe50 + totalHe100 + totalNoturno;
  const dsr = baseDsr > 0 ? (baseDsr / diasUteis) * domingosFeriados : 0;
  const totalAdicionais = baseDsr + dsr;
  const totalBruto = salarioBruto + totalAdicionais;

  const horaComparacao = salarioBruto > 0 ? salarioBruto / jornadaComparacao.divisor : 0;
  const ganhoPercentual =
    horaNormal > 0 ? ((horaComparacao - horaNormal) / horaNormal) * 100 : 0;

  return {
    salarioBruto,
    jornadaAtual,
    jornadaComparacao,
    horaNormal,
    horaExtra50,
    horaExtra100,
    horaNoturnaTotal,
    adicionalNoturnoUnitario,
    totalHe50,
    totalHe100,
    totalNoturno,
    dsr,
    totalAdicionais,
    totalBruto,
    horaComparacao,
    ganhoPercentual,
    diasUteis,
    domingosFeriados,
  };
}

export function getTabelaDivisoresExemplo(
  salarioBase = 1621.0,
): readonly TabelaDivisorExemploRow[] {
  const horaBase220 = salarioBase / 220;
  const labels: Record<DivisorJornadaClt, string> = {
    220: "44h (Escala 6x1)",
    210: "42h (Transição)",
    200: "40h (Escala 5x2)",
    180: "36h (Jornada 6h/dia)",
  };

  return DIVISORES_ORDER.map((divisor) => {
    const horaNormal = salarioBase / divisor;
    return {
      divisor,
      jornadaLabel: labels[divisor],
      horaNormal,
      horaExtra50: horaNormal * 1.5,
      ganhoVs6x1Pct: ((horaNormal - horaBase220) / horaBase220) * 100,
    };
  });
}
