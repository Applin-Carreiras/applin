import { describe, expect, it } from "vitest";
import { buildLocalTechnicalPreview } from "./localResumePreview";

describe("buildLocalTechnicalPreview (V1 — custo R$ 0 de IA)", () => {
  it("extracts word count, contact info, detected blocks and allows zero artificial problems on complete resumes", () => {
    const text = `
      Maria Oliveira
      maria.oliveira@exemplo.com.br | (11) 99999-8888
      Experiência Profissional
      Auxiliar Administrativo em Loja Central (2020 - 2024). Controlei estoque, atendi +120 clientes por mês e reduzi 15% os erros de inventário.
      Formação
      Ensino Médio Completo e Curso Técnico em Logística.
      Habilidades
      Excel, atendimento ao cliente, emissão de notas fiscais.
    `.repeat(3);

    const preview = buildLocalTechnicalPreview(text, "Maria_CV.pdf");
    expect(preview.filename).toBe("Maria_CV.pdf");
    expect(preview.wordCount).toBeGreaterThan(80);
    expect(preview.hasEmail).toBe(true);
    expect(preview.hasPhone).toBe(true);
    expect(preview.detectedSectionsCount).toBe(3);
    expect(preview.detectedBlocks).toEqual([
      "Contato",
      "Experiência",
      "Formação",
      "Habilidades",
    ]);
    // Sem teto artificial de 84 pontos e sem problemas inventados
    expect(preview.estimatedScore).toBeGreaterThan(84);
    expect(preview.estimatedScore).toBeLessThanOrEqual(100);
    expect(preview.criticalCount).toBe(0);
    expect(preview.attentionPoints).toHaveLength(0);
    expect(preview.freeFix.hasIssue).toBe(false);
    // Sem penalizar ausência de vaga
    expect(preview.pillars.find((p) => p.id === "keywords")?.score).toBeGreaterThanOrEqual(80);
  });

  it("differentiates 'not identified' from 'absent' when contact or sections are missing", () => {
    const preview = buildLocalTechnicalPreview(
      "Curriculo simples sem contato",
      "curto.pdf"
    );
    expect(preview.hasEmail).toBe(false);
    expect(preview.hasPhone).toBe(false);
    expect(preview.scoreTier).toBe("risco");
    expect(preview.freeFix.hasIssue).toBe(true);
    expect(preview.freeFix.problem.toLowerCase()).toContain("não identificamos");
    expect(
      preview.attentionPoints.some((p) => p.toLowerCase().includes("não identificados"))
    ).toBe(true);
    expect(preview.attentionPoints.some((p) => p.includes("curto"))).toBe(true);
  });
});
