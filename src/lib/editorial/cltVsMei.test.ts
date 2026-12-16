import { describe, expect, it } from "vitest";
import {
  CLT_VS_MEI_CONFIG,
  DAS_POR_ATIVIDADE,
  calcularInss2026,
  calcularIrpf2026,
  simularCltVsMei,
} from "./cltVsMei";

describe("cltVsMei (Simulador CLT x MEI 2027)", () => {
  it("calcula INSS 2026 progressivo respeitando as 4 faixas e o teto oficial", () => {
    expect(calcularInss2026(0)).toBe(0);
    expect(calcularInss2026(1621)).toBeCloseTo(121.57, 2);
    expect(calcularInss2026(3000)).toBeCloseTo(248.6, 2);
    expect(calcularInss2026(12000)).toBe(CLT_VS_MEI_CONFIG.tetoContribuicaoInss);
  });

  it("aplica isenção total de IRPF até R$ 5.000 e redutor linear até R$ 7.350", () => {
    expect(calcularIrpf2026(3000, calcularInss2026(3000))).toBe(0);
    expect(calcularIrpf2026(5000, calcularInss2026(5000))).toBe(0);

    const inss6000 = calcularInss2026(6000);
    const irpf6000 = calcularIrpf2026(6000, inss6000);
    expect(irpf6000).toBeGreaterThan(0);

    const inss8000 = calcularInss2026(8000);
    const irpf8000 = calcularIrpf2026(8000, inss8000);
    expect(irpf8000).toBeGreaterThan(irpf6000);
  });

  it("mostra MEI maior no mês isolado e CLT maior no acumulado anual para mesmo valor bruto (R$ 3.000)", () => {
    const res = simularCltVsMei({
      salarioClt: 3000,
      propostaMei: 3000,
      atividadeMei: "servicos",
      considerarFgts: true,
    });

    expect(res.dasMensal).toBe(DAS_POR_ATIVIDADE.servicos.total);
    expect(res.irpfMensal).toBe(0);
    expect(res.liquidoMensalMei).toBeGreaterThan(res.liquidoMensalClt);
    expect(res.pacoteAnualClt).toBeGreaterThan(res.acumuladoAnualMei);
    expect(res.equilibrio11m).toBeGreaterThan(res.equilibrio12m);
    expect(res.excedeTetoMei).toBe(false);
  });

  it("ativa alerta de teto MEI quando faturamento anual supera R$ 81.000", () => {
    const res = simularCltVsMei({
      salarioClt: 7000,
      propostaMei: 7000,
      atividadeMei: "comercio",
    });

    expect(res.faturamentoAnualMei).toBe(84000);
    expect(res.excedeTetoMei).toBe(true);
  });

  it("zera FGTS anual quando considerarFgts é false", () => {
    const comFgts = simularCltVsMei({
      salarioClt: 3000,
      propostaMei: 3000,
      atividadeMei: "servicos",
      considerarFgts: true,
    });
    const semFgts = simularCltVsMei({
      salarioClt: 3000,
      propostaMei: 3000,
      atividadeMei: "servicos",
      considerarFgts: false,
    });

    expect(semFgts.fgtsAnual).toBe(0);
    expect(comFgts.fgtsAnual).toBeCloseTo(3000 * 0.08 * 13, 2);
    expect(comFgts.pacoteAnualClt - semFgts.pacoteAnualClt).toBeCloseTo(comFgts.fgtsAnual, 2);
  });
});
