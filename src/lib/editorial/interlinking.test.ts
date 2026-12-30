import { describe, expect, it } from "vitest";
import { getContextualLinks } from "./interlinking";
import { blogPostsFromRegistry } from "./registry";

describe("getContextualLinks", () => {
  const published = blogPostsFromRegistry.filter((p) => p.status === "published");

  it.each([
    ["erros-no-curriculo", "Erros no currículo", "analisador-curriculo"],
    ["revisar-curriculo", "Como revisar o currículo", "analisador-curriculo"],
    ["alternativa-ao-canva-para-curriculo-ats", "Currículo no Canva", "analisador-curriculo"],
    ["modelo-de-curriculo", "Modelo de currículo", "gerador-curriculo-ats"],
    ["erros-no-curriculo-whatsapp", "Enviar currículo pelo WhatsApp", "gerador-mensagem-whatsapp"],
  ])("preserva a intenção de %s", (slug, title, expected) => {
    const post = { ...published[0], type: undefined, slug, title, tags: [], cluster: "carreira" as const };
    expect(getContextualLinks(post, []).tool?.slug).toBe(expected);
  });

  it("never returns the current post itself", () => {
    const sample = published[0];
    const result = getContextualLinks(sample, published);
    expect(result.article?.slug).not.toBe(sample.slug);
  });

  it("maps CLT/rescisão articles to calculadora-rescisao-clt", () => {
    const cltPost = {
      ...published[0],
      slug: "como-calcular-rescisao-clt-sem-justa-causa",
      title: "Como calcular rescisão CLT e multa do FGTS",
      tags: ["rescisao", "fgts"],
    };
    const result = getContextualLinks(cltPost, published);
    expect(result.tool?.slug).toBe("calculadora-rescisao-clt");
  });

  it("maps salário líquido / INSS articles to calculadora-salario-liquido-clt", () => {
    const salaryPost = {
      ...published[0],
      slug: "tabela-inss-2026-desconto-salario",
      title: "Tabela do INSS e IRRF no holerite",
      tags: ["inss", "salario"],
    };
    const result = getContextualLinks(salaryPost, published);
    expect(result.tool?.slug).toBe("calculadora-salario-liquido-clt");
  });

  it("maps WhatsApp/entrevista articles to gerador-mensagem-whatsapp", () => {
    const waPost = {
      ...published[0],
      slug: "como-enviar-curriculo-pelo-whatsapp",
      title: "Como enviar currículo para recrutador no WhatsApp",
      cluster: "processos-seletivos" as const,
      tags: ["whatsapp"],
    };
    const result = getContextualLinks(waPost, published);
    expect(result.tool?.slug).toBe("gerador-mensagem-whatsapp");
  });

  it("uses editorial overrides for salary-focused news with generic CLT tags", () => {
    const result = getContextualLinks(
      {
        ...published[0],
        slug: "novo-caged-2026-brasil-soma-vagas-formais-setores",
        title: "Novo CAGED 2026: Brasil soma vagas formais",
        tags: ["novo-caged", "mercado-de-trabalho", "clt"],
      },
      published,
    );

    expect(result.tool?.slug).toBe("calculadora-salario-liquido-clt");
  });

  it("can disable an irrelevant automatic tool card", () => {
    const result = getContextualLinks(
      {
        ...published[0],
        slug: "como-comprovar-experiencia-sem-carteira-assinada",
        title: "Como comprovar experiência sem carteira assinada",
        tags: ["experiência", "trabalho informal", "CLT"],
      },
      published,
    );

    expect(result.tool).toBeNull();
  });

  it("prioritizes evergreen articles (type !== 'news') when currentPost is news", () => {
    const newsCandidate = {
      ...published[0],
      slug: "outra-noticia-recente",
      type: "news" as const,
      cluster: "carreira" as const,
    };
    const evergreenCandidate = {
      ...published[0],
      slug: "guia-evergreen-carreira",
      type: "guide" as const,
      cluster: "carreira" as const,
    };
    const currentNews = {
      ...published[0],
      slug: "noticia-salario-minimo-2027",
      type: "news" as const,
      cluster: "carreira" as const,
      title: "Novo salário mínimo e impacto no INSS",
      tags: ["salario-minimo", "inss"],
    };

    const result = getContextualLinks(currentNews, [newsCandidate, evergreenCandidate]);
    expect(result.article?.slug).toBe("guia-evergreen-carreira");
    expect(result.tool?.slug).toBe("calculadora-salario-liquido-clt");
  });

  it("ranks contextual article by tags/keywords and evergreen priority over first same-cluster news", () => {
    const unrelatedClusterNews = {
      ...published[0],
      slug: "pm-sp-prorroga-inscricoes-soldado",
      title: "PM de SP prorroga inscrições para concurso de soldado",
      type: "news" as const,
      cluster: "salario-beneficios-tabelas" as const,
      tags: ["concurso", "pm-sp"],
    };
    const relevantInssGuide = {
      ...published[0],
      slug: "como-calcular-salario-liquido-clt",
      title: "Como calcular salário líquido e desconto do INSS",
      type: "guide" as const,
      cluster: "salario-beneficios-tabelas" as const,
      tags: ["inss", "salario-liquido"],
    };
    const currentInssGuide = {
      ...published[0],
      slug: "tabela-inss-2027-faixas-aliquotas-calcular",
      title: "Tabela INSS 2027: faixas, alíquotas e como calcular",
      type: "guide" as const,
      cluster: "salario-beneficios-tabelas" as const,
      tags: ["inss", "salario-liquido"],
    };

    const result = getContextualLinks(currentInssGuide, [unrelatedClusterNews, relevantInssGuide]);
    expect(result.article?.slug).toBe("como-calcular-salario-liquido-clt");
  });

  it("maps PIS/PASEP, Escala 6x1 and MEI articles to their dedicated tools", () => {
    const pisResult = getContextualLinks(
      {
        ...published[0],
        slug: "abono-salarial-pis-pasep-2026-prazo-saque-dezembro",
        title: "Abono salarial PIS/PASEP: prazo de saque",
        tags: ["pis-pasep", "abono-salarial"],
      },
      published,
    );
    expect(pisResult.tool?.slug).toBe("calculadora-pis-pasep");

    const escalaResult = getContextualLinks(
      {
        ...published[0],
        slug: "escala-6x1-jornada-clt-2027-direitos",
        title: "Escala 6x1 e jornada CLT: direitos",
        tags: ["clt", "escala-6x1"],
      },
      published,
    );
    expect(escalaResult.tool?.slug).toBe("simulador-escala-6x1");

    const meiResult = getContextualLinks(
      {
        ...published[0],
        slug: "como-abrir-mei-gratuito-gov-br-passo-a-passo",
        title: "Como abrir MEI de graça no Gov.br",
        tags: ["mei", "trabalho-autonomo"],
      },
      published,
    );
    expect(meiResult.tool?.slug).toBe("simulador-clt-x-mei");
  });
});
