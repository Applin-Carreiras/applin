import { describe, expect, it } from "vitest";
import { buildLocalTechnicalPreview } from "./localResumePreview";

describe("buildLocalTechnicalPreview (custo R$ 0 de IA)", () => {
  it("extracts word count, contact info, 4 pillars and deterministic score from readable resume text", () => {
    const text = `
      Maria Oliveira
      maria.oliveira@exemplo.com.br | (11) 99999-8888
      Experiência Profissional
      Auxiliar Administrativo em Loja Central (2020 - 2024). Controle de estoque, atendimento a +120 clientes e redução de 15% nos erros de inventário.
      Formação
      Ensino Médio Completo e Curso Técnico em Logística.
      Habilidades
      Excel, atendimento ao cliente, emissão de notas fiscais.
    `.repeat(3);

    const preview = buildLocalTechnicalPreview(
      text,
      "Maria_CV.pdf",
      "Auxiliar Administrativo"
    );
    expect(preview.filename).toBe("Maria_CV.pdf");
    expect(preview.wordCount).toBeGreaterThan(80);
    expect(preview.hasEmail).toBe(true);
    expect(preview.hasPhone).toBe(true);
    expect(preview.detectedSectionsCount).toBe(3);
    expect(preview.estimatedScore).toBeGreaterThanOrEqual(42);
    expect(preview.estimatedScore).toBeLessThanOrEqual(84);
    expect(preview.pillars).toHaveLength(4);
    expect(preview.freeFix.problem.length).toBeGreaterThan(10);
    expect(preview.lockedIssues.length).toBeGreaterThanOrEqual(4);
    expect(preview.criticalCount).toBeGreaterThanOrEqual(1);
    expect(
      preview.pillars.some(
        (p) => p.freeSummary.includes("Gupy e Kenoby") || p.lockedHint.includes("Gupy e Kenoby")
      )
    ).toBe(false);
    expect(preview.freeFix.problem.includes("6 segundos")).toBe(false);
    expect(preview.highlights.some((h) => h.includes("E-mail e telefone"))).toBe(
      true
    );
  });

  it("flags missing contact or short resume in attentionPoints and freeFix", () => {
    const preview = buildLocalTechnicalPreview(
      "Curriculo simples sem contato",
      "curto.pdf"
    );
    expect(preview.hasEmail).toBe(false);
    expect(preview.hasPhone).toBe(false);
    expect(preview.scoreTier).toBe("risco");
    expect(preview.freeFix.problem.toLowerCase()).toContain("contato");
    expect(preview.attentionPoints.some((p) => p.includes("contato"))).toBe(
      true
    );
    expect(preview.attentionPoints.some((p) => p.includes("curto"))).toBe(true);
  });
});
