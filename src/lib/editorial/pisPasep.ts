export type TipoEmpregadorPis = "privada" | "publico" | "domestico_pf";

export interface CalendarioPisMes {
  readonly mes: number;
  readonly nomeMes: string;
  readonly dataLiberacao: string;
}

export const PIS_PASEP_2027_CONFIG = {
  anoPagamento: 2027,
  anoBase: 2025,
  salarioMinimoVigente: 1621.0,
  tetoMediaSalarialMensal: 2765.93,
  prazoFinalSaque: "29 de dezembro de 2027",
  calendarioPorNascimento: [
    { mes: 1, nomeMes: "Janeiro", dataLiberacao: "15 de fevereiro de 2027" },
    { mes: 2, nomeMes: "Fevereiro", dataLiberacao: "15 de março de 2027" },
    { mes: 3, nomeMes: "Março", dataLiberacao: "15 de abril de 2027" },
    { mes: 4, nomeMes: "Abril", dataLiberacao: "15 de abril de 2027" },
    { mes: 5, nomeMes: "Maio", dataLiberacao: "17 de maio de 2027" },
    { mes: 6, nomeMes: "Junho", dataLiberacao: "17 de maio de 2027" },
    { mes: 7, nomeMes: "Julho", dataLiberacao: "15 de junho de 2027" },
    { mes: 8, nomeMes: "Agosto", dataLiberacao: "15 de junho de 2027" },
    { mes: 9, nomeMes: "Setembro", dataLiberacao: "15 de julho de 2027" },
    { mes: 10, nomeMes: "Outubro", dataLiberacao: "15 de julho de 2027" },
    { mes: 11, nomeMes: "Novembro", dataLiberacao: "16 de agosto de 2027" },
    { mes: 12, nomeMes: "Dezembro", dataLiberacao: "16 de agosto de 2027" },
  ] as readonly CalendarioPisMes[],
} as const;

export interface PisPasepInput {
  readonly mesesTrabalhados: number;
  readonly mediaSalarial: number;
  readonly tempoCadastroCincoAnosOuMais: boolean;
  readonly tipoEmpregador: TipoEmpregadorPis;
  readonly mesNascimento: number;
}

export interface PisPasepChecklistItem {
  readonly id: "meses" | "renda" | "tempo_cadastro" | "empregador";
  readonly ok: boolean;
  readonly texto: string;
}

export interface PisPasepResult {
  readonly elegivel: boolean;
  readonly valorAbono: number;
  readonly mesesConsiderados: number;
  readonly programa: "PIS" | "PASEP";
  readonly banco: string;
  readonly canal: string;
  readonly calendario: CalendarioPisMes;
  readonly fraseDireta: string;
  readonly checklist: readonly PisPasepChecklistItem[];
}

export interface TabelaProporcionalPisRow {
  readonly meses: number;
  readonly proporcao: string;
  readonly valor: number;
}

function formatBRL(valor: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(Number.isFinite(valor) ? valor : 0);
}

/**
 * Calcula o valor proporcional do Abono Salarial conforme a regra do MTE
 * (arredondamento para cima na casa dos centavos quando fração de 1/12).
 */
export function calcularProporcionalPisPasep(meses: number): number {
  const mesesInt = Math.max(0, Math.min(12, Math.floor(Number.isFinite(meses) ? meses : 0)));
  if (mesesInt <= 0) return 0;
  if (mesesInt >= 12) return PIS_PASEP_2027_CONFIG.salarioMinimoVigente;
  return Math.ceil(((PIS_PASEP_2027_CONFIG.salarioMinimoVigente / 12) * mesesInt) * 100) / 100;
}

export function getTabelaProporcionalPisPasep(): readonly TabelaProporcionalPisRow[] {
  const rows: TabelaProporcionalPisRow[] = [];
  for (let m = 1; m <= 12; m++) {
    rows.push({
      meses: m,
      proporcao: `${m}/12`,
      valor: calcularProporcionalPisPasep(m),
    });
  }
  return rows;
}

export function avaliarPisPasep(input: PisPasepInput): PisPasepResult {
  const mesesConsiderados = Math.max(
    0,
    Math.min(12, Math.floor(Number.isFinite(input.mesesTrabalhados) ? input.mesesTrabalhados : 0)),
  );
  const mediaSalarial =
    Number.isFinite(input.mediaSalarial) && input.mediaSalarial > 0 ? input.mediaSalarial : 0;

  const tempoOk = Boolean(input.tempoCadastroCincoAnosOuMais);
  const empregadorOk = input.tipoEmpregador === "privada" || input.tipoEmpregador === "publico";
  const mesesOk = mesesConsiderados >= 1;
  const rendaOk =
    mediaSalarial > 0 && mediaSalarial <= PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal;

  const elegivel = tempoOk && empregadorOk && mesesOk && rendaOk;
  const valorAbono = elegivel ? calcularProporcionalPisPasep(mesesConsiderados) : 0;

  const calendario =
    PIS_PASEP_2027_CONFIG.calendarioPorNascimento.find((c) => c.mes === input.mesNascimento) ??
    PIS_PASEP_2027_CONFIG.calendarioPorNascimento[0];

  const isPublico = input.tipoEmpregador === "publico";
  const programa: "PIS" | "PASEP" = isPublico ? "PASEP" : "PIS";
  const banco = isPublico ? "Banco do Brasil" : "Caixa Econômica Federal";
  const canal = isPublico
    ? "Crédito em conta BB, TED/PIX via Gov.br ou agências BB"
    : "Conta Caixa, app Caixa Tem ou casas lotéricas";

  let fraseDireta: string;
  if (elegivel) {
    fraseDireta = `Você cumpre os critérios básicos para receber cerca de ${formatBRL(valorAbono)} a partir de ${calendario.dataLiberacao} pelo ${banco} (${programa}).`;
  } else if (!empregadorOk) {
    fraseDireta =
      "Empregados domésticos ou contratados por pessoa física (CPF) não recebem o Abono Salarial PIS/PASEP pela Lei nº 7.998/1990.";
  } else if (!mesesOk) {
    fraseDireta =
      "É necessário ter trabalhado pelo menos 30 dias (1 mês) com carteira assinada no ano-base para ter direito ao abono.";
  } else if (!rendaOk) {
    fraseDireta = `A média salarial informada (${formatBRL(mediaSalarial)}) ultrapassa o teto de elegibilidade (${formatBRL(PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal)}) ou está zerada.`;
  } else {
    fraseDireta =
      "É exigido ter pelo menos 5 anos de inscrição no PIS/PASEP para liberar o benefício neste ciclo.";
  }

  const checklist: PisPasepChecklistItem[] = [
    {
      id: "meses",
      ok: mesesOk,
      texto: mesesOk
        ? `Tempo trabalhado no ano-base: ${mesesConsiderados} ${mesesConsiderados === 1 ? "mês" : "meses"} (mínimo de 30 dias atendido).`
        : "Tempo trabalhado no ano-base: menos de 30 dias registrados.",
    },
    {
      id: "renda",
      ok: rendaOk,
      texto: rendaOk
        ? `Média salarial (${formatBRL(mediaSalarial)}) dentro do teto de ${formatBRL(PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal)}.`
        : `Média salarial (${formatBRL(mediaSalarial)}) acima do teto de ${formatBRL(PIS_PASEP_2027_CONFIG.tetoMediaSalarialMensal)} ou zerada.`,
    },
    {
      id: "tempo_cadastro",
      ok: tempoOk,
      texto: tempoOk
        ? "Inscrição no PIS/PASEP há 5 anos ou mais."
        : "Inscrição no PIS/PASEP com menos de 5 anos.",
    },
    {
      id: "empregador",
      ok: empregadorOk,
      texto: empregadorOk
        ? "Empregador Pessoa Jurídica (empresa privada ou órgão público) com envio no eSocial/RAIS."
        : "Empregador Pessoa Física / Doméstico (sem cobertura pela Lei nº 7.998/1990).",
    },
  ];

  return {
    elegivel,
    valorAbono,
    mesesConsiderados,
    programa,
    banco,
    canal,
    calendario,
    fraseDireta,
    checklist,
  };
}
