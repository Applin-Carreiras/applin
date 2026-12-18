import { describe, expect, it } from "vitest";
import { buildLocalTechnicalPreview } from "./localResumePreview";

describe("buildLocalTechnicalPreview (custo R$ 0 de IA)", () => {
  it("extracts word count, contact info and sections from readable resume text", () => {
    const text = `
      Maria Oliveira
      maria.oliveira@exemplo.com.br | (11) 99999-8888
      Experiência Profissional
      Auxiliar Administrativo em Loja Central (2020 - 2024). Controle de estoque e planilhas.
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
    expect(preview.highlights.some((h) => h.includes("E-mail e telefone"))).toBe(true);
  });

  it("flags missing contact or short resume in attentionPoints", () => {
    const preview = buildLocalTechnicalPreview("Curriculo simples sem contato", "curto.pdf");
    expect(preview.hasEmail).toBe(false);
    expect(preview.hasPhone).toBe(false);
    expect(preview.attentionPoints.some((p) => p.includes("contato"))).toBe(true);
    expect(preview.attentionPoints.some((p) => p.includes("curto"))).toBe(true);
  });
});
