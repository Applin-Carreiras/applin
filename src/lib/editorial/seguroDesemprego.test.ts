import { describe, expect, it } from "vitest";
import {
  SEGURO_DESEMPREGO_TABLE,
  calcularQuantidadeParcelas,
  calcularSeguroDesemprego,
  getRegraElegibilidade,
} from "./seguroDesemprego";

describe("calcularSeguroDesemprego (Lei 7.998/1990 — Tabela 2026)", () => {
  it("mantém a tabela oficial MTE/CODEFAT 2026 (INPC +3,90%)", () => {
    expect(SEGURO_DESEMPREGO_TABLE.referenceYear).toBe(2026);
    expect(SEGURO_DESEMPREGO_TABLE.piso).toBe(1621.0);
    expect(SEGURO_DESEMPREGO_TABLE.faixa1Limite).toBe(2222.17);
    expect(SEGURO_DESEMPREGO_TABLE.faixa2Limite).toBe(3703.99);
    expect(SEGURO_DESEMPREGO_TABLE.faixa2Base).toBe(1777.74);
    expect(SEGURO_DESEMPREGO_TABLE.teto).toBe(2518.65);
  });

  it("bloqueia elegibilidade em pedido de demissão ou justa causa", () => {
    const res = calcularSeguroDesemprego({
      salarioMedio: 3000,
      solicitacao: 1,
      mesesElegibilidade: 18,
      mesesUltimos36: 24,
      tipoDispensa: "pedido_ou_justa_causa",
    });

    expect(res.elegivel).toBe(false);
    expect(res.parcelas).toBe(0);
    expect(res.valorTotal).toBe(0);
    expect(res.motivoInelegibilidade).toContain("pedido de demissão");
  });

  it("evita falso positivo quando há meses suficientes em 36 meses mas não na janela legal de elegibilidade", () => {
    // 1ª solicitação: exige >= 12 nos últimos 18 meses (mesmo tendo 14 nos últimos 36)
    const res1 = calcularSeguroDesemprego({
      salarioMedio: 2500,
      solicitacao: 1,
      mesesElegibilidade: 10,
      mesesUltimos36: 14,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res1.elegivel).toBe(false);
    expect(res1.mesesFaltantes).toBe(2);
    expect(res1.motivoInelegibilidade).toContain("últimos 18 meses");

    // 2ª solicitação: exige >= 9 nos últimos 12 meses (mesmo tendo 15 nos últimos 36)
    const res2 = calcularSeguroDesemprego({
      salarioMedio: 2500,
      solicitacao: 2,
      mesesElegibilidade: 7,
      mesesUltimos36: 15,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res2.elegivel).toBe(false);
    expect(res2.mesesFaltantes).toBe(2);
    expect(res2.motivoInelegibilidade).toContain("últimos 12 meses");

    // 3ª solicitação: exige 6 nos últimos 6 meses (mesmo tendo 24 nos últimos 36)
    const res3 = calcularSeguroDesemprego({
      salarioMedio: 2500,
      solicitacao: 3,
      mesesElegibilidade: 5,
      mesesUltimos36: 24,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res3.elegivel).toBe(false);
    expect(res3.mesesFaltantes).toBe(1);
    expect(res3.motivoInelegibilidade).toContain("últimos 6 meses");
  });

  it("usa a janela recente para elegibilidade e os últimos 36 meses para definir a quantidade de parcelas", () => {
    expect(getRegraElegibilidade(1)).toMatchObject({ minimoMeses: 12, janelaMeses: 18 });
    expect(getRegraElegibilidade(2)).toMatchObject({ minimoMeses: 9, janelaMeses: 12 });
    expect(getRegraElegibilidade(3)).toMatchObject({ minimoMeses: 6, janelaMeses: 6 });

    // 1ª solicitação: 12 meses nos últimos 18 (elegível) + 24 meses nos últimos 36 (5 parcelas)
    const res = calcularSeguroDesemprego({
      salarioMedio: 4000,
      solicitacao: 1,
      mesesElegibilidade: 12,
      mesesUltimos36: 24,
      tipoDispensa: "sem_justa_causa",
    });
    expect(res.elegivel).toBe(true);
    expect(res.parcelas).toBe(5);
    expect(res.valorParcela).toBe(2518.65);
    expect(res.valorTotal).toBe(12593.25);
  });

  it("calcula corretamente 3, 4 e 5 parcelas por solicitação e tempo de registro em 36 meses", () => {
    expect(calcularQuantidadeParcelas(1, 12)).toBe(4);
    expect(calcularQuantidadeParcelas(1, 24)).toBe(5);
    expect(calcularQuantidadeParcelas(2, 9)).toBe(3);
    expect(calcularQuantidadeParcelas(2, 12)).toBe(4);
    expect(calcularQuantidadeParcelas(2, 24)).toBe(5);
    expect(calcularQuantidadeParcelas(3, 6)).toBe(3);
    expect(calcularQuantidadeParcelas(3, 18)).toBe(4);
    expect(calcularQuantidadeParcelas(3, 30)).toBe(5);
  });

  it("aplica trava de piso (salário mínimo 2026) para salários baixos", () => {
    const res = calcularSeguroDesemprego({
      salarioMedio: 1621,
      solicitacao: 1,
      mesesElegibilidade: 12,
      mesesUltimos36: 12,
      tipoDispensa: "sem_justa_causa",
    });

    expect(res.elegivel).toBe(true);
    expect(res.faixaAplicada).toBe("piso");
    expect(res.valorParcela).toBe(1621.0);
    expect(res.parcelas).toBe(4);
    expect(res.valorTotal).toBe(6484.0);
  });

  it("calcula faixa 1, faixa 2 progressiva e trava de teto 2026 corretamente", () => {
    const resFaixa1 = calcularSeguroDesemprego({
      salarioMedio: 2222.17,
      solicitacao: 1,
      mesesElegibilidade: 14,
      mesesUltimos36: 14,
      tipoDispensa: "sem_justa_causa",
    });
    expect(resFaixa1.elegivel).toBe(true);
    expect(resFaixa1.faixaAplicada).toBe("faixa1");
    expect(resFaixa1.valorParcela).toBe(1777.74);

    const resFaixa2 = calcularSeguroDesemprego({
      salarioMedio: 2800,
      solicitacao: 2,
      mesesElegibilidade: 10,
      mesesUltimos36: 15,
      tipoDispensa: "sem_justa_causa",
    });
    expect(resFaixa2.elegivel).toBe(true);
    expect(resFaixa2.faixaAplicada).toBe("faixa2");
    expect(resFaixa2.valorParcela).toBe(2066.65);

    const resTeto = calcularSeguroDesemprego({
      salarioMedio: 4000,
      solicitacao: 3,
      mesesElegibilidade: 6,
      mesesUltimos36: 24,
      tipoDispensa: "sem_justa_causa",
    });
    expect(resTeto.elegivel).toBe(true);
    expect(resTeto.faixaAplicada).toBe("teto");
    expect(resTeto.valorParcela).toBe(2518.65);
    expect(resTeto.parcelas).toBe(5);
    expect(resTeto.valorTotal).toBe(12593.25);
  });
});
