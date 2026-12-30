import { describe, expect, it } from "vitest";
import { analyzeResume } from "./analyzeResume";
import { resumeSignals } from "./resumeSignals";

const contact = "Maria Silva | maria@example.org | (11) 99876-5432";
const studies =
  "Formação: ensino médio completo. Habilidades: Excel, organização de pedidos e conferência de documentos.";
const resume = [
  contact,
  "Experiência profissional: 2018 a 2024. Organizei pedidos, conferi notas fiscais e atendi clientes na loja.",
  studies,
].join("\n");

describe("análise estrutural no navegador", () => {
  it.each([
    "Profissional de 52 anos. Experiência em indústria desde 1998. Operei máquinas na linha de montagem.",
    "Trabalho autônomo de 2020 a 2024. Preparei refeições em casa para famílias do bairro.",
    "Atuação como auxiliar de serviços gerais em 2023. Limpeza de salas e organização de materiais.",
  ])("reconhece atividades reais sem exigir vínculo ou métricas — %s", (description) => {
    const result = analyzeResume([contact, description, studies].join("\n"));
    expect(result.score).toBe(100);
    expect(result.dimensions.flatMap((d) => d.suggestions)).toEqual([]);
  });

  it("avalia atuação por conta própria com objetivo e sem contato", () => {
    const result = analyzeResume("Célia Prado. Trabalho por conta própria. Faço barras de calça e ajusto uniformes para clientes do bairro. Gostaria de trabalhar em uma confecção perto de casa.");
    expect(result.dimensions.find(d => d.title === "Contato")?.suggestions).toHaveLength(2);
  });

  it("exclui experiência e ajusta os pesos no primeiro emprego", () => {
    const first = [
      contact,
      "Objetivo: primeiro emprego como auxiliar administrativo no setor de compras da loja.",
      studies,
    ].join("\n");
    const result = analyzeResume(first);
    expect(result.dimensions).toHaveLength(5);
    expect(result.score).toBe(100);
    expect(analyzeResume(first.replace(contact, "Maria Silva")).score).toBe(81);
  });

  it("não confunde períodos com telefone ou idade com produtividade", () => {
    const signals = resumeSignals("2019-2023. Profissional de 55 anos.");
    expect(signals.hasPhone).toBe(false);
    expect(signals.hasMetrics).toBe(false);
    expect(analyzeResume(resume.replace("2018 a 2024", "nascimento 1972")).score).toBeLessThan(100);
  });

  it("mostra todos os ajustes detectados, com pesos proporcionais", () => {
    const result = analyzeResume(
      "Perfil profissional: pessoa com facilidade de aprendizado em busca de oportunidade para o mercado local. Formação em vendas e atendimento em lojas de bairro.",
    );
    expect(result.dimensions.flatMap((d) => d.suggestions).length).toBeGreaterThan(3);
    expect(result.score).toBe(53);
    expect(result.label).toBe("Pode melhorar");
  });

  it("compara sem duplicar termos ou aceitar fragmentos e preserva a nota", () => {
    const result = analyzeResume(resume, "Excel EXCEL, organização, fiscal, logística, C++ e RH");
    expect(result.comparison).toEqual({
      matched: ["EXCEL", "organização"],
      unmatched: ["fiscal", "logística", "C++", "RH"],
    });
    expect(result.score).toBe(analyzeResume(resume).score);
    expect(JSON.stringify(result)).not.toContain("maria@example.org");
  });

  it.each([
    "",
    "currículo simples",
    "palavra ".repeat(60),
    "a".repeat(100_001),
    "Receita de bolo caseiro com farinha ovos leite manteiga chocolate e frutas frescas. Misture tudo em uma vasilha e leve ao forno.",
    "Contrata auxiliar para loja. Requisitos: ensino médio e experiência em vendas no varejo. Benefícios e salário a combinar com os candidatos.",
  ])("recusa texto inadequado, caso %#", (input) => {
    expect(() => analyzeResume(input)).toThrow();
  });
});
