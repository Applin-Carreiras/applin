import { describe, expect, it } from "vitest";
import { parseResumeText } from "./parser";
import { buildDocxBytes, buildMarkdown, buildPdfBytes } from "./generators";
import { EMPTY_RESUME, type ResumeData } from "./types";

const SAMPLE_TEXT = `
Maria Aparecida Silva
Auxiliar Administrativo | Atendimento ao Cliente
São Paulo, SP | (11) 98765-4321 | maria.silva@exemplo.com.br

Resumo Profissional
Profissional com 8 anos de experiência em rotinas administrativas e atendimento ao público.

Habilidades
Sistemas: Pacote Office, Excel, Emissão de Notas Fiscais

Experiência Profissional
Auxiliar Administrativo | Jan 2020 - Atualidade
Comércio Paulista Ltda | São Paulo, SP
- Controle de planilhas e atendimento presencial e por WhatsApp.

Formação Acadêmica
Ensino Médio Completo | Jan 2012 - Dez 2014
E.E. João Kopke | São Paulo, SP
`;

describe("curriculo-ats parser & generators", () => {
  it("extrai dados básicos, habilidades, experiência e formação de texto linear", () => {
    const parsed = parseResumeText(SAMPLE_TEXT);
    expect(parsed.basics.name).toBe("Maria Aparecida Silva");
    expect(parsed.basics.email).toBe("maria.silva@exemplo.com.br");
    expect(parsed.basics.phone).toContain("98765-4321");
    expect(parsed.summary).toContain("8 anos de experiência");
    expect(parsed.skills[0]?.items).toContain("Excel");
    expect(parsed.experience.length).toBe(1);
    expect(parsed.experience[0]?.start_date).toBe("2020-01");
    expect(parsed.experience[0]?.end_date).toBe("Atual");
    expect(parsed.education.length).toBe(1);
  });

  it("gera Markdown, DOCX e PDF válidos sem depender de Python ou LaTeX", async () => {
    const sample: ResumeData = {
      ...EMPTY_RESUME,
      basics: {
        name: "Carlos Eduardo Souza",
        headline: "Porteiro e Controlador de Acesso",
        email: "carlos@exemplo.com.br",
        phone: "(11) 99999-0000",
        location: "Campinas, SP",
      },
      summary: "Profissional pontual com experiência em portaria e CFTV.",
      skills: [{ category: "Competências", items: ["Controle de acesso", "Interfonia", "CFTV"] }],
      experience: [
        {
          company: "Condomínio Parque das Flores",
          location: "Campinas, SP",
          role: "Porteiro",
          start_date: "2021-03",
          end_date: "Atual",
          highlights: ["Controle de entrada de visitantes e entregas."],
        },
      ],
      education: [
        {
          institution: "E.E. Bento Quirino",
          degree: "Ensino Médio Completo",
          start_date: "2010-02",
          end_date: "2012-12",
        },
      ],
    };

    const md = buildMarkdown(sample);
    expect(md).toContain("# Carlos Eduardo Souza");
    expect(md).toContain("## EXPERIÊNCIA PROFISSIONAL");

    const docxBytes = await buildDocxBytes(sample);
    expect(docxBytes.length).toBeGreaterThan(500);
    // DOCX é um arquivo ZIP (assinatura PK)
    expect(docxBytes[0]).toBe(0x50);
    expect(docxBytes[1]).toBe(0x4b);

    const pdfBytes = await buildPdfBytes(sample);
    expect(pdfBytes.length).toBeGreaterThan(500);
    const pdfHead = new TextDecoder("ascii").decode(pdfBytes.slice(0, 5));
    expect(pdfHead).toBe("%PDF-");
  });
});
