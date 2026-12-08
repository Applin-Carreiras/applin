import { describe, expect, it } from "vitest";
import {
  SEGURO_DESEMPREGO_TABLE,
  calcularQuantidadeParcelas,
  calcularSeguroDesemprego,
} from "./seguroDesemprego";

describe("calcularSeguroDesemprego (Lei 7.998/1990)", () => {
  it("bloqueia elegibilidade em pedido de demissão ou justa causa", () => {
    const res = calcularSeguroDesemprego({
      salarioMedio: 3000,
      solicitacao: 1,
      mesesTrabalhados: 24,
      tipoDispensa: "pedido_ou_justa_causa",
    });

    expect(res.elegivel).toBe(false);
    expect(res.parcelas).toBe(0);
    expect(res.valorTotal).toBe(0);
    expect(res.motivoInelegibilidade).toContain("pedido de demissão");
  });

  it("informa meses faltantes quando não atinge a carência mínima da solicitação", () => {
    const res1 = calcularSeguroDesemprego({
      salarioMedio: 2500,
      solicitacao: 1,
      mesesTrabalhados: 10,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res1.elegivel).toBe(false);
    expect(res1.mesesFaltantes).toBe(2);

    const res2 = calcularSeguroDesemprego({
      salarioMedio: 2500,
      solicitacao: 2,
      mesesTrabalhados: 7,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res2.elegivel).toBe(false);
    expect(res2.mesesFaltantes).toBe(2);
  });

  it("calcula corretamente 3, 4 e 5 parcelas por solicitação e tempo de registro", () => {
    expect(calcularQuantidadeParcelas(1, 12)).toBe(4);
    expect(calcularQuantidadeParcelas(1, 24)).toBe(5);
    expect(calcularQuantidadeParcelas(2, 9)).toBe(3);
    expect(calcularQuantidadeParcelas(2, 12)).toBe(4);
    expect(calcularQuantidadeParcelas(2, 24)).toBe(5);
    expect(calcularQuantidadeParcelas(3, 6)).toBe(3);
    expect(calcularQuantidadeParcelas(3, 18)).toBe(4);
    expect(calcularQuantidadeParcelas(3, 30)).toBe(5);
  });

  it("aplica trava de piso (salário mínimo) para salários baixos", () => {
    const res = calcularSeguroDesemprego({
      salarioMedio: 1621,
      solicitacao: 1,
      mesesTrabalhados: 12,
      tipoDispensa: "sem_justa_causa",
    });

    expect(res.elegivel).toBe(true);
    expect(res.faixaAplicada).toBe("piso");
    expect(res.valorParcela).toBe(SEGURO_DESEMPREGO_TABLE.piso);
    expect(res.parcelas).toBe(4);
  });

  it("calcula faixa 2 progressiva e trava de teto corretamente", () => {
    const resFaixa2 = calcularSeguroDesemprego({
      salarioMedio: 2800,
      solicitacao: 2,
      mesesTrabalhados: 15,
      tipoDispensa: "sem_justa_causa",
    });
    expect(resFaixa2.elegivel).toBe(true);
    expect(resFaixa2.faixaAplicada).toBe("faixa2");
    expect(resFaixa2.valorParcela).toBeGreaterThan(SEGURO_DESEMPREGO_TABLE.faixa2Base);
    expect(resFaixa2.valorParcela).toBeLessThan(SEGURO_DESEMPREGO_TABLE.teto);

    const resTeto = calcularSeguroDesemprego({
      salarioMedio: 5000,
      solicitacao: 3,
      mesesTrabalhados: 24,
      tipoDispensa: "sem_justa_causa",
    });
    expect(resTeto.elegivel).toBe(true);
    expect(resTeto.faixaAplicada).toBe("teto");
    expect(resTeto.valorParcela).toBe(SEGURO_DESEMPREGO_TABLE.teto);
    expect(resTeto.parcelas).toBe(5);
  });
});
