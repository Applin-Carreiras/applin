export type AtividadeMei = "servicos" | "comercio" | "ambos";

export interface DasAtividadeInfo {
  readonly id: AtividadeMei;
  readonly label: string;
  readonly inss: number;
  readonly tributo: number;
  readonly total: number;
}

export const CLT_VS_MEI_CONFIG = {
  salarioMinimo: 1621.0,
  tetoInss: 8475.55,
  tetoContribuicaoInss: 988.09,
  descontoSimplificadoIrpf: 607.2,
  faixaIsencaoIrpf: 5000.0,
  limiteRedutorIrpf: 7350.0,
  tetoAnualMei: 81000.0,
} as const;

export const DAS_POR_ATIVIDADE: Readonly<Record<AtividadeMei, DasAtividadeInfo>> = {
  servicos: {
    id: "servicos",
    label: "Serviços",
    inss: 81.05,
    tributo: 5.0,
    total: 86.05,
  },
  comercio: {
    id: "comercio",
    label: "Comércio ou Indústria",
    inss: 81.05,
    tributo: 1.0,
    total: 82.05,
  },
  ambos: {
    id: "ambos",
    label: "Comércio e Serviços",
    inss: 81.05,
    tributo: 6.0,
    total: 87.05,
  },
};

export interface CltVsMeiInput {
  readonly salarioClt: number;
  readonly propostaMei: number;
  readonly atividadeMei: AtividadeMei;
  readonly vaVrClt?: number;
  readonly outrosBeneficiosClt?: number;
  readonly custosMei?: number;
  readonly considerarFgts?: boolean;
}

export interface CltVsMeiResult {
  readonly salarioClt: number;
  readonly propostaMei: number;
  readonly dasInfo: DasAtividadeInfo;
  readonly dasMensal: number;
  readonly inssMensal: number;
  readonly irpfMensal: number;
  readonly salarioLiquidoBaseClt: number;
  readonly liquidoMensalClt: number;
  readonly decimoTerceiroLiquido: number;
  readonly tercoFeriasLiquido: number;
  readonly fgtsAnual: number;
  readonly pacoteAnualClt: number;
  readonly liquidoMensalMei: number;
  readonly acumuladoAnualMei: number;
  readonly faturamentoAnualMei: number;
  readonly excedeTetoMei: boolean;
  readonly diffMensal: number;
  readonly diffAnual: number;
  readonly equilibrio12m: number;
  readonly equilibrio11m: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Cálculo progressivo do INSS 2026 (Portaria Interministerial MPS/MF nº 13/2026).
 */
export function calcularInss2026(salarioBruto: number): number {
  if (!Number.isFinite(salarioBruto) || salarioBruto <= 0) return 0;

  let total = 0;
  const f1 = Math.min(salarioBruto, 1621.0);
  total += f1 * 0.075;

  if (salarioBruto > 1621.0) {
    total += (Math.min(salarioBruto, 2902.84) - 1621.0) * 0.09;
  }
  if (salarioBruto > 2902.84) {
    total += (Math.min(salarioBruto, 4354.27) - 2902.84) * 0.12;
  }
  if (salarioBruto > 4354.27) {
    total += (Math.min(salarioBruto, CLT_VS_MEI_CONFIG.tetoInss) - 4354.27) * 0.14;
  }

  return round2(Math.min(total, CLT_VS_MEI_CONFIG.tetoContribuicaoInss));
}

/**
 * Cálculo do IRPF 2026/2027 conforme Lei nº 15.270/2025:
 * - Isenção total para rendimentos mensais até R$ 5.000,00;
 * - Redutor linear progressivo entre R$ 5.000,01 e R$ 7.350,00;
 * - Desconto simplificado mensal de R$ 607,20 quando mais vantajoso que o INSS.
 */
export function calcularIrpf2026(salarioBruto: number, inss: number): number {
  if (!Number.isFinite(salarioBruto) || salarioBruto <= CLT_VS_MEI_CONFIG.faixaIsencaoIrpf) {
    return 0;
  }

  const deducaoLegal = Math.max(Number.isFinite(inss) ? inss : 0, CLT_VS_MEI_CONFIG.descontoSimplificadoIrpf);
  const baseCalculo = Math.max(0, salarioBruto - deducaoLegal);

  let impostoTabela = 0;
  if (baseCalculo <= 2428.8) {
    impostoTabela = 0;
  } else if (baseCalculo <= 2826.65) {
    impostoTabela = baseCalculo * 0.075 - 182.16;
  } else if (baseCalculo <= 3751.05) {
    impostoTabela = baseCalculo * 0.15 - 394.16;
  } else if (baseCalculo <= 4664.68) {
    impostoTabela = baseCalculo * 0.225 - 675.49;
  } else {
    impostoTabela = baseCalculo * 0.275 - 908.73;
  }

  impostoTabela = Math.max(0, impostoTabela);

  if (salarioBruto <= CLT_VS_MEI_CONFIG.limiteRedutorIrpf) {
    const redutor = Math.max(0, 978.62 - 0.133145 * salarioBruto);
    return round2(Math.max(0, impostoTabela - redutor));
  }

  return round2(impostoTabela);
}

export function simularCltVsMei(input: CltVsMeiInput): CltVsMeiResult {
  const salarioClt = Number.isFinite(input.salarioClt) && input.salarioClt > 0 ? input.salarioClt : 0;
  const propostaMei = Number.isFinite(input.propostaMei) && input.propostaMei > 0 ? input.propostaMei : 0;
  const vaVrClt = Number.isFinite(input.vaVrClt) && (input.vaVrClt ?? 0) > 0 ? input.vaVrClt! : 0;
  const outrosBeneficiosClt =
    Number.isFinite(input.outrosBeneficiosClt) && (input.outrosBeneficiosClt ?? 0) > 0
      ? input.outrosBeneficiosClt!
      : 0;
  const custosMei = Number.isFinite(input.custosMei) && (input.custosMei ?? 0) > 0 ? input.custosMei! : 0;
  const considerarFgts = input.considerarFgts ?? true;

  const dasInfo = DAS_POR_ATIVIDADE[input.atividadeMei] ?? DAS_POR_ATIVIDADE.servicos;

  // CLT
  const inssMensal = calcularInss2026(salarioClt);
  const irpfMensal = calcularIrpf2026(salarioClt, inssMensal);
  const salarioLiquidoBaseClt = round2(Math.max(0, salarioClt - inssMensal - irpfMensal));
  const liquidoMensalClt = round2(salarioLiquidoBaseClt + vaVrClt + outrosBeneficiosClt);

  // 13º líquido + 1/3 de férias líquido estimados
  const decimoTerceiroLiquido = salarioLiquidoBaseClt;
  const tercoFeriasBruto = salarioClt / 3;
  const inssComFerias = calcularInss2026(salarioClt + tercoFeriasBruto);
  const inssFerias = Math.max(0, inssComFerias - inssMensal);
  const irpfFerias = Math.max(
    0,
    calcularIrpf2026(salarioClt + tercoFeriasBruto, inssMensal + inssFerias) - irpfMensal,
  );
  const tercoFeriasLiquido = round2(Math.max(0, tercoFeriasBruto - inssFerias - irpfFerias));

  // FGTS: 8% sobre 12 salários + 8% sobre 13º
  const fgtsAnual = considerarFgts ? round2(salarioClt * 0.08 * 13) : 0;
  const pacoteAnualClt = round2(
    liquidoMensalClt * 12 + decimoTerceiroLiquido + tercoFeriasLiquido + fgtsAnual,
  );

  // MEI
  const dasMensal = propostaMei > 0 ? dasInfo.total : 0;
  const liquidoMensalMei = round2(Math.max(0, propostaMei - dasMensal - custosMei));
  const acumuladoAnualMei = round2(liquidoMensalMei * 12);
  const faturamentoAnualMei = round2(propostaMei * 12);
  const excedeTetoMei = faturamentoAnualMei > CLT_VS_MEI_CONFIG.tetoAnualMei;

  // Diferenças
  const diffMensal = round2(liquidoMensalMei - liquidoMensalClt);
  const diffAnual = round2(pacoteAnualClt - acumuladoAnualMei);

  // Ponto de equilíbrio (quanto faturar no MEI para igualar pacoteAnualClt)
  const equilibrio12m =
    salarioClt > 0 ? round2(pacoteAnualClt / 12 + dasInfo.total + custosMei) : 0;
  const equilibrio11m =
    salarioClt > 0 ? round2(pacoteAnualClt / 11 + dasInfo.total + custosMei) : 0;

  return {
    salarioClt,
    propostaMei,
    dasInfo,
    dasMensal,
    inssMensal,
    irpfMensal,
    salarioLiquidoBaseClt,
    liquidoMensalClt,
    decimoTerceiroLiquido,
    tercoFeriasLiquido,
    fgtsAnual,
    pacoteAnualClt,
    liquidoMensalMei,
    acumuladoAnualMei,
    faturamentoAnualMei,
    excedeTetoMei,
    diffMensal,
    diffAnual,
    equilibrio12m,
    equilibrio11m,
  };
}
