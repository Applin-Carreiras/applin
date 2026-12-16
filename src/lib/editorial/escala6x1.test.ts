import { describe, expect, it } from "vitest";
import {
  FATOR_HORA_NOTURNA,
  getTabelaDivisoresExemplo,
  simularEscala6x1,
} from "./escala6x1";

describe("escala6x1 (Simulador de Escala 6x1 e Valor da Hora Extra)", () => {
  it("calcula hora normal, hora extra 50%/100% e ganho de +10% ao migrar de 220 para 200", () => {
    const res = simularEscala6x1({
      salarioBruto: 1621,
      divisorAtual: 220,
      divisorComparacao: 200,
    });

    expect(res.horaNormal).toBeCloseTo(1621 / 220, 4);
    expect(res.horaExtra50).toBeCloseTo((1621 / 220) * 1.5, 4);
    expect(res.horaExtra100).toBeCloseTo((1621 / 220) * 2, 4);
    expect(res.horaComparacao).toBeCloseTo(1621 / 200, 4);
    expect(res.ganhoPercentual).toBeCloseTo(10.0, 2);
    expect(res.totalAdicionais).toBe(0);
    expect(res.totalBruto).toBe(1621);
  });

  it("calcula ganho de +4,76% (42h) e +22,22% (36h) sobre escala 6x1 (44h)", () => {
    const transicao42 = simularEscala6x1({
      salarioBruto: 2200,
      divisorAtual: 220,
      divisorComparacao: 210,
    });
    expect(transicao42.ganhoPercentual).toBeCloseTo(4.76, 2);

    const jornada36 = simularEscala6x1({
      salarioBruto: 2200,
      divisorAtual: 220,
      divisorComparacao: 180,
    });
    expect(jornada36.ganhoPercentual).toBeCloseTo(22.22, 2);
  });

  it("calcula horas extras 50%/100%, adicional noturno com hora reduzida e reflexo DSR", () => {
    const res = simularEscala6x1({
      salarioBruto: 2200,
      divisorAtual: 220,
      divisorComparacao: 200,
      horasExtras50: 10,
      horasExtras100: 4,
      horasNoturnas: 20,
      diasUteis: 25,
      domingosFeriados: 5,
    });

    // horaNormal = 10
    expect(res.horaNormal).toBe(10);
    expect(res.totalHe50).toBe(150);
    expect(res.totalHe100).toBe(80);

    const expectedNoturnoUnit = 10 * 1.2 * FATOR_HORA_NOTURNA - 10;
    expect(res.adicionalNoturnoUnitario).toBeCloseTo(expectedNoturnoUnit, 4);
    expect(res.totalNoturno).toBeCloseTo(expectedNoturnoUnit * 20, 4);

    const expectedBaseDsr = 150 + 80 + expectedNoturnoUnit * 20;
    expect(res.dsr).toBeCloseTo((expectedBaseDsr / 25) * 5, 4);
    expect(res.totalBruto).toBeCloseTo(2200 + expectedBaseDsr + res.dsr, 4);
  });

  it("gera tabela de exemplo com os 4 divisores padrão CLT", () => {
    const tabela = getTabelaDivisoresExemplo(1621);
    expect(tabela).toHaveLength(4);
    expect(tabela[0].divisor).toBe(220);
    expect(tabela[0].ganhoVs6x1Pct).toBeCloseTo(0, 4);
    expect(tabela[2].divisor).toBe(200);
    expect(tabela[2].ganhoVs6x1Pct).toBeCloseTo(10, 2);
  });
});
