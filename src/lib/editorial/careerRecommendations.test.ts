import { describe, expect, it } from "vitest";
import {
  CAREER_RECOMMENDATIONS_CATALOG,
  resolveCareerRecommendationsForPost,
} from "./careerRecommendations";

const AGGRESSIVE_COMMERCIAL_PATTERN =
  /(compre agora|oferta imperd[ií]vel|promo[cç][aã]o|desconto exclusivo|checkout|carrinho|clique no an[uú]ncio)/i;

describe("careerRecommendations (Capacitação/EAD, NR e MEI)", () => {
  it("mantém catálogo transparente sem linguagem comercial agressiva ou checkout", () => {
    const items = Object.values(CAREER_RECOMMENDATIONS_CATALOG);
    expect(items.length).toBeGreaterThanOrEqual(6);

    for (const item of items) {
      const combined = `${item.title} ${item.description} ${item.sourceLabel}`;
      expect(combined).not.toMatch(AGGRESSIVE_COMMERCIAL_PATTERN);
      if (item.external) {
        expect(item.href).toMatch(/^https:\/\//);
      } else {
        expect(item.href).toMatch(/^\/(blog|ferramentas)\//);
      }
    }
  });

  it("prioriza Certificações NR e cursos técnicos SENAI para guias operacionais", () => {
    const recs = resolveCareerRecommendationsForPost({
      slug: "curriculo-para-eletricista",
      title: "Currículo de Eletricista: 3 Modelos Prontos, CBO e NR-10",
      cluster: "operacional-tecnico",
      tags: ["eletricista", "nr-10"],
      type: "article",
    });

    expect(recs).toHaveLength(2);
    expect(recs.some((r) => r.topic === "certificacoes-nr")).toBe(true);
    expect(recs.some((r) => r.topic === "capacitacao-ead")).toBe(true);
    expect(recs.every((r) => r.href !== "/blog/curriculo-para-eletricista")).toBe(true);
  });

  it("prioriza Formalização MEI e Sebrae para guias de rescisão CLT e autônomos", () => {
    const recs = resolveCareerRecommendationsForPost({
      slug: "guia-de-calculo-de-rescisao-trabalhista-direitos-e-prazos-clt",
      title: "Guia de Cálculo de Rescisão Trabalhista CLT",
      cluster: "direitos-clt-rescisao",
      tags: ["clt", "rescisao"],
      type: "article",
    });

    expect(recs).toHaveLength(2);
    expect(recs[0]?.topic).toBe("formalizacao-mei");
    expect(recs[0]?.href).toContain("gov.br");
    expect(recs[1]?.topic).toBe("capacitacao-ead");
  });

  it("prioriza SENAC EAD e MEC Aprenda Mais para guias de serviços e atendimento", () => {
    const recs = resolveCareerRecommendationsForPost({
      slug: "curriculo-operador-de-caixa",
      title: "Currículo para Operador de Caixa: Modelo Pronto",
      cluster: "servicos-atendimento",
      tags: ["atendimento", "varejo"],
      type: "article",
    });

    expect(recs).toHaveLength(2);
    expect(recs.every((r) => r.topic === "capacitacao-ead")).toBe(true);
  });

  it("retorna recomendações de capacitação e MEI como fallback em guias gerais", () => {
    const recs = resolveCareerRecommendationsForPost({
      slug: "como-passar-na-gupy-dicas-curriculo",
      title: "Como passar na Gupy: dicas de currículo",
      cluster: "plataformas-recrutamento",
      tags: ["gupy", "ats"],
      type: "article",
    });

    expect(recs).toHaveLength(2);
    expect(recs.some((r) => r.topic === "capacitacao-ead")).toBe(true);
    expect(recs.some((r) => r.topic === "formalizacao-mei")).toBe(true);
  });

  it("retorna lista vazia para notícias (type === 'news')", () => {
    const recs = resolveCareerRecommendationsForPost({
      slug: "novo-caged-2026-brasil-soma-vagas-formais-setores",
      title: "Novo CAGED 2026: Brasil soma novas vagas formais",
      cluster: "direitos-clt-rescisao",
      tags: ["caged", "emprego"],
      type: "news",
    });

    expect(recs).toEqual([]);
  });
});
