import { describe, expect, it } from "vitest";
import {
  PIS_PASEP_2027_CONFIG,
  avaliarPisPasep,
  calcularProporcionalPisPasep,
  getTabelaProporcionalPisPasep,
} from "./pisPasep";

describe("pisPasep (Abono Salarial 2027)", () => {
  it("calcula valor proporcional conforme regra MTE (1/12 a 12/12)", () => {
    expect(calcularProporcionalPisPasep(0)).toBe(0);
    expect(calcularProporcionalPisPasep(1)).toBe(135.09);
    expect(calcularProporcionalPisPasep(6)).toBe(810.5);
    expect(calcularProporcionalPisPasep(12)).toBe(PIS_PASEP_2027_CONFIG.salarioMinimoVigente);
    expect(calcularProporcionalPisPasep(15)).toBe(PIS_PASEP_2027_CONFIG.salarioMinimoVigente);
  });

  it("gera tabela proporcional completa com 12 linhas", () => {
    const tabela = getTabelaProporcionalPisPasep();
    expect(tabela).toHaveLength(12);
    expect(tabela[0]).toEqual({ meses: 1, proporcao: "1/12", valor: 135.09 });
    expect(tabela[11]).toEqual({ meses: 12, proporcao: "12/12", valor: 1621 });
  });

  it("aprova elegibilidade para trabalhador CLT privado dentro de todos os critérios", () => {
    const res = avaliarPisPasep({
      mesesTrabalhados: 12,
      mediaSalarial: 1621,
      tempoCadastroCincoAnosOuMais: true,
      tipoEmpregador: "privada",
      mesNascimento: 1,
    });

    expect(res.elegivel).toBe(true);
    expect(res.valorAbono).toBe(1621);
    expect(res.programa).toBe("PIS");
    expect(res.banco).toBe("Caixa Econômica Federal");
    expect(res.calendario.dataLiberacao).toBe("15 de fevereiro de 2027");
    expect(res.checklist.every((item) => item.ok)).toBe(true);
  });

  it("direciona servidor público para PASEP no Banco do Brasil", () => {
    const res = avaliarPisPasep({
      mesesTrabalhados: 6,
      mediaSalarial: 2500,
      tempoCadastroCincoAnosOuMais: true,
      tipoEmpregador: "publico",
      mesNascimento: 11,
    });

    expect(res.elegivel).toBe(true);
    expect(res.valorAbono).toBe(810.5);
    expect(res.programa).toBe("PASEP");
    expect(res.banco).toBe("Banco do Brasil");
    expect(res.calendario.dataLiberacao).toBe("16 de agosto de 2027");
  });

  it("bloqueia empregado doméstico / pessoa física (CPF)", () => {
    const res = avaliarPisPasep({
      mesesTrabalhados: 12,
      mediaSalarial: 1621,
      tempoCadastroCincoAnosOuMais: true,
      tipoEmpregador: "domestico_pf",
      mesNascimento: 3,
    });

    expect(res.elegivel).toBe(false);
    expect(res.valorAbono).toBe(0);
    expect(res.fraseDireta).toContain("domésticos");
    expect(res.checklist.find((i) => i.id === "empregador")?.ok).toBe(false);
  });

  it("bloqueia média salarial acima do teto (R$ 2.765,93) ou menos de 5 anos de cadastro", () => {
    const acimaTeto = avaliarPisPasep({
      mesesTrabalhados: 12,
      mediaSalarial: 3200,
      tempoCadastroCincoAnosOuMais: true,
      tipoEmpregador: "privada",
      mesNascimento: 2,
    });
    expect(acimaTeto.elegivel).toBe(false);
    expect(acimaTeto.checklist.find((i) => i.id === "renda")?.ok).toBe(false);

    const menos5Anos = avaliarPisPasep({
      mesesTrabalhados: 12,
      mediaSalarial: 2000,
      tempoCadastroCincoAnosOuMais: false,
      tipoEmpregador: "privada",
      mesNascimento: 2,
    });
    expect(menos5Anos.elegivel).toBe(false);
    expect(menos5Anos.checklist.find((i) => i.id === "tempo_cadastro")?.ok).toBe(false);
  });
});
