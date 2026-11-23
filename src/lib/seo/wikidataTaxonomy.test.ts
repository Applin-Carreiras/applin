import { describe, it, expect } from "vitest";
import { resolveWikidataEntity, WIKIDATA_TOPIC_TAXONOMY } from "./wikidataTaxonomy";

describe("wikidataTaxonomy — Semantic Entity Resolution", () => {
  it("resolves exact core concepts correctly", () => {
    const cv = resolveWikidataEntity("curriculo");
    expect(cv).toBeDefined();
    expect(cv?.qid).toBe("Q186649");
    expect(cv?.url).toBe("https://www.wikidata.org/wiki/Q186649");

    const ats = resolveWikidataEntity("ats");
    expect(ats).toBeDefined();
    expect(ats?.qid).toBe("Q738983");

    const clt = resolveWikidataEntity("clt");
    expect(clt).toBeDefined();
    expect(clt?.qid).toBe("Q4886861");

    const interview = resolveWikidataEntity("entrevista-de-emprego");
    expect(interview).toBeDefined();
    expect(interview?.qid).toBe("Q149999");
  });

  it("handles case insensitivity, accents and punctuation gracefully", () => {
    const cvAccented = resolveWikidataEntity("Currículo");
    expect(cvAccented?.qid).toBe("Q186649");

    const atsCaps = resolveWikidataEntity("ATS");
    expect(atsCaps?.qid).toBe("Q738983");

    const interviewAccented = resolveWikidataEntity("Entrevista de Emprego");
    expect(interviewAccented?.qid).toBe("Q149999");

    const ai = resolveWikidataEntity("Inteligência Artificial");
    expect(ai?.qid).toBe("Q11660");
  });

  it("resolves specific occupational concepts from composite tags", () => {
    const porter = resolveWikidataEntity("currículo para porteiro");
    expect(porter).toBeDefined();
    expect(porter?.qid).toBe("Q1414436"); // Porteiro prioritário sobre currículo

    const driver = resolveWikidataEntity("currículo para motorista");
    expect(driver?.qid).toBe("Q214151");

    const electrician = resolveWikidataEntity("currículo para eletricista");
    expect(electrician?.qid).toBe("Q165030");

    const receptionist = resolveWikidataEntity("currículo para recepcionista");
    expect(receptionist?.qid).toBe("Q154944");

    const cleaner = resolveWikidataEntity("auxiliar de limpeza");
    expect(cleaner?.qid).toBe("Q1325780");

    const generalServices = resolveWikidataEntity("currículo para serviços gerais");
    expect(generalServices?.qid).toBe("Q1325780");
  });

  it("resolves regulatory, technical and Brazilian institutional entities", () => {
    const cnh = resolveWikidataEntity("CNH");
    expect(cnh?.qid).toBe("Q1108253");

    const mei = resolveWikidataEntity("MEI no currículo");
    expect(mei?.qid).toBe("Q20059522");

    const nr10 = resolveWikidataEntity("NR-10");
    expect(nr10?.qid).toBe("Q10337837");

    const whatsapp = resolveWikidataEntity("como enviar currículo pelo WhatsApp");
    expect(whatsapp?.qid).toBe("Q28913988");
  });

  it("returns undefined safely for unknown or empty tags without throwing", () => {
    expect(resolveWikidataEntity("")).toBeUndefined();
    expect(resolveWikidataEntity("tag-totalmente-desconhecida-xyz-123")).toBeUndefined();
  });

  it("ensures every taxonomy entry has valid Wikidata URL and QID format", () => {
    for (const [key, item] of Object.entries(WIKIDATA_TOPIC_TAXONOMY)) {
      expect(key).toMatch(/^[a-z0-9-]+$/);
      expect(item.qid).toMatch(/^Q\d+$/);
      expect(item.url).toBe(`https://www.wikidata.org/wiki/${item.qid}`);
      expect(item.name.length).toBeGreaterThan(0);
    }
  });
});
